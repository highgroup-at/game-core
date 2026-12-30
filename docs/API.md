# API

Base address: `https://api.highgroup.at` (planned). All answers are JSON.

## Rules

- The version is part of the path (`/v1/`). Within a version the API only grows: new paths and new fields are allowed, existing ones keep their name, type and meaning.
- Clients ignore fields they do not know.
- A change that would break an existing client gets a new version. The old one stays until no game uses it any more.
- A game must run without this service. If a request fails, playing without an account goes on.
- Errors have the form `{ "error": "<code>" }` with a matching HTTP status.

| Status | `error` | Meaning |
| --- | --- | --- |
| 404 | `unknown` | there is no such path |
| 405 | `method` | the path exists, but not with this method |
| 500 | `failed` | error in the service |

## Paths

### `GET /healthz`

For the container health check and monitoring, not part of the versioned API.

```json
{ "ok": true, "version": "v0.1.0" }
```

### `GET /v1/games`

The games that use this service.

```json
{ "games": [{ "id": "highground", "name": "Highground", "url": "https://highground.highgroup.at" }] }
```
