import { IKeyword } from "../../types/types";

// Keeps keywords of up to 3 words (no single characters) and scores them with TF-IDF, normalised to sum to 1
export default function processResult(result: IKeyword[][]): IKeyword[] {
  const keywords = result.flat().filter(({ keyword }) => keyword.length !== 1 && keyword.split(" ").length <= 3);

  const total = keywords.reduce((sum, k) => sum + k.count, 0);
  const tf = new Map<string, number>();
  const docs = new Map<string, number>();
  for (const k of keywords) {
    tf.set(k.keyword, k.count / total);
    docs.set(k.keyword, (docs.get(k.keyword) ?? 0) + 1);
  }

  const scored = keywords.map((k) => ({
    keyword: k.keyword,
    count: tf.get(k.keyword)! * Math.max(0, Math.log(keywords.length / (1 + docs.get(k.keyword)!))),
    dataset_id: k.dataset_id,
  }));
  const sum = scored.reduce((s, k) => s + k.count, 0);
  // every keyword is in every dataset (e.g. GBIF "occurrence"), TF-IDF is all 0 so use plain frequency
  if (!(sum > 0)) return keywords.map((k) => ({ ...k, count: k.count / total }));
  return scored.map((k) => ({ ...k, count: k.count / sum }));
}
