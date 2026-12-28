# Pingify Worker

Pingify is a Cloudflare Worker that measures latency to a host from many
looking glasses around the world. You give a host and one or more servers. The
Worker resolves the host, asks each looking glass to ping it, and returns the
latency as JSON.

It is one file of code (`worker.js`) with no build step and no dependency.

## Features

- **1425 looking glasses** from GÉANT, GCore, Vultr, EDIS Global, Globalping,
  Hurricane Electric (78), check-host.net (53), SEACOM, Webex, Looking.House
  (444), RackNerd (12), Hyperglass (447, e.g. Astound, Superloop, Telstra,
  Vocus, Jisc), Hybula (147, HostDzire, OrangeVPS, IpServerOne, NovoServe,
  Shock Hosting, Rackdog, PureVoltage, …), bird-lg (9, EdgeCenter) and smaller
  providers.
- **Many servers in one call**: up to 10 at the same time, from one or several
  providers.
- **Health checks**: a cron job pings the servers every 15 minutes and saves the
  result in KV. The list shows live status instead of a fixed table.
- **Rich results**: average, minimum, maximum, packet loss and, on request, the
  raw text from the looking glass.
- **Selection by provider or country**, so you do not need to pick server ids
  by hand.
- **Traceroute** on GCore and GÉANT.
- **Server metadata**: country code, ASN, IPv6 support, latitude and longitude
  for maps.
- **Open CORS** and a per-IP rate limit.

## Endpoints

The public instance runs at `https://pingify.creatif-france.workers.dev`.
Every endpoint is a `GET` on `/`.

| Request | What it does |
| --- | --- |
| `GET /` | Short help in JSON with the usage. |
| `GET /?action=list` | Server list as text, one per line. Down servers start with `[DOWN]`. |
| `GET /?action=list&format=json` | Same list as JSON, with health, metadata and counts. |
| `GET /?server=26&url=example.com` | Ping from one server. |
| `GET /?servers=1,26,140&url=example.com` | Ping from up to 10 servers at the same time. |
| `GET /?providers=gcore,vultr&url=example.com` | Choose servers by provider. |
| `GET /?country=FR&url=example.com` | Choose servers by country. |
| `GET /?action=traceroute&server=97&url=example.com` | Traceroute from GCore or GÉANT. |

## Parameters

| Name | Required | Meaning |
| --- | --- | --- |
| `url` or `host` | yes | Hostname, IPv4 address or IPv6 address. A scheme, a path and a port are removed. |
| `server` | one selector | One server id. |
| `servers` | one selector | Comma-separated server ids. Maximum 10. |
| `providers` | one selector | Comma-separated provider names: `gcore`, `vultr`, `geant`, `edis`, `globalping`, `check-host`, `he` (and more). |
| `country` | one selector | Comma-separated country codes or names: `FR`, `DE`, `France`, `Czech Republic`. |
| `limit` | no | Keep the first N servers of a provider or country selection, from 1 to 10. |
| `raw` | no | `1` adds the raw looking glass output to each result. |
| `family` | no | `auto` (default), `4` or `6`. `auto` asks for an A record, then for an AAAA record. |
| `action` | no | `list`, `ping` or `traceroute`. |

You need one selector: `server`, `servers`, `providers` or `country`.
`providers` and `country` combine as an AND filter. `servers` with a filter
keeps only the listed servers that match. A selection that matches more than 10
servers returns `too_many_servers`: add a second filter or `limit`.

## Examples

Ping from one server:

```sh
curl 'https://pingify.creatif-france.workers.dev/?server=26&url=example.com'
```

Ping from the GCore server in France and get the raw output:

```sh
curl 'https://pingify.creatif-france.workers.dev/?providers=gcore&country=FR&url=example.com&raw=1'
```

Traceroute from the first GÉANT router in France:

```sh
curl 'https://pingify.creatif-france.workers.dev/?action=traceroute&providers=geant&country=FR&limit=1&url=example.com'
```

List the servers as JSON (id, city, country, provider, ASN, IPv6, map point,
live status):

```sh
curl 'https://pingify.creatif-france.workers.dev/?action=list&format=json'
```

## Responses

Answers are JSON with `Cache-Control: no-store`. Errors carry an HTTP status
that matches the `code`.

### Ping

