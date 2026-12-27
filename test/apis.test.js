// Every product has an API or says why not (docs/adr/0022).
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, spyOn, test } from 'bun:test';
import catalog from '../src/data/catalog.json';
import { APIS, codeOf, isExample, NO_API, requestOf } from '../src/apis.ts';
import { SERVICES } from '../src/services.ts';

const target = { site: 'shop.com/en', repo: 'o/r' };
const isOurs = (host) => host === 'flisk.sh' || host.endsWith('.flisk.si');

test('every Flisk product is in one list, once', () => {
  const hosts = new Set([...catalog.flatMap((g) => g.items).map((i) => new URL(i.url).host).filter(isOurs), ...SERVICES.map((s) => s.host)]);
  const listed = [...APIS, ...NO_API].map((p) => p.host);
  expect([...hosts].filter((h) => !listed.includes(h))).toEqual([]);
  expect(new Set(listed).size).toBe(listed.length);
  for (const p of NO_API) expect(p.why).toEndWith('.');
});
test('a name is the one of the catalog', () => {
  const names = new Map(catalog.flatMap((g) => g.items).filter((i) => new URL(i.url).pathname === '/').map((i) => [new URL(i.url).host, i.name]));
  for (const p of [...APIS, ...NO_API]) if (names.has(p.host)) expect(p.name).toBe(names.get(p.host));
});
test('every address is valid, and the description is on the site of the product', () => {
  for (const a of APIS) {
    expect(new URL(requestOf(a, target).url).host).toBe(a.host);
    for (const link of [a.docs, a.key?.href].filter(Boolean)) expect(new URL(link).host).toBe(a.host);
    expect(a.docs.endsWith('/openapi.json')).toBe(Boolean(a.isOpenApi));
  }
});
test('the samples carry the project, and the key only by its name', () => {
  const of = (host, t = target) => codeOf(APIS.find((a) => a.host === host), t);
  expect(of('citable.flisk.si').curl).toBe("curl 'https://citable.flisk.si/api/check?url=https%3A%2F%2Fshop.com%2Fen'");
  expect(of('mail-score.flisk.si').curl).toContain("domain=shop.com'")
  expect(of('mail-score.flisk.si', { site: 'www.shop.com', repo: '' }).curl).toContain("domain=shop.com'");
  expect(of('platform.flisk.si').curl).toContain('site=shop.com%2Fen&repo=o%2Fr');
  expect(of('platform.flisk.si', { site: 'shop.com', repo: '' }).curl).not.toContain('repo=');
  expect(of('readme.flisk.si', { site: '', repo: '' }).curl).toContain('repo=oven-sh/bun');
  expect(of('search.flisk.si').curl).toBe(`curl 'https://search.flisk.si/v1/search' \\\n  -H "Authorization: Bearer $FLISK_SEARCH_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"query":"react compiler","numResults":5}'`);
});
test('the JavaScript sample, saved as a file, sends the same request', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'samples-'));
  const seen = [];
  const quiet = spyOn(console, 'log').mockImplementation(() => {});
  const net = spyOn(globalThis, 'fetch').mockImplementation(async (url, init = {}) => { seen.push({ url, method: init.method ?? 'GET', body: init.body && JSON.parse(init.body), auth: init.headers?.Authorization }); return new Response('{}'); });
  const keys = APIS.flatMap((a) => (a.key ? [a.key.env] : []));
  const before = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  for (const k of keys) process.env[k] = 'k';
  try {
    for (const target of [{ site: 'shop.com/en', repo: 'o/r' }, { site: "shop.com/it's", repo: '' }]) for (const a of APIS) {
      seen.length = 0;
      const file = join(mkdtempSync(join(dir, 'one-')), 'sample.mjs');
      writeFileSync(file, `${codeOf(a, target).javascript}\nexport {};\n`);
      await import(file);
      expect(seen).toEqual([{ ...requestOf(a, target), auth: a.key ? 'Bearer k' : undefined }]);
    }
  } finally {
    net.mockRestore(); quiet.mockRestore();
    for (const k of keys) if (before[k] === undefined) delete process.env[k]; else process.env[k] = before[k];
    rmSync(dir, { recursive: true, force: true });
  }
});
test('an apostrophe in an address does not end the text for the shell', async () => {
  const grow = APIS.find((a) => a.host === 'grow.flisk.si');
  const odd = { site: "shop.com/it's", repo: '' };
  const args = await Bun.$`sh -c ${codeOf(grow, odd).curl.replace(/^curl/, "printf '%s\\n'")}`.text();
  expect(JSON.parse(args.trim().split('\n').at(-1))).toEqual({ url: "https://shop.com/it's" });
});
test('a sample says when it is not about the project', () => {
  const of = (host, t) => isExample(APIS.find((a) => a.host === host), t);
  expect([of('readme.flisk.si', { site: 'a.com', repo: '' }), of('readme.flisk.si', target), of('citable.flisk.si', { site: '', repo: 'o/r' }), of('maps.flisk.si', { site: '', repo: '' })]).toEqual([true, false, true, false]);
  for (const a of APIS) if (/\bt\.(url|domain|repo)/.test(a.code.toString())) expect([a.host, Boolean(a.uses)]).toEqual([a.host, true]);
});
