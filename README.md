# pingify

A Cloudflare Worker that measures latency to a host from many looking glasses
around the world. You give a host and one or more servers. The Worker resolves
the host, asks each looking glass to ping it, and returns the latency.

## Endpoints

| Request | What it does |
| --- | --- |
| `GET /` | Short help in JSON. |
| `GET /?action=list` | List the servers as text, one per line. Down servers start with `[DOWN]`. |
| `GET /?action=list&format=json` | Same list as JSON, with health, metadata and counts. |
| `GET /?server=26&url=example.com` | Ping from one server. |
| `GET /?servers=1,26,140&url=example.com` | Ping from up to 10 servers at the same time. |
| `GET /?providers=gcore,vultr&url=example.com` | Choose servers by provider, not by id. |
| `GET /?country=FR&url=example.com` | Choose servers by country. |
| `GET /?action=traceroute&server=97&url=example.com` | Traceroute from GCore or GÉANT. |

## Parameters

| Name | Required | Meaning |
| --- | --- | --- |
| `url` or `host` | yes | Hostname, IPv4 address or IPv6 address. A scheme, a path and a port are removed. |
| `server` | one of the selectors | One server id. |
| `servers` | one of the selectors | Comma-separated server ids. Maximum 10. |
| `providers` | one of the selectors | Comma-separated provider names: `gcore`, `vultr`, `geant`, `edis`, `globalping`, `check-host`, `he` (and more). |
| `country` | one of the selectors | Comma-separated country codes or names: `FR`, `DE`, `France`, `Czech Republic`. |
| `limit` | no | Keep the first N servers of a provider or country selection, from 1 to 10. |
| `raw` | no | `1` adds the raw looking glass output to each result. |
| `family` | no | `auto` (default), `4` or `6`. `auto` asks for an A record, then for an AAAA record. |
| `action` | no | `list`, `ping` or `traceroute`. |

`providers` and `country` combine as an AND filter. `servers` with a filter
keeps only the listed servers that match. A selection that matches more than 10
servers returns `too_many_servers`: add a second filter or `limit`.

## Response

Every answer is JSON with `Cache-Control: no-store`.

```json
{
  "target_input": "example.com",
  "resolved_ip": "93.184.216.34",
  "ip_family": "IPv4",
  "server_count": 2,
  "results": [
    {
      "server": { "id": 26, "city": "Paris", "country": "France", "provider": "GÉANT" },
      "avg_ms": 1.24,
      "min_ms": 1.18,
      "max_ms": 1.31,
      "loss_pct": 0,
      "status": "ok",
      "duration_ms": 1840
    }
  ]
}
```

`min_ms`, `max_ms` and `loss_pct` are `null` when the looking glass does not
report them. `raw=1` adds `raw`, the looking glass output as text, cut at 4000
characters.

`status` is one of:

- `ok`: the looking glass answered and the average was found.
- `parse_failed`: the looking glass answered, but no average was found.
- `timeout`: the looking glass did not answer in time.
- `upstream_error`: the looking glass returned an error.

When you ask for one server, the answer also has the top-level fields `server`,
`avg_ms`, `min_ms`, `max_ms`, `loss_pct` and `status`. Old clients keep working.

Errors look like this, with a matching HTTP status:

```json
{ "error": "Unknown server: 999. Call ?action=list to get the ids.", "code": "unknown_server" }
```

| `code` | HTTP | Meaning |
| --- | --- | --- |
| `rate_limited` | 429 | Too many requests from this IP. |
| `method_not_allowed` | 405 | Not a `GET` or `OPTIONS` request. |
| `unknown_action` | 400 | `action` is not `list`, `ping` or `traceroute`. |
| `invalid_server` | 400 | A server id is not a positive integer. |
| `missing_server` | 400 | No `server`, `servers`, `providers` or `country`. |
| `too_many_servers` | 400 | More than 10 servers, or a filter that matches more than 10. |
| `invalid_limit` | 400 | `limit` is not a whole number from 1 to 10. |
| `no_server_match` | 404 | The filters match no server. |
| `traceroute_unsupported` | 400 | No selected server offers traceroute. |
| `unknown_server` | 404 | The id is not in the list. |
| `missing_target` | 400 | No `url` and no `host`. |
| `invalid_family` | 400 | `family` is not `auto`, `4` or `6`. |
| `invalid_target` | 400 | The host is not a hostname or an IP address. |
| `dns_error` | 502 | DNS resolution failed. |
| `upstream_error` / `parse_failed` on every server | 502 | No server gave an average. |

## Traceroute

`?action=traceroute` works on GCore and GÉANT only. Other selected servers are
skipped; if none can do it, the answer is `traceroute_unsupported`. Each result
has `output`, the hops as text, and the same `server` and `status` fields as a
ping.

