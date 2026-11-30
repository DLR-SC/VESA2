# VESA2  (Visualisation Enabled Search Application)

<p align="center">
  <img src="./assets/Hero.png" alt="Hero image">
</p>

Repository for the Visualisation Enabled Search Application. It is a visual exploration and search tool that assists users in navigating through a knowledge graph in an intuitive way. Different visualisations assist in finding information across different dimensions. For example: Map &rarr; Spatial Context, Line Charts &rarr; Temporal context, Network Diagrams or graphs &rarr; interrelations, Word Cloud &rarr; Thematic context. Data is ingested from external sources into a local ArangoDB knowledge graph at setup time. All runtime queries run against the local graph — no live external calls.

[[_TOC_]]

## ✨ Features
You can find a list of the latest changes in the [CHANGELOG](CHANGELOG.md)

## 📋 Prerequisites

Before you begin, ensure you have the following installed on your machine:

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

That is the only requirement to run the full application stack.

> 💡 **For local development without Docker**
> You will additionally need [Node.js](https://nodejs.org/) v20+ and a locally running ArangoDB instance on port 8529.

## 🚀 Quick Start

Follow these steps to get the application running:

1. **Clone the Repository:**

    ```bash
    git clone <repository-url>
    cd VESA2
    ```

2. **Start the Application:**

    ```bash
    docker compose up --build
    ```

Docker will build and start all three services in the correct order (ArangoDB → Backend → Frontend).

| Service  | URL                    |
|----------|------------------------|
| Frontend | http://localhost:3000  |
| Backend  | http://localhost:5000  |
| ArangoDB | http://localhost:8529  |

ArangoDB credentials: `root` / `root`

The frontend calls the backend through `/api` on the same host and port (nginx forwards it to the backend container), so the app works when opened from any machine. For a remote deployment only port 3000 needs to be reachable; no backend URL needs configuring.

**Running on a server with Podman:** every service has `restart: always`, so crashed containers restart by themselves. To also bring VESA back after a reboot, run this once on the server for the user that owns the containers:

```bash
sudo loginctl enable-linger <user>              # keep that user's containers running without a login session
systemctl --user enable podman-restart.service  # run as <user>: restarts "always" containers at boot
```

Only containers removed with `podman compose down` stay down; start them again with `podman compose up -d`.

> 💡 **TIP**
> To stop the application run `docker compose down`. To also remove the database volume run `docker compose down --volumes`.

## 🔌 Connecting a Data Source

On first run the database is empty. VESA2 ingests data through a local proxy API that fetches records from an external source and transforms them into the [VESA Data Adapter (`IDataAdapter`)](BACKEND/src/ingestion/contracts/IDataAdapter.ts) contract. The built-in proxies for PANGAEA, GBIF and Zenodo are ready-to-use examples and starting points for custom sources:

- [`BACKEND/src/proxy/pangaeaProxy.ts`](BACKEND/src/proxy/pangaeaProxy.ts)
- [`BACKEND/src/proxy/gbifProxy.ts`](BACKEND/src/proxy/gbifProxy.ts)
- [`BACKEND/src/proxy/zenodoProxy.ts`](BACKEND/src/proxy/zenodoProxy.ts)

Once a proxy is running, use the **Setup** page in the frontend to ingest data:

1. Open http://localhost:3000 and navigate to **Setup** (it opens by itself while the database is empty, later via **Data Sources** → **Add Source**)
2. Choose **OAI-PMH Source** (paste an endpoint URL or pick a known repository) or **Custom Proxy** (enter the proxy URL), then set a repository label and record limit
3. Click **Inspect Source** — the system fetches sample records to check the [`IDataAdapter`](BACKEND/src/ingestion/contracts/IDataAdapter.ts) schema, then click **Ingest ▶** (with Custom Proxy click **Import Records** instead)
4. Click **Start Import** — data is ingested in batches into the local graph
5. Once complete, click **View Dashboard** — the main dashboard is populated and ready to explore

> 💡 **TIP**
> Any proxy that returns the [VESA Data Adapter (`IDataAdapter`)](BACKEND/src/ingestion/contracts/IDataAdapter.ts) schema integrates without any backend changes.

## 🏃 Running Without Docker (Local Development)

- **Run Backend:**

    ```bash
    cd BACKEND
    cp .env.template .env
    npm install
    npm run dev
    ```

    Before running, open the `.env` file and set `ARANGO_URL`, `ARANGO_DB_NAME`, `ARANGO_USER`, and `ARANGO_PASS`. No local ArangoDB? `docker compose up -d arangodb` starts one that matches the template defaults. The backend runs on port 3001 (`NODE_PORT`).

- **Run Frontend:**

    ```bash
    cd FRONTEND
    cp .env.template .env
    npm install
    npm start
    ```

    Before running, open the `.env` file and set `VITE_API_URL` to point to your running backend (`http://localhost:3001` by default). The app opens on http://localhost:3000.

## 🤝 How to Contribute

Whenever you encounter a 🐛 bug or have a 💡 feature request, report this via GitHub issues.

We are happy to receive contributions to VESA2 in the form of pull requests via GitHub. Feel free to fork the repository, implement your changes and create a pull request to the develop branch.

> 💡 **Further info about Contribution**
> Fork the repository, implement your changes, and open a pull request to the `main` branch. Please describe the motivation and scope of your change in the PR description.

## 📚 Further Documentation

Documentation is located in the [`BACKEND/docs/`](BACKEND/docs/) directory and covers API routes, AQL queries, database structure, and architecture.

## 📜 Contributor Covenant Code of Conduct

### Our Pledge
In the interest of an open and welcoming environment, we as contributors and maintainers pledge to making participation in our project and our community a harassment-free experience for everyone, regardless of age, body size, disability, ethnicity, sex characteristics, gender identity and expression, level of experience, education, socio-economic status, nationality, personal appearance, race, religion, or sexual identity and orientation.

We are committed to making participation in this project a harassment-free experience for everyone. Contributors are expected to uphold respectful communication in all project spaces including issues, pull requests, and discussions.