```json
{
  "target_input": "example.com",
  "resolved_ip": "93.184.216.34",
  "ip_family": "IPv4",
  "server_count": 2,
  "results": [
    {
      "server": { "id": 124, "city": "Paris", "country": "France", "provider": "GCore" },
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

| `status` | Meaning |
| --- | --- |
| `ok` | The looking glass answered and the average was found. |
| `parse_failed` | The looking glass answered, but no average was found. |
| `timeout` | The looking glass did not answer in time. |
| `upstream_error` | The looking glass returned an error. |

When you ask for one server, the answer also has the top-level fields `server`,
`avg_ms`, `min_ms`, `max_ms`, `loss_pct` and `status`. Old clients keep working.

### Traceroute

`?action=traceroute` works on GCore and GÉANT only. Other selected servers are
skipped; when none can do it, the answer is `traceroute_unsupported`. Each result
has `output`, the hops as text, with the same `server` and `status` fields as a
ping.

### Errors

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
| `traceroute_unsupported` | 400 | No selected server offers traceroute. |
| `no_server_match` | 404 | The filters match no server. |
| `unknown_server` | 404 | The id is not in the list. |
| `missing_target` | 400 | No `url` and no `host`. |
| `invalid_family` | 400 | `family` is not `auto`, `4` or `6`. |
| `invalid_target` | 400 | The host is not a hostname or an IP address. |
| `dns_error` | 502 | DNS resolution failed. |
| `upstream_error` / `parse_failed` on every server | 502 | No server gave an average. |

## Health checks and the KV status

A cron trigger runs every 15 minutes. Each run pings a slice of 20 servers, five
at a time, against `1.1.1.1` and writes the result to one KV value
(`server_status`).

Cloudflare allows about 50 subrequests per cron run, so a run takes a slice and
a cursor moves on. A run stops starting new checks when it has used its
subrequest budget or reached the four-minute deadline. A server that is not
checked keeps its previous status.

These rules keep the list stable:

- **A temporary error is not a failure.** A timeout, a 403 or 429, a provider
  limit (`queue is full`, `no result table`), a gateway error from the provider
  edge (`error code: 523`), a refused test or the subrequest limit keep the
  previous status. When a provider refuses the call, the other servers of that
  provider are skipped for this run, so one limit cannot mark a whole group
  down.
- **Another target before a hard failure.** Some routers have no route to
  `1.1.1.1`. When a looking glass answers but the target does not, the run tries
  `8.8.8.8`, then `9.9.9.9`. A reply from one of them counts as up.
- **One report for check-host.net.** A check-host report holds every node, so a
  run starts at most three reports (one per target) for all its check-host
  servers.
- **A server goes down only after three hard failures in a row** (an error
  from the looking glass, a 500 page, a removed location), and comes back on
  the first good check.

The list reads this record first and uses the hard-coded table only when the KV
record has no entry for a server. So a server that comes back appears as up
without a new deploy. The JSON list shows `status_source` (`kv` or `builtin`)
and `status_updated_at`. Each server has `up`, `checked_at` and, when down,
`reason`. A server that is known to be broken (for example a looking glass that
returns HTTP 500) is marked down in the hard-coded table; it keeps its id and
the list gives the reason.

The text list also prints the time of the last health check.

Without the `PINGIFY_STATUS` binding, the Worker still answers and uses the
hard-coded table.

## Server metadata

The JSON list gives, for each server:

| Field | Meaning |
| --- | --- |
| `id` | Stable server id. |
| `city`, `country`, `provider` | Where the looking glass is and who runs it. |
| `provider_slug` | The name used in `?providers=`, e.g. `check-host-net`. |
| `type` | The function that builds the request for this looking glass. |
| `country_code` | ISO code such as `FR`. |
| `asn` | The AS number of the looking glass network, when it is known. |
| `ipv6` | `true` when the looking glass can ping an IPv6 target. |
| `lat`, `lon` | A point for a map, from the city centre. |
| `up`, `checked_at`, `reason` | Live status from the health check. |

Coordinates live in `geo.js`. `tools/geocode.mjs` rebuilds that file from the
server list and the Open-Meteo geocoding API. A city with no match falls back to
its country centre. Both files are generated data; do not edit `geo.js` by hand.

## Limits

- **240 requests per second per IP.** Cloudflare counts on each location and
  updates the count with a small delay, so the limit is approximate. The binding
  accepts a 10 or 60 second window only, so `wrangler.toml` sets 2400 requests
  per 10 seconds.
- 10 servers per request.
- 8 seconds per looking glass. GÉANT, GCore, Hurricane Electric and EDIS get 15
  seconds, SEACOM 25 seconds, RackNerd 20 seconds and Looking.House,
  Hyperglass and bird-lg 30 seconds, because those answer slowly.
- Globalping and check-host.net get about 20 seconds: they start a test, then
  the Worker polls until the result is ready.
- EDIS sends one packet per probe, so its average is a single round trip.
- GÉANT accepts about ten calls at the same time. Other calls wait in a queue
  (per Worker instance) for up to 20 seconds instead of retrying.

Some providers limit use:

- **Hurricane Electric** (`lg.he.net`) stops returning results after about ten
  tests, then gives a 403 or an empty table for a few minutes.
- **check-host.net** starts a world-wide report for one node. A ping takes a few
  seconds.
- **Globalping** lets anonymous users make about 250 tests an hour.
- **Looking.House** allows about 25 to 30 calls a minute. Calls wait in a queue
  (per Worker instance) and start at least 2.5 seconds apart. Above the limit
  the site answers "Too many requests" with HTTP 200, which counts as a
  temporary error. Of the 444 Looking.House probes, 237 answered a real ping
  before they were added; the other 207 come from the Online list of the site
  and are confirmed by the health check.
- **Hyperglass** sites limit calls at their own pace (HTTP 429). Some sites sit
  behind a bot filter that refuses non-browser clients, so the Hyperglass
  request uses a browser User-Agent.

## Server list

The servers are hard-coded in `worker.js`. Each one has a stable `id`, a `city`,
a `country`, a `provider` and a `type`. A missing id is a removed server; it is
not a free slot.

Some providers are built from a table, so one line adds one server:

| Table | Provider | What one entry is |
| --- | --- | --- |
| `VULTR_LOCATIONS` | Vultr | A location code, e.g. `fra-de`. |
| `EDIS_LOCATIONS` | EDIS Global | A location id from `ping.edisglobal.com/api/v1/locations`. |
| `GLOBALPING_CITIES` | Globalping | A city name that Globalping turns into one probe. |
| `CHECKHOST_NODES` | check-host.net | A node name, e.g. `FR-PAR-Datacamp`. |
| `HE_SITES` | Hurricane Electric | A router name without `.he.net`, e.g. `core4.fra1`. |
| `LOOKINGHOUSE_SITES` | Looking.House | A `company\|item` pair from the page URL, e.g. `hosteroid-uk\|185-75-243-29`, with city, country and an IPv6 flag. |
| `RACKNERD_SITES` | RackNerd | A site name without `.racknerd.com`, e.g. `lg-ams`. |
| `HYBULA_SITES` | HostDzire, OrangeVPS, IpServerOne, NovoServe, servinga, LiteServer, … | A city, country, provider and URL. These 45 sites run the same hybula software as AS20278, so they use type `hybula`. |
| `HYBULA2_SITES` | Shock Hosting, Rackdog, Alpenhost, Pfcloud, PureVoltage, AlexHost, … | Same shape as `HYBULA_SITES`. Newer hybula sites: some need the terms checkbox, and the output arrives a moment after the form POST. |
| `HYPERGLASS_SITES` | Hyperglass 2.x sites | Provider, city, country, ASN, API base, location id and ping directive id. The directive id belongs to the site configuration, e.g. `show-ping`, `__hyperglass_juniper_ping__`. |
| `HYPERGLASS1_SITES` | Hyperglass 1.x sites | Provider, city, country, ASN, API base, location id and VRF. Uses `POST /api/query/` with snake_case fields. |
| `BIRDLG_SITES` | EdgeCenter | Provider, city, country, API base and host name. Uses `GET /ping/<host>/ipv4?q=<ip>`. |

After you add a server, run `node tools/geocode.mjs` to update `geo.js` with
its coordinates and country code.

## Deploy

You need a Cloudflare account and Node.js 18 or later.

1. Install dependencies and log in:

   ```sh
   npm install -g wrangler
   wrangler login
   ```

   For a CI job, set `CLOUDFLARE_API_TOKEN` in the environment instead of
   logging in. Never commit the token.

2. Create the KV namespace and copy its id:

   ```sh
   wrangler kv namespace create PINGIFY_STATUS
   ```

3. Put that id in `wrangler.toml`, in place of
   `00000000000000000000000000000000`. Keep `namespace_id` of the rate limiter
   unique in your account.

4. Deploy:

   ```sh
   wrangler deploy
   ```

`wrangler.toml` declares the `RATE_LIMITER` binding, the `PINGIFY_STATUS` KV
namespace and the `*/15 * * * *` cron trigger. The cron starts on its own after
the deploy.

To try the Worker locally:

```sh
wrangler dev
```

Local runs accept requests without the KV binding and without the rate limiter.
Run `wrangler dev --test-scheduled` and open `/__scheduled` to run the health
check by hand.

## Configuration

| Setting | Where | Note |
| --- | --- | --- |
| `name` | `wrangler.toml` | The Worker name; it sets the default `*.workers.dev` URL. |
| `compatibility_date` | `wrangler.toml` | Date of the Workers runtime to use. |
| `RATE_LIMITER` | `wrangler.toml` | Rate limit binding, 2400 requests per 10 seconds. |
| `PINGIFY_STATUS` | `wrangler.toml` | KV binding for the health status. Put your own namespace id. |
| `crons` | `wrangler.toml` | Health check schedule, every 15 minutes. |

The Worker needs no secret and no environment variable. All upstream looking
glasses are public and use no key.

## Project structure

```
.
├── worker.js          # The Worker: server list, ping, traceroute, health check
├── geo.js             # Generated coordinates and country codes (do not edit)
├── tools/
│   └── geocode.mjs    # Rebuilds geo.js from the server list and Open-Meteo
├── wrangler.toml      # Cloudflare config: rate limit, KV, cron
├── .gitignore         # Local state and secret files
└── README.md
```

`worker.js` is organised in sections: server tables, server metadata, health
status, HTTP helpers, request parsing, provider and country filters, DNS
resolution, ping functions, statistics extraction, traceroute, health check and
the main handler.

## Notes

- The looking glasses belong to their operators. This project only calls their
  public pages and APIs. A server can block calls or change its answer at any
  time; that is what the health check is for.
- Pingify is not affiliated with any of these providers.
- Do not commit a Cloudflare token, an account id or your KV namespace id. Keep
  them in your shell or in your CI secrets.
