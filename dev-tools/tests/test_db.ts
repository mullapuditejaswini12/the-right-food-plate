import { DatabaseService } from '../../src/lib/services/DatabaseService';

async function test() {
  console.log("Starting test...");
  try {
    const db = await DatabaseService.getContext();
    console.log("db is:", db === undefined ? "undefined" : typeof db);
    if (db) {
       console.log("db.settings is:", db.settings === undefined ? "undefined" : typeof db.settings);
    }
  } catch (error) {
    console.error("Caught error:", error);
  }
}

test();
