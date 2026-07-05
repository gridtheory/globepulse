# Backend recipe: feeding the globe

The globe is frontend-only. It renders whatever array you give it. To make it
**live**, you expose one small endpoint that returns visitor points from your
own analytics. This recipe is deliberately vendor-neutral: it works with any
database, log store, or analytics product.

## The contract

```
GET /api/visitors  ->  200 application/json

[
  { "lat": 40.7, "lng": -74.0, "recent": true },
  { "lat": 51.5, "lng": -0.1 },
  ...
]
```

That is all the globe needs. How you produce it is up to you.

## The shape of the work

You almost never have per-visitor coordinates, and you should not want them.
The privacy-friendly and simplest approach is **country-level aggregation**:

1. Take your visitor/session records from, say, the last 30 days.
2. Group them by country (an ISO 3166-1 alpha-2 code like `US`, `GB`, `DE`).
3. Mark a country `recent` if it had any activity in the last 24 hours.
4. Map each country to a coordinate using a centroid table.

No raw IP addresses are stored or returned. You emit one point per country.

## Language-neutral pseudocode

```
function getVisitors():
    rows = db.query("""
        select country, max(last_seen) as last_seen
        from sessions
        where last_seen > now() - interval '30 days'
          and country is not null
          and is_bot = false
        group by country
    """)

    out = []
    for row in rows:
        coord = COUNTRY_CENTROIDS[row.country]      // lat/lng table
        if coord is null: continue
        out.append({
            lat: coord.lat,
            lng: coord.lng,
            recent: row.last_seen > now() - interval '24 hours',
        })
    return out
```

## Node / edge example (no specific vendor)

`globepulse` exports the centroid table and a helper, so the server side is tiny:

```ts
import { countriesToVisitors } from 'globepulse';

export async function GET() {
  // `getCountryActivity` is YOURS: return [{ country, recent }] from any source.
  const rows = await getCountryActivity(); // e.g. [{ country: 'US', recent: true }]

  const visitors = countriesToVisitors(rows);

  return new Response(JSON.stringify(visitors), {
    headers: {
      'content-type': 'application/json',
      // Cache hard. The globe does not need second-by-second accuracy.
      'cache-control': 'public, s-maxage=3600, stale-while-revalidate=600',
    },
  });
}
```

## Caching

Recompute at most every few minutes to an hour. The globe is ambient, not a
dashboard. A 1-hour cache (as above) keeps your database idle and the endpoint
instant.

## Privacy notes

- Aggregate by country. Do not return per-visitor coordinates or any identifier.
- Derive country from your edge/CDN geo headers or a GeoIP lookup. Do not store
  raw IPs just to feed a globe.
- Exclude bots and your own internal traffic so the globe reflects real reach.

## No backend yet?

Ship it with `demoVisitors()` on the client while you wire the endpoint. The
globe looks identical; only the data is synthetic.
