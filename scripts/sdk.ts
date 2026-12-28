#!/usr/bin/env bun
// The SDK, @flisk-sh/sdk and public/sdk.js, from one source (docs/adr/0025).
//   bun run sdk          writes the types from sdk/api/, then public/sdk.js and the files of the package in sdk/dist/
//   bun run sdk fetch    first takes the newest descriptions from the live products
//   bun run sdk check    fails when a live description differs from ours. A job runs it every day
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import openapiTS, { astToString } from 'openapi-typescript';
import ts from 'typescript';

const ROOT = join(import.meta.dir, '..');
const API = join(ROOT, 'sdk/api'), TYPES = join(ROOT, 'sdk/types'), DIST = join(ROOT, 'sdk/dist');
const HEAD = '// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.\n';
export const PRODUCTS = readdirSync(API).map((f) => f.replace('.json', '')).sort((a, b) => a.localeCompare(b));
// Programs may read /api/ on Tools, and only a browser its other addresses.
const addressOf = (name: string) => `https://${name}.flisk.si/${name === 'tools' ? 'api/' : ''}openapi.json`;
const pretty = (text: string) => `${JSON.stringify(JSON.parse(text), null, 2)}\n`;

/** The types of the calls. The list of addresses is left out: nothing uses it, and GEL reads "/mcp" in it as a server of ours. */
export async function typesOf(name: string) {
  const nodes = await openapiTS(readFileSync(join(API, `${name}.json`), 'utf8'), { defaultNonNullable: false });
  return HEAD + astToString(nodes.filter((node) => !(ts.isInterfaceDeclaration(node) && node.name.text === 'paths')));
}
/** The SDK as JavaScript: the same lines without the types, and with the words at the top. */
export const script = () => {
  const source = readFileSync(join(ROOT, 'sdk/index.ts'), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: true } }).outputText;
  return `${source.slice(0, source.indexOf('import type'))}${code}`;
};

async function live(name: string) {
  const res = await fetch(addressOf(name), { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${addressOf(name)} answered ${res.status}`);
  return pretty(await res.text());
}
async function build() {
  mkdirSync(TYPES, { recursive: true });
  await Promise.all(PRODUCTS.map(async (name) => writeFileSync(join(TYPES, `${name}.ts`), await typesOf(name))));
  writeFileSync(join(ROOT, 'public/sdk.js'), script());
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });
  writeFileSync(join(DIST, 'index.js'), script());
  const made = Bun.spawnSync(['bunx', 'tsc', '--ignoreConfig', '--declaration', '--emitDeclarationOnly', '--strict', '--target', 'ES2022', '--module', 'ESNext', '--moduleResolution', 'bundler', '--lib', 'ES2022,DOM,DOM.Iterable', '--outDir', DIST, 'sdk/index.ts'], { cwd: ROOT, stdout: 'inherit', stderr: 'inherit' });
  if (made.exitCode) throw new Error('The types of the package were not made.');
}

if (import.meta.main) {
  const what = process.argv[2];
  if (what === 'check' || what === 'fetch') {
    const all = await Promise.all(PRODUCTS.map(async (name) => ({ name, now: await live(name) })));
    const changed = all.filter(({ name, now }) => now !== readFileSync(join(API, `${name}.json`), 'utf8'));
    console.log(changed.length ? `Changed: ${changed.map((c) => c.name).join(', ')}` : 'Every description is the live one.');
    if (what === 'fetch') for (const { name, now } of changed) writeFileSync(join(API, `${name}.json`), now);
    else if (changed.length) { console.error('Run: bun run sdk fetch && bun run check, then open a pull request. Raise the version in sdk/package.json when a type changed.'); process.exitCode = 1; }
  } else if (what) { console.error('Say fetch, check or nothing.'); process.exitCode = 1; }
  if (!what || what === 'fetch') await build();
}
