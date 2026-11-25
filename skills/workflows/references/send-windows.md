# Send windows

`send_windows` on a channel step limits when it may send. Messages that would go out outside the window are held until it next opens. Use it for business hours, no overnight messages, or quiet weekends. Leave it out for no restriction.

- Include exactly one entry per day, all seven: `monday` to `sunday`.
- `type` is `send` or `do_not_send`. A `send` entry with no times allows the whole day; with `from` and `until` (`HH:MM`) only that range. `do_not_send` blocks the day and takes no times.
- `until` must be at least an hour after `from`.
- Times use the recipient's timezone when it's set, otherwise the account's default.

```json
"send_windows": [
  { "day": "monday", "type": "send", "from": "09:00", "until": "17:00" },
  { "day": "tuesday", "type": "send", "from": "09:00", "until": "17:00" },
  { "day": "wednesday", "type": "send", "from": "09:00", "until": "17:00" },
  { "day": "thursday", "type": "send", "from": "09:00", "until": "17:00" },
  { "day": "friday", "type": "send", "from": "09:00", "until": "17:00" },
  { "day": "saturday", "type": "do_not_send" },
  { "day": "sunday", "type": "do_not_send" }
]
```

A delay step's `delay_until_time_windows` is a different shape, using `open` and `closed`.
