import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { bootstrapGateway } from "./gateway";
import { ArangoInitService } from "./gateway/services/ArangoInitService";
import { getIngestionRouter, cleanupOrphanedJobs } from "./ingestion/ingestionRouter";
import { pangaeaProxyRouter } from "./proxy/pangaeaProxy";
import { gbifProxyRouter } from "./proxy/gbifProxy";
import { zenodoProxyRouter } from "./proxy/zenodoProxy";
import { oaiProxyRouter } from "./proxy/oai/router";
import mainRouter from "./routes/getDataById";
import wordRouter from "./routes/getKeywords";
import timeRouter from "./routes/getDataIdbyTime";
import abstractRouter from "./routes/getAbstractbyId";
import authorRouter from "./routes/getAuthorById";
import mapRouter from "./routes/getMapData";
import healthCheckRouter from "./routes/healthCheck";

dotenv.config();

const port = Number(process.env.NODE_PORT) || 3000;
const app = express();
app.use(express.json());
app.use(cors());

const ROUTES = [
  ["/main", mainRouter],
  ["/keywords", wordRouter],
  ["/time", timeRouter],
  ["/abstract", abstractRouter],
  ["/author", authorRouter],
  ["/map", mapRouter],
  ["/health", healthCheckRouter],
  ["/proxy/pangaea", pangaeaProxyRouter],
  ["/proxy/gbif", gbifProxyRouter],
  ["/proxy/zenodo", zenodoProxyRouter],
  ["/oai", oaiProxyRouter],
  ["/sync", getIngestionRouter()],
] as const;

ROUTES.forEach(([path, router]) => app.use(path, router));

async function startServer() {
  try {
    bootstrapGateway();
    await ArangoInitService.init();
    await cleanupOrphanedJobs();
    app.listen(port, () => console.log(`Server started on port ${port}`));
  } catch (error) {
    console.error("Startup failed:", error);
    process.exit(1);
  }
}

void startServer();
