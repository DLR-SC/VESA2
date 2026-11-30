import { CollectionType } from "arangojs/collection";
import { db } from "../../database";

// Creates the database and collections on startup if they are missing
export class ArangoInitService {
  static async init() {
    console.log("Initializing ArangoDB...");
    const dbName = process.env.ARANGO_DB_NAME || "vesa2db";
    try {
      const systemDb = db.database("_system");
      if (!(await systemDb.listDatabases()).includes(dbName)) {
        console.log(`Creating database ${dbName}...`);
        await systemDb.createDatabase(dbName);
      }

      const targetDb = db.database(dbName);
      const collections: [string, CollectionType][] = [
        ["Dataset", CollectionType.DOCUMENT_COLLECTION],
        ["Author", CollectionType.DOCUMENT_COLLECTION],
        ["Keywords", CollectionType.DOCUMENT_COLLECTION],
        ["SyncLogs", CollectionType.DOCUMENT_COLLECTION],
        ["HasAuthor", CollectionType.EDGE_COLLECTION],
        ["HasKeyword", CollectionType.EDGE_COLLECTION],
      ];
      for (const [name, type] of collections) {
        const col = targetDb.collection(name);
        if (!(await col.exists())) {
          console.log(`Creating collection: ${name}`);
          await col.create({ type });
        }
      }
      console.log("ArangoDB initialization complete.");
    } catch (error) {
      console.error("ArangoDB initialization failed:", error);
      throw error;
    }
  }
}
