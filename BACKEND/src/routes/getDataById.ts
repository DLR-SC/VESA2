import { Request, Response, Router } from "express";
import { getServices, type AdapterDatasetID } from "../gateway";
import { IDatasetID } from "../types/types";

const router: Router = Router();

const normalizeIds = (value: IDatasetID | IDatasetID[]): AdapterDatasetID[] =>
  (Array.isArray(value) ? value : [value]) as AdapterDatasetID[];

// POST /main { key } -> datasets for the given ids
router.post("/", async (req: Request, res: Response) => {
  try {
    const { datasetService } = getServices();
    const datasets = await datasetService.getByIds(normalizeIds(req.body.key));
    res.status(200).json({ result: datasets });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    res.status(500).json({ message });
  }
});

// GET /main/all -> every dataset (initial load and reset)
router.get("/all", async (_req: Request, res: Response) => {
  try {
    const { datasetService } = getServices();
    res.status(200).json({ result: await datasetService.getAll() });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    res.status(500).json({ message });
  }
});

export default router;
