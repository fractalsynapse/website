import { createPool } from '../packages/runtime/src/postgres.ts';
import { prepareDatabase } from '../packages/runtime/src/migrations.ts';

const pool = createPool();
try {
  await prepareDatabase(pool);
  console.log('Fractal Synapse website inquiry schema is ready.');
} finally { await pool.end(); }
