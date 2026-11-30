import { Request, Response, Router } from "express";
import { ArrayCursor } from "arangojs/cursor";

import { db } from "../database";
import { timechartQuery } from "../queries/timechartQuery";
import { mainQuery } from "../queries/mainQuery";
import { IDataset, IDatasetID } from "../types/types";

const router: Router = Router();

const normalizeDate = (value: unknown) =>
  typeof value === "string" ? new Date(value).toISOString() : value;

// POST /time/main { start, end } -> datasets whose temporal coverage falls in the range
router.post("/main", async (req: Request, res: Response) => {
  try {
    const ids: ArrayCursor<IDatasetID> = await db.query(timechartQuery, {
      start: normalizeDate(req.body.start),
      end: normalizeDate(req.body.end),
    });
    const keys = (await ids.all()).flat();
    const datasets: ArrayCursor<IDataset> = await db.query(mainQuery, { keys });
    res.status(200).json({ result: await datasets.all() });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    res.status(500).json({ message });
  }
});

export default router;
