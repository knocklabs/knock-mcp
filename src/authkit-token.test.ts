import * as jose from "jose";
import { beforeAll, describe, expect, it } from "vitest";

import { authKitIssuer, NoKnockAccountError, verifyAuthKitToken } from "./authkit-token";

const AUTH_URL = "https://signin.knock.test/";
const ISSUER = "https://signin.knock.test";
const RESOURCE = "https://mcp.knock.test/mcp";

let privateKey: CryptoKey;
let jwks: jose.JWTVerifyGetKey;

beforeAll(async () => {
  const pair = await jose.generateKeyPair("RS256");
  privateKey = pair.privateKey;
  const publicJwk = await jose.exportJWK(pair.publicKey);
  jwks = jose.createLocalJWKSet({ keys: [{ ...publicJwk, alg: "RS256", kid: "k1" }] });
});

async function sign(
  claims: Record<string, unknown>,
  options: { issuer?: string; audience?: string; expiresIn?: string } = {},
) {
  return new jose.SignJWT({
    sub: "user_1",
    client_id: "client_claude",
    "urn:knock:account": "acc_1",
    ...claims,
  })
    .setProtectedHeader({ alg: "RS256", kid: "k1" })
    .setIssuer(options.issuer ?? ISSUER)
    .setAudience(options.audience ?? RESOURCE)
    .setIssuedAt()
    .setExpirationTime(options.expiresIn ?? "5m")
    .sign(privateKey);
}

const verify = (token: string) =>
  verifyAuthKitToken(token, { authUrl: AUTH_URL, resource: RESOURCE, jwks });

describe("authKitIssuer", () => {
  it("drops a trailing slash", () => {
    expect(authKitIssuer(AUTH_URL)).toBe(ISSUER);
  });
});

describe("verifyAuthKitToken", () => {
  it("returns the identity of a us1 token", async () => {
    expect(await verify(await sign({ email: "dev@example.com" }))).toEqual({
      userId: "user_1",
      clientId: "client_claude",
      site: "us1",
      email: "dev@example.com",
      grant: { access: "read_write", environments: "all" },
    });
  });

  it("reads the site from a prefixed account claim", async () => {
    const identity = await verify(await sign({ "urn:knock:account": "eu1:acc_1" }));
    expect(identity?.site).toBe("eu1");
  });

  it("reads the consent grant", async () => {
    const identity = await verify(
      await sign({ "urn:knock:access": "read_only", "urn:knock:environments": "production" }),
    );
    expect(identity?.grant).toEqual({ access: "read_only", environments: "production" });
    expect((await verify(await sign({})))?.grant).toEqual({
      access: "read_write",
      environments: "all",
    });
  });

  it("ignores the placeholder email AuthKit holds for users outside us1", async () => {
    const identity = await verify(
      await sign({ "urn:knock:account": "eu1:acc_1", email: "user_1@control.eu.knock.app" }),
    );
    expect(identity?.site).toBe("eu1");
    expect(identity).not.toHaveProperty("email");
  });

  it("falls back to azp for the client id", async () => {
    const identity = await verify(await sign({ client_id: undefined, azp: "client_cursor" }));
    expect(identity?.clientId).toBe("client_cursor");
  });

  it("rejects a token for another audience", async () => {
    expect(await verify(await sign({}, { audience: "https://other.test/mcp" }))).toBeNull();
  });

  it("rejects a token from another issuer", async () => {
    expect(await verify(await sign({}, { issuer: "https://evil.test" }))).toBeNull();
  });

  it("rejects an expired token", async () => {
    expect(await verify(await sign({}, { expiresIn: "-1m" }))).toBeNull();
  });

  it("rejects a token signed with another key", async () => {
    const other = await jose.generateKeyPair("RS256");
    const token = await new jose.SignJWT({
      sub: "user_1",
      client_id: "c",
      "urn:knock:account": "acc_1",
    })
      .setProtectedHeader({ alg: "RS256", kid: "k1" })
      .setIssuer(ISSUER)
      .setAudience(RESOURCE)
      .setExpirationTime("5m")
      .sign(other.privateKey);
    expect(await verify(token)).toBeNull();
  });

  it("refuses a valid token with an unknown site or no account", async () => {
    await expect(verify(await sign({ "urn:knock:account": "ap9:acc_1" }))).rejects.toBeInstanceOf(
      NoKnockAccountError,
    );
    await expect(verify(await sign({ "urn:knock:account": undefined }))).rejects.toBeInstanceOf(
      NoKnockAccountError,
    );
  });

  it("rethrows a failure to fetch AuthKit's keys", async () => {
    const outage: jose.JWTVerifyGetKey = async () => {
      throw new jose.errors.JWKSTimeout();
    };
    const token = await sign({});
    await expect(
      verifyAuthKitToken(token, { authUrl: AUTH_URL, resource: RESOURCE, jwks: outage }),
    ).rejects.toBeInstanceOf(jose.errors.JWKSTimeout);
  });

  it("rejects a token with no client id", async () => {
    expect(await verify(await sign({ client_id: undefined }))).toBeNull();
  });

  it("rejects something that is not a JWT", async () => {
    expect(await verify("not-a-jwt")).toBeNull();
  });
});
