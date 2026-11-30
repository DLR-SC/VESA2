import request from "supertest";
import express from "express";
import router from "../../routes/getDataById";

const app = express();
app.use(express.json());
app.use(router);

const fields = ["id", "location_data", "doi", "dataset_publication_date", "temporal_coverage", "authors", "dataset_title", "dataset_source_prefix"];

// Works on any VESA2 database, the ids are read from it first
describe("/main", () => {
  it("GET /all returns datasets with the IDataset fields", async () => {
    const res = await request(app).get("/all").expect(200);
    expect(res.body.result).toBeInstanceOf(Array);
    for (const d of res.body.result) expect(Object.keys(d)).toEqual(expect.arrayContaining(fields));
  });

  it("POST / returns exactly the datasets asked for", async () => {
    const ids = (await request(app).get("/all")).body.result.slice(0, 3).map((d: { id: string }) => d.id);
    const res = await request(app).post("/").send({ key: ids }).expect(200);
    expect(res.body.result.map((d: { id: string }) => d.id).sort()).toEqual([...ids].sort());
  });

  it("POST / with an unknown id returns nothing", async () => {
    const res = await request(app).post("/").send({ key: ["Dataset/does_not_exist"] }).expect(200);
    expect(res.body.result).toHaveLength(0);
  });
});
