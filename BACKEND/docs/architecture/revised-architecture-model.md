# VESA2 Architecture

## Background

Earlier versions of VESA fetched and merged data from several external APIs on every user request. That meant high latency, messy ID mapping across sources and a hard dependency on those APIs being up.

VESA2 splits the work into two phases. During **ingestion** (setup time) external data is pulled, normalised and written into a local ArangoDB knowledge graph. At **query time** every request only hits that local graph.

---

## Ingestion Phase

Started from the **Setup** page. It runs once per source and only needs repeating when the source changes.

### Setup page

| Field | Description |
|-------|-------------|
| OAI-PMH Source / Custom Proxy | Either an OAI-PMH endpoint (inspected first) or your own proxy that already returns `IDataAdapter` records. |
| Repository Label | Short prefix (e.g. `pangaea`) that namespaces every ID from this source. |
| Limit | Total number of records to import. |
| Batch Delay (s) | Pause between pages, to stay under the source's rate limits. |
| Colour | Colour of the source in Connected Sources and the charts. |

Presets for PANGAEA, GBIF and Zenodo fill in the OAI-PMH URL. Their bundled proxies (`/proxy/pangaea`, `/proxy/gbif`, `/proxy/zenodo`) are also offered as examples under Custom Proxy.

For an OAI-PMH source the **Inspect** step samples a few records, shows which schemas the source serves and how much geo, time and abstract data they carry, and then imports through the universal `/oai/records` proxy. If the label already exists the user has to confirm an overwrite.

### Handshake

There is no separate validation request. The first page of every import is the handshake: its first record must have `dataset.id`, `dataset.title` and array `authors`/`keywords`. If it fails, the job fails with `Handshake failed: ...` and nothing is written. An overwrite only purges the old records **after** this first page has passed, so a source that is down can't wipe existing data.

### Sync Orchestrator (`SyncOrchestrator`)

Runs in the background and returns a job ID straight away. It:

1. Creates a `SyncLogs` entry with status `running` (a second import while one runs is refused with 409).
2. Fetches pages from the proxy, following the `X-Next-Token` response header.
3. Per page: prefixes the IDs, extracts graph payloads and writes them with `GraphWriter.writeBatch`.
4. Saves `count_success` and the next page token (`resume_token`) after each page.
5. Ends the job as `completed`, `stopped` or `failed`.

**Stop** aborts the current page fetch or pause immediately and marks the job `stopped`. **Resume** continues a stopped or failed job from its saved token. A job still marked `running` when the server starts is left over from a crash, it is marked `failed` and can be resumed too.

### Prefixing Service (`PrefixingService`)

Prepends the label to every ID in the packet, so `dataset.id = "1234"` with label `pangaea` becomes `pangaea:1234`. This keeps IDs from different sources apart.

### Relation Extractor (`RelationExtractor`)

Splits each `IDataAdapter` packet into a `Dataset` node, `Author` and `Keywords` nodes, and `HasAuthor` / `HasKeyword` edges. IDs are slugified (lowercase, non-alphanumerics to `_`) into ArangoDB `_key`s. Edge keys are a hash of their two ends, so the same edge always gets the same key.

### Graph Writer (`GraphWriter`)

Writes each batch with `overwriteMode: "update"` for nodes and `"ignore"` for edges, so re-imports and resumes upsert instead of duplicating. Datasets whose start and end date are both null are skipped.

---

## Database Schema

**Database name:** `vesa2db` (created with its collections on first start by `ArangoInitService`)

### Document Collections

| Collection | Key fields |
|------------|-----------|
| `Dataset` | `_key`, title, abstract, URI, publicationDate, spatial, temporal, source_prefix |
| `Author` | `_key`, firstName, lastName, source_prefix |
| `Keywords` | `_key`, name, source_prefix |
| `SyncLogs` | status, prefix, source_url, count_success, total_limit, batch_size, inter_batch_sleep_ms, resume_token, start_time, end_time, error_message, ui_config |

### Edge Collections

| Collection | Direction | Description |
|------------|-----------|-------------|
| `HasAuthor` | `Dataset` → `Author` | Links each dataset to its contributors. |
| `HasKeyword` | `Dataset` → `Keywords` | Links each dataset to its subject tags. |

Connected Sources (`/sync/history`) lists the latest job of every label that wrote records, whatever its status, so partial imports stay visible and deletable.

---

## Query Phase

The frontend (RTK Query) calls the Express routes, which go through the gateway services (`DatasetService`, `KeywordService`, `AuthorService`) to `VesaAdapter`, which runs the AQL against the local graph. No external calls happen in normal use. See [API.md](../API.md) for the routes.

Filters (keyword, map region, time range) are kept as a stack in the `dataset` slice. Listeners in `store/listeners` intersect the dataset IDs of all active filters and refresh every chart from that set.

### Visualizations

| Component | Data source | What it shows |
|-----------|-------------|---------------|
| Geo Map | spatial extent per dataset | Geographic coverage |
| Time Series | temporal coverage per dataset | Coverage over time |
| Word Cloud | TF-IDF scored keywords of the current slice | Thematic topics |
| Chord Diagram | author co-occurrence | Contributor network |
| Data Grid | datasets of the current slice | Tabular detail |

---

## Data Contract (`IDataAdapter`)

Any proxy that returns this shape can be connected without backend changes:

```ts
interface IDataAdapter {
  dataset: {
    id: string;
    title: string;
    abstract: string | null;
    uri: string;
    publicationDate: string | null;
    spatial: { west, east, south, north: number | null } | null;
    temporal: { start: string | null; end: string | null } | null;
    source?: string;
  };
  authors: { id: string; firstName: string; lastName: string }[];
  keywords: { id: string; name: string }[];
}
```

The proxy endpoint should accept `?limit=N` and `?token=...`, and return `X-Next-Token` in the response headers while more pages exist. `?mock=true` returning one fixed record is handy for manual checks. Reference implementations: `/proxy/pangaea/records`, `/proxy/gbif/records`, `/proxy/zenodo/records` and the universal `/oai/records`.
