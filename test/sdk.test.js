import { afterEach, expect, test } from 'bun:test';
import { createFlisk, FliskError } from '../public/sdk.js';

afterEach(() => { delete globalThis.window; delete globalThis.document; });
function fake(body, status = 200) {
  const calls = [];
  return { calls, fetch: async (url, init) => { calls.push({ url, ...init }); return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }); } };
}

test('ask sends the key and returns the text', async () => {
  const f = fake({ choices: [{ message: { content: 'hi' } }] });
  expect(await createFlisk({ inferenceKey: 'k', fetch: f.fetch }).ai.ask('hello')).toBe('hi');
  expect(f.calls[0]).toMatchObject({ url: 'https://inference.flisk.si/v1/chat/completions', method: 'POST', headers: { authorization: 'Bearer k' } });
  expect(JSON.parse(f.calls[0].body)).toEqual({ model: 'flisk-wolf-chat', messages: [{ role: 'user', content: 'hello' }] });
});
test('pods and checks call the right address', async () => {
  const f = fake({ id: 'p' });
  const flisk = createFlisk({ fleetKey: 'k', fetch: f.fetch });
  await flisk.pods.start();
  await flisk.pods.run('a/b', 'ls');
  await flisk.pods.stop('p');
  await flisk.check.readme('o/r');
  expect(f.calls.map((c) => `${c.method} ${c.url}`)).toEqual(['POST https://fleet.flisk.si/v1/pods', 'POST https://fleet.flisk.si/v1/pods/a%2Fb/run', 'DELETE https://fleet.flisk.si/v1/pods/p', 'GET https://readme.flisk.si/api/score?repo=o%2Fr']);
  expect(f.calls[3].headers.authorization).toBeUndefined();
});
test('search finds pages and reads them', async () => {
  const f = fake({ results: [] });
  const flisk = createFlisk({ searchKey: 'k', fetch: f.fetch });
  await flisk.search.find('bun', { numResults: 3 });
  await flisk.search.read('https://a.com');
  await flisk.search.read(['https://a.com', 'https://b.com'], { text: true });
  expect(f.calls.map((c) => [c.method, c.url, c.headers.authorization, JSON.parse(c.body)])).toEqual([
    ['POST', 'https://search.flisk.si/v1/search', 'Bearer k', { query: 'bun', numResults: 3 }],
    ['POST', 'https://search.flisk.si/v1/contents', 'Bearer k', { urls: ['https://a.com'] }],
    ['POST', 'https://search.flisk.si/v1/contents', 'Bearer k', { urls: ['https://a.com', 'https://b.com'], text: true }],
  ]);
  expect((await createFlisk({ fetch: f.fetch }).search.find('x').catch((e) => e)).message).toContain('searchKey');
});
test('errors carry the status and the words of the service', async () => {
  const f = fake({ error: { code: 'rate_limited', message: 'slow down' } }, 429);
  const err = await createFlisk({ inferenceKey: 'k', fetch: f.fetch }).ai.ask('x').catch((e) => e);
  expect(err).toBeInstanceOf(FliskError);
  expect(err).toMatchObject({ message: 'slow down', status: 429, code: 'rate_limited' });
  const html = await createFlisk({ fetch: fake('<h1>oops</h1>', 502).fetch }).check.citable('https://a.com').catch((e) => e);
  expect(html.message).toBe('citable.flisk.si answered 502');
});
test('a missing key is a clear error, before any request', async () => {
  const f = fake({});
  expect((await createFlisk({ fetch: f.fetch }).ai.ask('x').catch((e) => e)).code).toBe('no_key');
  expect(f.calls).toHaveLength(0);
});
test('in a page: keys are refused, events go to the analytics tag', () => {
  globalThis.document = {};
  const seen = [];
  globalThis.window = {};
  expect(() => createFlisk({ inferenceKey: 'k' })).toThrow('Keep Flisk keys on your server');
  expect(() => createFlisk({ searchKey: 'k' })).toThrow('Keep Flisk keys on your server');
  expect(createFlisk().track('signup')).toBe(false);
  globalThis.window.flisk = (n) => seen.push(n);
  expect(createFlisk().track('signup')).toBe(true);
  expect(seen).toEqual(['signup']);
});
test('text, lines of JSON and the seconds to wait are read', async () => {
  const flisk = (body, status) => createFlisk({ fetch: fake(body, status).fetch });
  expect(await flisk('<svg/>').drawings.svg('o/r')).toBe('<svg/>');
  expect(await flisk('{"check":"site"}\n{"check":"mail"}\n').check.all({ site: 'a.com' })).toEqual([{ check: 'site' }, { check: 'mail' }]);
  const busy = async () => Response.json({ error: 'Too many today.', code: 'daily_limit' }, { status: 429, headers: { 'retry-after': '90' } });
  expect(await createFlisk({ fetch: busy }).library.find('x').catch((e) => e)).toMatchObject({ message: 'Too many today.', code: 'daily_limit', status: 429, retryAfter: 90 });
});
test('options go in the address: true is 1, and what is not set stays out', async () => {
  const f = fake({});
  const flisk = createFlisk({ fetch: f.fetch });
  await flisk.check.citable('https://a.com/?b=1&c=2', { fresh: true });
  await flisk.check.linkPreview('https://a.com', { fresh: false });
  await flisk.drawings.svg('o/r?x');
  expect(f.calls.map((c) => c.url)).toEqual(['https://citable.flisk.si/api/check?fresh=1&url=https%3A%2F%2Fa.com%2F%3Fb%3D1%26c%3D2', 'https://link-preview.flisk.si/api/check?url=https%3A%2F%2Fa.com', 'https://gardener.flisk.si/o/r%3Fx.svg?wait=1']);
});
test('a web worker refuses every key too, also one of a product that joins later', () => {
  const { WorkerGlobalScope: scope, location } = globalThis;
  const set = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  try {
    set('WorkerGlobalScope', class {});
    expect(() => createFlisk({ hostKey: 'k' })).not.toThrow(); // a Worker at Cloudflare has no location
    set('location', { href: 'https://a.com/worker.js' });
    for (const name of ['inferenceKey', 'fleetKey', 'searchKey', 'hostKey', 'analyticsKey', 'laterKey']) expect(() => createFlisk({ [name]: 'k' })).toThrow('Keep Flisk keys on your server');
    expect(() => createFlisk({ fetch })).not.toThrow();
  } finally {
    for (const [name, value] of [['WorkerGlobalScope', scope], ['location', location]]) if (value === undefined) delete globalThis[name]; else set(name, value);
  }
});
test('a signal stops the calls of a pod, and is not sent as a part of them', async () => {
  const f = fake({});
  const flisk = createFlisk({ fleetKey: 'k', fetch: f.fetch });
  const signal = AbortSignal.timeout(10_000);
  await flisk.pods.start({ cpu: 1, ram: 1, signal });
  await flisk.pods.run('p', 'ls', { signal });
  await flisk.pods.stop('p', { signal });
  expect(f.calls.map((c) => c.signal === signal)).toEqual([true, true, true]);
  expect(f.calls.map((c) => c.body)).toEqual(['{"cpu":1,"ram":1}', '{"command":"ls"}', undefined]);
});
test('an id that would lead to another address is refused, before any request', async () => {
  const f = fake({});
  const flisk = createFlisk({ fleetKey: 'k', fetch: f.fetch });
  for (const bad of ['', '.', '..']) {
    expect((await flisk.pods.stop(bad).catch((e) => e)).code).toBe('bad_id');
    expect((await flisk.tools.get(bad).catch((e) => e)).code).toBe('bad_id');
  }
  expect((await flisk.drawings.svg('../x').catch((e) => e)).code).toBe('bad_id');
  expect(f.calls).toHaveLength(0);
});
test('lines that end too early are a FliskError', async () => {
  const e = await createFlisk({ fetch: fake('{"a":1}\n{"b', 200).fetch }).check.all({ site: 'a.com' }).catch((x) => x);
  expect([e instanceof FliskError, e.code]).toEqual([true, 'bad_answer']);
});
test('the newest entry of the SDK changelog is the version that gets published', async () => {
  const { version } = await Bun.file(new URL('../sdk/package.json', import.meta.url)).json();
  const changelog = await Bun.file(new URL('../sdk/CHANGELOG.md', import.meta.url)).text();
  expect(changelog.match(/^## (.+)$/m)[1]).toBe(version);
});
test('a chat on a person\'s own AI account goes to that provider, with the Flisk key', async () => {
  const f = fake({});
  const flisk = createFlisk({ inferenceKey: 'k', fetch: f.fetch });
  await flisk.ai.accounts.chat('openai', { model: 'm', messages: [] });
  expect(f.calls[0]).toMatchObject({ url: 'https://inference.flisk.si/providers/openai/v1/chat/completions', method: 'POST', headers: { authorization: 'Bearer k' } });
  expect((await flisk.ai.accounts.models('..').catch((e) => e)).code).toBe('bad_id');
  expect((await createFlisk({ fetch: f.fetch }).ai.accounts.list().catch((e) => e)).code).toBe('no_key');
  expect(f.calls).toHaveLength(1);
});
