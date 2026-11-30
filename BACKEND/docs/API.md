# API Routes

All routes are served by the backend (port `5000` in Docker, `NODE_PORT` locally). In Docker the frontend reaches them through `/api/...` on port 3000. Request bodies are JSON. Dataset IDs look like `Dataset/pangaea_10_1594_pangaea_66871`.

## Data (used by the dashboard)

| Method | Route | Body | Returns |
|--------|-------|------|---------|
| GET | `/main/all` | | `{ result: IDataset[] }` all datasets |
| POST | `/main` | `{ key: IDatasetID[] }` | `{ result: IDataset[] }` those datasets |
| GET | `/keywords/all` | | `{ result: { keyword, count, dataset_id[] }[] }` TF-IDF scored, scores sum to 1 |
| POST | `/keywords` | `{ key: IDatasetID[] }` | same, only keywords of those datasets |
| POST | `/time/main` | `{ start, end }` (ISO dates) | `{ result: IDataset[] }` datasets whose coverage overlaps the range |
| GET | `/author/all` | | `{ result: { author, datasets[] }[] }` |
| POST | `/author` | `{ keys: IDatasetID[] }` | same, only those datasets |
| GET | `/map/full` | | `{ result }` ids of datasets with global coverage |
| GET | `/map/null` | | `{ result }` ids of datasets without spatial data |
| POST | `/abstract` | `{ key: IDatasetID }` | `{ result: [abstract] }` |
| GET | `/health` | | `200 OK` when Node and ArangoDB are up |

`IDataset` = `id, dataset_title, doi, dataset_publication_date, temporal_coverage, location_data, authors, dataset_source_prefix`.

## Ingestion

| Method | Route | Body / query | Notes |
|--------|-------|--------------|-------|
| POST | `/sync/start` | `{ target_url, dataset_id, total_limit?, batch_size?, inter_batch_sleep_ms?, overwrite?, ui_config? }` | `202` with `job_id`, `409` if an import is already running. `target_url` may be relative (`/oai/records?...`, `/proxy/pangaea/records`), it is resolved against the backend itself. |
| GET | `/sync/status` | | live state while running (incl. `stopping`), otherwise the last job. `status`: `idle`, `running`, `stopped`, `failed`, `completed` |
| POST | `/sync/stop` | | stops the running job at once, it ends as `stopped` |
| POST | `/sync/resume` | `{ job_id }` | continues a stopped or failed job from its last page |
| GET | `/sync/history` | | one entry per label that has records (`prefix, source_url, count_success, status, ui_config, ...`) |
| DELETE | `/sync/source/:prefix` | | removes all records of a label, `409` while it is importing |

## Proxies (sources for `/sync/start`)

Every proxy returns `IDataAdapter[]` and sets `X-Next-Token` while more pages exist. Query: `limit`, `token`, `mock=true` (one fixed record).

| Route | Source |
|-------|--------|
| `/oai/records?source=<OAI base URL>&set=&prefix=` | any OAI-PMH endpoint, schema negotiated automatically (or pinned with `prefix`) |
| `/oai/inspect?source=&set=&prefix=&sample=` | read-only sample with schema list and field coverage, used by the Inspect step |
| `/oai/backoff` | current retry state of the OAI fetch, polled by the UI |
| `/proxy/pangaea/records` | PANGAEA (`pan_md`) |
| `/proxy/gbif/records` | GBIF registry (`eml`) |
| `/proxy/zenodo/records` | Zenodo (`oai_datacite`) |
