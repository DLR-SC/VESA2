import processResult from "../../services/Wordcloud/lenghtFiltering";
import { IKeyword } from "../../types/types";

const kw = (keyword: string, count: number): IKeyword => ({ keyword, count, dataset_id: ["Dataset/d1"] });

describe("word cloud keyword scoring", () => {
  it("drops single characters and phrases over 3 words, scores sum to 1", () => {
    const out = processResult([[kw("x", 5), kw("sea ice", 4), kw("very long key phrase", 3)], [kw("ocean", 2), kw("arctic", 1)]]);
    expect(out.map((k) => k.keyword)).toEqual(["sea ice", "ocean", "arctic"]);
    expect(out.reduce((s, k) => s + k.count, 0)).toBeCloseTo(1);
  });

  it("keywords shared by every dataset still get real scores, not NaN", () => {
    const out = processResult([[kw("occurrence", 3), kw("specimen", 3)]]);
    expect(out.every((k) => Number.isFinite(k.count) && k.count > 0)).toBe(true);
    expect(out.reduce((s, k) => s + k.count, 0)).toBeCloseTo(1);
  });
});
