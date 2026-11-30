import express, { Request, Response } from 'express';
import { SyncOrchestrator, SyncBusyError } from './SyncOrchestrator';
import { db } from '../database';
import { syncHistoryQuery } from '../queries/syncHistoryQuery';

const orchestrator = new SyncOrchestrator(db);
export const cleanupOrphanedJobs = () => orchestrator.cleanupOrphanedJobs();

// The UI sends our own proxies as relative paths (/oai/records?..., /proxy/pangaea/records), resolve them against this server
const SELF_BASE = `http://127.0.0.1:${Number(process.env.NODE_PORT) || 3000}`;
const resolveTarget = (url: string) => new URL(url, SELF_BASE).toString();

export const getIngestionRouter = () => {
  const router = express.Router();

  router.post('/start', async (req: Request, res: Response): Promise<void> => {
    try {
      const { target_url, dataset_id, batch_size, total_limit, overwrite, inter_batch_sleep_ms, ui_config } = req.body;
      if (!target_url || !dataset_id) {
        res.status(400).json({ error: 'target_url and dataset_id are required' });
        return;
      }
      const jobId = await orchestrator.sync(resolveTarget(target_url), dataset_id, total_limit || 1000, batch_size || 100, overwrite, inter_batch_sleep_ms ?? 1000, ui_config ?? {});
      res.status(202).json({ message: 'Sync started.', target_url, dataset_id, job_id: jobId });
    } catch (error: any) {
      if (error instanceof SyncBusyError) {
        res.status(409).json({ error: error.message });
        return;
      }
      console.error("[Ingestion API] Start error:", error);
      res.status(500).json({ error: "An unexpected error occurred while starting the import." });
    }
  });

  // Live state while a job runs, otherwise the last job from the DB
  router.get('/status', async (_req: Request, res: Response) => {
    const current = orchestrator.getStatus();
    res.json(current.status === 'running' ? current : await orchestrator.getLastJobStatus());
  });

  router.post('/stop', (_req: Request, res: Response) => {
    orchestrator.stop();
    res.json({ message: 'Stop signal sent to the orchestrator.' });
  });

  router.post('/resume', async (req: Request, res: Response): Promise<void> => {
    try {
      const { job_id } = req.body;
      if (!job_id) {
        res.status(400).json({ error: 'job_id is required' });
        return;
      }
      res.status(202).json({ message: 'Resume started.', job_id: await orchestrator.resume(job_id) });
    } catch (error: any) {
      if (error instanceof SyncBusyError) {
        res.status(409).json({ error: error.message });
        return;
      }
      console.error('[Ingestion API] Resume error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  router.delete('/source/:prefix', async (req: Request, res: Response): Promise<void> => {
    try {
      const { prefix } = req.params;
      const status = orchestrator.getStatus();
      if (status.status === 'running' && status.current_prefix === prefix) {
        res.status(409).json({ error: `Cannot delete '${prefix}' while it is importing. Stop the import first.` });
        return;
      }
      await orchestrator.purgeSource(prefix);
      // so /sync/status doesn't keep showing the deleted job
      if (orchestrator.getStatus().current_prefix === prefix) orchestrator.resetState();
      res.status(204).end();
    } catch (error: any) {
      console.error("[Ingestion API] Delete source error:", error);
      res.status(500).json({ error: "Failed to delete the data source." });
    }
  });

  router.get('/history', async (_req: Request, res: Response): Promise<void> => {
    try {
      const cursor = await db.query(syncHistoryQuery);
      res.json({ result: await cursor.all() });
    } catch (error: any) {
      console.error("[Ingestion API] History error:", error);
      res.status(500).json({ error: "Failed to fetch sync history." });
    }
  });

  return router;
};
