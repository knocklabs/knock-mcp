/**
 * Encodes query params the way the Knock SDKs do: arrays of scalars as
 * `key[]=a&key[]=b`, arrays of objects as `key[0][id]=1`, objects as
 * `key[field]=v`. Spec param names that already end in `[]` are treated as
 * their base name.
 */
export function appendQuery(params: URLSearchParams, name: string, value: unknown): void {
  if (value === undefined || value === null) return;
  const base = name.endsWith("[]") ? name.slice(0, -2) : name;

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      if (item !== null && typeof item === "object") appendQuery(params, `${base}[${index}]`, item);
      else if (item !== undefined && item !== null) params.append(`${base}[]`, String(item));
    });
    return;
  }
  if (typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      appendQuery(params, `${base}[${key}]`, nested);
    }
    return;
  }
  params.append(base, String(value));
}
