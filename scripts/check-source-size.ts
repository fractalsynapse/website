import { readdirSync, readFileSync } from 'node:fs';

const roots = ['apps', 'packages', 'scripts', 'tests', 'config', 'docs', 'deployment'];
const javascript = /\.(?:[cm]?js|jsx)$/;
const source = /\.(?:[cm]?[jt]sx?|astro|css)$/;
let violations = 0;
for (const file of readdirSync(new URL('../', import.meta.url), { withFileTypes: true })) {
  if (file.isFile() && javascript.test(file.name)) {
    violations++;
    console.error(`${file.name} must be authored in TypeScript.`);
  }
}
for (const root of roots) {
  const directory = new URL(`../${root}/`, import.meta.url);
  for (const file of readdirSync(directory, { recursive: true, withFileTypes: true })) {
    if (!file.isFile() || !source.test(file.name)) continue;
    const path = `${file.parentPath}/${file.name}`;
    if (javascript.test(file.name)) {
      violations++;
      console.error(`${path} must be authored in TypeScript.`);
    }
    const lines = readFileSync(path, 'utf8').trimEnd().split('\n').length;
    if (lines <= 500) continue;
    violations++;
    console.error(`${path} has ${lines} lines. The limit is 500.`);
  }
}
if (violations) process.exitCode = 1;
