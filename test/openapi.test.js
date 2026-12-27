// public/openapi.json describes the one public call, and these tests keep it true (docs/adr/0022).
import { expect, setSystemTime, spyOn, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import worker, { handle } from '../worker/index.ts';
import { CHECKS_A_DAY, DailyChecks, dayWait } from '../worker/daily.ts';
import { addressKey } from '../worker/hosts.js';
import { differs, doc, expectDescribed } from './described.js';

const ORIGIN = 'https://platform.flisk.si';
const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const service = (body, status = 200) => ({ fetch: async () => Response.json(body, { status }) });
const env = (extra) => ({
  PUBLIC_ORIGIN: ORIGIN, CITABLE: service({ score: 80, grade: 'B', checks: [{ title: 'A', status: 'fail' }] }), LINK_PREVIEW: service({ score: 60, checks: [] }), README: service({ score: 90, grade: null, groups: [] }),
  MAIL: service({ score: 84, checks: [] }), PINS: service({ score: null }), VERSIONS: service({ score: 25, findings: [] }), RANKER: service({ stars: 5 }), ...extra,
});
const ask = (query, { deps, ...extra } = {}) => handle(new Request(`${ORIGIN}/api/check${query}`), env(extra), { waitUntil() {} }, deps);
const web = (files, page = () => new Response('<title>x</title>', { headers: { 'content-type': 'text/html' } })) => ({ fetch: async (address) => {
  const url = new URL(address);
  if (url.host === 'a.com') return page();
  if (url.host === 'github.com') return new Response('symref=HEAD:refs/heads/main');
  const name = url.pathname.split('/HEAD/')[1];
  return name in files ? new Response(files[name]) : new Response('', { status: 404 });
} });
const line = doc.paths['/api/check'].get.responses[200].content['application/x-ndjson'].schema;
async function lines(res) {
  expect([res.status, res.headers.get('content-type')]).toEqual([200, 'application/x-ndjson; charset=utf-8']);
  const all = (await res.text()).trim().split('\n').map(JSON.parse);
  expect(all.flatMap((l) => differs(l, line, l.check))).toEqual([]);
  return all;
}

const DESIGN = { name: 'Shop', color: { themes: [{ id: 'light', name: 'Light' }], tokens: [{ name: 'ink', value: '#111' }] }, type: { families: { body: 'Inter, sans-serif' } } };

test('every line of a check is as described', async () => {
  const app = await lines(await ask('?site=a.com&repo=o/r', { deps: web({ 'docs/design/tokens.json': JSON.stringify(DESIGN), 'package.json': '{"scripts":{"start":"x"}}' }) }));
  expect(app.map((l) => l.check).sort()).toEqual(['citable', 'design', 'gel', 'mail', 'pins', 'place', 'preview', 'readme', 'site', 'stars', 'start', 'versions']);
  expect(app.find((l) => l.check === 'design').themes[0].colors).toEqual([{ name: 'ink', value: '#111' }]);
  await lines(await ask('?repo=o/r', { RANKER: service({}, 404), README: service({ error: 'o/r is not a public GitHub repository.' }, 404), deps: web({ 'index.html': 'x', 'docs/design/tokens.json': 'no json', '.github/workflows/flisk-pages.yml': 'slug: shop' }) }));
  await lines(await ask('?repo=o/r', { deps: web({ 'index.html': '<script src="/src/main.tsx">', 'package.json': '{"scripts":{"build":"vite build"}}' }) }));
  await lines(await ask('?site=a.com', { deps: web({}, () => new Response('no', { status: 500 })) }));
  const down = await lines(await ask('?site=a.com&repo=o/r', { CITABLE: service({}, 503), README: service({}, 429), deps: { fetch: async () => { throw new Error('dns'); } } }));
  expect(down.filter((l) => l.state === 'unknown').length).toBeGreaterThan(3);
});
test('a refusal is as described, and says how long to wait', async () => {
  for (const query of ['', '?site=127.0.0.1', '?repo=nope']) await expectDescribed(await ask(query), '/api/check', 400);
  const busy = await ask('?site=a.com', { CHECK_LIMIT: { limit: async () => ({ success: false }) } });
  expect(busy.headers.get('retry-after')).toBe('60');
  await expectDescribed(busy, '/api/check', 429);
  const full = await ask('?site=a.com', { DAILY: { idFromName: (n) => n, get: () => service({ wait: 90 }) } });
  expect(full.headers.get('retry-after')).toBe('90');
  await expectDescribed(full, '/api/check', 429);
});
test('one IPv6 network counts as one address', () => {
  expect(['9.9.9.9', null, '2001:db8::1', '2001:0db8:0:0:ff::2', '2001:db8:1:2:3:4:5:6'].map(addressKey)).toEqual(['9.9.9.9', 'unknown', '2001:db8:0:0', '2001:db8:0:0', '2001:db8:1:2']);
});
test('the description is a file that llms.txt links, and an unknown /v1 address is 404 as JSON', async () => {
  expect(Object.keys(doc.paths)).toEqual(['/api/check']);
  expect(read('public/llms.txt')).toContain(`${ORIGIN}/openapi.json`);
  const first = Bun.TOML.parse(read('wrangler.toml')).assets.run_worker_first;
  expect(first).toEqual(expect.arrayContaining(['/v1', '/v1/*']));
  expect(first).not.toContain('/openapi.json');
  for (const path of ['/v1', '/v1/nothing']) {
    const res = await worker.fetch(new Request(ORIGIN + path), {});
    expect([path, res.status, await res.json()]).toEqual([path, 404, { error: 'Not found.' }]);
  }
});

test('everybody together gets so many checks a day, and the count starts again at 00:00 UTC', async () => {
  const kept = new Map();
  const object = new DailyChecks({ storage: { get: async (k) => kept.get(k), put: async (k, v) => void kept.set(k, v) } });
  const days = { idFromName: (n) => n, get: () => object };
  setSystemTime(new Date('2026-12-27T23:59:00Z'));
  try {
    expect(await dayWait(days)).toBe(0);
    kept.set('today', { day: '2026-12-27', n: CHECKS_A_DAY });
    expect(await dayWait(days)).toBe(60);
    setSystemTime(new Date('2026-12-28T00:00:00Z'));
    expect(await dayWait(days)).toBe(0);
    expect(kept.get('today')).toEqual({ day: '2026-12-28', n: 1 });
  } finally { setSystemTime(); }
});
test('a counter that fails or hangs does not stop a check', async () => {
  const said = spyOn(console, 'error').mockImplementation(() => {});
  const by = (fetch) => ({ idFromName: (n) => n, get: () => ({ fetch }) });
  expect(await dayWait(by(() => Promise.reject(new Error('down'))))).toBe(0);
  expect(await dayWait(by(() => new Promise(() => {})), 5)).toBe(0);
  expect(said).toHaveBeenCalledTimes(2);
  said.mockRestore();
});
