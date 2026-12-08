import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInitialSeed } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

let dbCache = null;

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadDb() {
  if (dbCache) return dbCache;
  ensureDir();
  if (!fs.existsSync(DB_PATH)) {
    const seed = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    dbCache = seed;
    return dbCache;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  dbCache = JSON.parse(raw);
  return dbCache;
}

export function saveDb(nextDb) {
  ensureDir();
  dbCache = nextDb;
  fs.writeFileSync(DB_PATH, JSON.stringify(nextDb, null, 2), 'utf-8');
  return dbCache;
}

export function resetDb() {
  const seed = createInitialSeed();
  return saveDb(seed);
}