## Health checks and the KV status

A cron trigger runs every 15 minutes. Each run pings `1.1.1.1` from 45 servers,
ten at a time, and writes the result to one KV value (`server_status`).
Cloudflare allows about 50 subrequests per cron run, so the run takes a slice
and a cursor moves on: every server is checked about every two hours. A server
that is not reached before the four-minute deadline keeps its previous status.

Two rules keep the list stable:

- a 403, a 429, a provider limit or the subrequest limit is not a failure; the
  server keeps its status;
- a server goes down only after two failed checks in a row, and comes back on
  the first good check.

The list reads this record first and uses the hard-coded table only when the KV
record has no entry for a server. So a server that comes back appears as up
without a new deploy. The JSON list shows `status_source` (`kv` or `builtin`)
and `status_updated_at`, and each server has `up`, `checked_at` and, when down,
`reason`.

The text list also prints the time of the last health check.

## Server metadata

The JSON list gives, for each server:

- `country_code`: ISO code such as `FR`.
- `asn`: the AS number of the looking glass network, when it is known.
- `ipv6`: `true` when the looking glass can ping an IPv6 target.
- `lat` and `lon`: a point for a map, from the city centre.
- `provider_slug`: the name used in `?providers=`, e.g. `check-host-net`.

Coordinates live in `geo.js`. `tools/geocode.mjs` rebuilds that file from the
server list and the Open-Meteo geocoding API. A city with no match falls back to
its country centre.

## Limits

- **240 requests per second per IP.** Cloudflare counts on each location and
  updates the count with a small delay, so the limit is approximate. The binding
  accepts a 10 or 60 second window only, so `wrangler.toml` sets 2400 requests
  per 10 seconds.
- 10 servers per request.
- 8 seconds per looking glass. GÉANT, GCore, Hurricane Electric and EDIS get 15
  seconds, SEACOM 25 seconds, because those answer slowly.
- Globalping and check-host.net get about 20 seconds: they start a test, then
  the Worker polls until the result is ready.
- EDIS sends one packet per probe, so its average is a single round trip.
- GÉANT accepts about ten calls at the same time. Other calls wait in a queue
  (per Worker instance) for up to 20 seconds instead of retrying.

## Server list

The servers are hard-coded in `worker.js`. Each one has a stable `id`, a `city`,
a `country`, a `provider` and a `type`. The `type` selects the function that
builds the request for that looking glass.

Some providers are built from a table, so one line adds one server:

| Table | Provider | What one entry is |
| --- | --- | --- |
| `VULTR_LOCATIONS` | Vultr | A location code, e.g. `fra-de`. |
| `EDIS_LOCATIONS` | EDIS Global | A location id from `ping.edisglobal.com/api/v1/locations`. |
| `GLOBALPING_CITIES` | Globalping | A city name that Globalping turns into one probe. |
| `CHECKHOST_NODES` | check-host.net | A node name, e.g. `FR-PAR-Datacamp`. |
| `HE_SITES` | Hurricane Electric | A router name without `.he.net`, e.g. `core4.fra1`. |

A missing id in the list is a removed server. It is not a free slot.

## Down servers

When the KV record has no entry yet, the hard-coded table marks the servers that
do not answer:

- the text list puts `[DOWN]` at the start of the line, then the reason in
  brackets, and counts the servers in the header;
- the JSON list sets `"up": false` and adds a `reason` on each one, plus the
  fields `up_count`, `down_count` and `down_servers`.

A down server still accepts a ping request, and the answer gives its error. So
you see why it fails instead of a silent gap.

Checked on 12 December 2026: Angola Cables (22 servers, expired TLS certificate),
Webex / Cisco (14, login refused), Vultr (10 locations, HTTP 500), Moscow
Hosting-Russia (1) and SEACOM Frankfurt (1).

## Providers that limit use

Some looking glasses answer only for a while:

- **Hurricane Electric** (`lg.he.net`) stops returning results after about ten
  tests, then gives a 403 or an empty table for a few minutes. Its list is
  short, and a failure there is often a limit, not a broken router.
- **check-host.net** starts a world-wide report for one node. A ping takes a few
  seconds, and the service sees many nodes for one test.
- **Globalping** lets anonymous users make about 250 tests an hour. A ping from
  one city is one test.

This matters for the health check: a provider that throttles can make its
servers look down for one round. The next round corrects it.

## Deploy

```sh
npx wrangler deploy
```

`wrangler.toml` declares the `RATE_LIMITER` binding, the `PINGIFY_STATUS` KV
namespace and the `*/15 * * * *` cron trigger. Create the namespace once with
`npx wrangler kv namespace create PINGIFY_STATUS` and put its id in
`wrangler.toml`. Keep `namespace_id` unique in your Cloudflare account.
