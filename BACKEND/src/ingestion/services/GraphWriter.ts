import { Database } from 'arangojs';
import { GraphPayload } from './RelationExtractor';

// Datasets with no start and no end date are skipped, they can't go on the time chart
const hasTemporal = (p: GraphPayload) => !(p.dataset?.temporal && p.dataset.temporal.start === null && p.dataset.temporal.end === null);

export class GraphWriter {
  constructor(private db: Database) {}

  public async writeBatch(payloads: GraphPayload[], sourcePrefix?: string): Promise<void> {
    const valid = payloads.filter(hasTemporal);
    if (valid.length === 0) return;

    const tag = (obj: any) => (sourcePrefix && obj ? { ...obj, source_prefix: sourcePrefix } : obj);
    // dedupe inside the batch, ArangoDB rejects the same key twice in one save
    const uniqueBy = (arr: any[], key: (x: any) => string) => [...new Map(arr.map((x) => [key(x), x])).values()].map(tag);
    const byKey = (x: any) => x._key;

    try {
      const datasets = valid.map((p) => p.dataset).filter(Boolean).map(tag);
      const authors = uniqueBy(valid.flatMap((p) => p.authors || []), byKey);
      const keywords = uniqueBy(valid.flatMap((p) => p.keywords || []), byKey);
      const hasAuthor = uniqueBy(valid.flatMap((p) => p.edgesHasAuthor || []), byKey);
      const hasKeyword = uniqueBy(valid.flatMap((p) => p.edgesHasKeyword || []), byKey);

      if (datasets.length) await this.db.collection('Dataset').save(datasets, { overwriteMode: 'update' });
      if (authors.length) await this.db.collection('Author').save(authors, { overwriteMode: 'update' });
      if (keywords.length) await this.db.collection('Keywords').save(keywords, { overwriteMode: 'update' });
      if (hasAuthor.length) await this.db.collection('HasAuthor').save(hasAuthor, { overwriteMode: 'ignore' });
      if (hasKeyword.length) await this.db.collection('HasKeyword').save(hasKeyword, { overwriteMode: 'ignore' });
    } catch (error: any) {
      console.error(`\x1b[31m[GraphWriter] ✘ Batch write failed: ${error.message}\x1b[0m`);
      throw error;
    }
  }
}
