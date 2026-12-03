import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const rules = process.argv.includes('--rules');
if (rules && process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8080') {
  throw new Error('Run npm run test:integration to start the local Firestore emulator.');
}
const files = rules
  ? ['tests/rules.test.mjs']
  : (await readdir('tests'))
      .filter((name) => name.endsWith('.test.mjs') && name !== 'rules.test.mjs')
      .sort()
      .map((name) => `tests/${name}`);
if (!files.length) throw new Error('No Node tests found.');
const result = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exit(result.status ?? 1);
