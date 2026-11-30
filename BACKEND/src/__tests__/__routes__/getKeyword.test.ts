import request from "supertest";
import express from "express";
import router from "../../routes/getKeywords";
import { db } from "../../database";

const app = express();
app.use(express.json());
app.use(router);

const keyword = expect.objectContaining({ keyword: expect.any(String), count: expect.any(Number), dataset_id: expect.any(Array) });

describe("/keywords", () => {
  it("GET /all returns scored keywords", async () => {
    const res = await request(app).get("/all").expect(200);
    for (const k of res.body.result) expect(k).toEqual(keyword);
  });

  it("POST / only returns keywords of the given datasets", async () => {
    const ids: string[] = await (await db.query("FOR d IN Dataset LIMIT 3 RETURN d._id")).all();
    const res = await request(app).post("/").send({ key: ids }).expect(200);
    for (const k of res.body.result) {
      expect(k).toEqual(keyword);
      expect(k.dataset_id.some((id: string) => ids.includes(id))).toBe(true);
    }
  });
});
