import request from "supertest";
import express from "express";
import router from "../../routes/getDataIdbyTime";

const app = express();
app.use(express.json());
app.use(router);

const fields = ["id", "location_data", "doi", "dataset_publication_date", "temporal_coverage", "authors", "dataset_title", "dataset_source_prefix"];

describe("POST /time/main", () => {
  it("returns datasets with the IDataset fields", async () => {
    const res = await request(app).post("/main").send({ start: "1900-01-01", end: "2030-01-01" }).expect(200);
    for (const d of res.body.result) expect(Object.keys(d)).toEqual(expect.arrayContaining(fields));
  });

  it("returns nothing for a range no dataset covers", async () => {
    const res = await request(app).post("/main").send({ start: "1000-01-01", end: "1000-01-02" }).expect(200);
    expect(res.body.result).toHaveLength(0);
  });
});
