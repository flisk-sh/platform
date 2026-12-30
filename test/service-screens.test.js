import { beforeAll, describe, expect, test } from 'bun:test';
import { decodeJwt } from 'jose';
import { compare } from '../src/pages/Visitors.tsx';
import { nextName } from '../src/pages/Keys.tsx';
import { countsOf } from '../src/pages/Search.tsx';
import { aboutChat, aboutCost, costOf, dollarsOf, leftOut } from '../src/pages/Usage.tsx';
import { handle } from '../worker/index.ts';
import { aiCost, COUNTED_FROM } from '../worker/service-screens.js';
import { callersWithKeys, verifyServiceJwt } from '../worker/service-jwt.js';
import { sessionCookie } from './session.js';

const ORIGIN = 'https://platform.flisk.si';
const NOW = 1_800_000_000_000;
const DAY = 24 * 3600_000;
const KID = '202612220900';
const b64u = (b) => Buffer.from(b).toString('base64url');
let priv, pub;
beforeAll(async () => {
  const p = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']);
  priv = b64u(await crypto.subtle.exportKey('pkcs8', p.privateKey));
  pub = b64u(await crypto.subtle.exportKey('raw', p.publicKey));
});

/** A service that answers from a table: { 'GET /path': answer }. An answer is a body, a Response maker, or missing (404). */
function fake(table) {
  const calls = [];
  return {
    calls,
    async fetch(req) {
      const url = new URL(req.url);
      const jwt = req.headers.get('authorization').slice(7);
      calls.push({ jwt, does: `${req.method} ${url.pathname}${url.search}`, action: decodeJwt(jwt).scope, body: req.body ? await req.json() : undefined });
      const a = table[`${req.method} ${url.pathname}`];
      return typeof a === 'function' ? a(url) : a ? Response.json(a) : Response.json({ error: 'not here' }, { status: 404 });
    },
  };
}
const makeEnv = (over) => ({ PUBLIC_ORIGIN: ORIGIN, SESSION_SECRET: 'test-only', [`FS1_KEY_${KID}`]: priv, ...over });
async function call(method, path, env, { body, signedIn = NOW, anonymous, origin = ORIGIN } = {}) {
  const who = anonymous ? {} : { cookie: await sessionCookie({ login: 'ana', id: 7 }, signedIn), 'x-flisk-account': '7' };
  const res = await handle(new Request(ORIGIN + path, { method, headers: { ...who, origin }, body: body && JSON.stringify(body) }), env, { waitUntil() {} }, { now: NOW });
  return { status: res.status, body: await res.json(), headers: res.headers };
}

const usage = { totals: { requests: 5, input: 1, output: 1 }, daily: [{ date: '2027-01-14', requests: 5, input: 1, output: 1 }] };
const aKey = { id: 'a1b2c3', name: 'Shop', prefix: 'fi-ab', last4: 'wxyz', created: '2027-01-01T00:00:00Z', lastUsed: null };
const inference = (over = {}) => fake({ 'GET /api/keys': [{ ...aKey, hash: 'never shown' }], 'GET /api/usage': usage, 'POST /api/keys': () => Response.json({ id: 'd4', name: 'Shop 2', key: 'fi-secret' }, { status: 201 }), 'DELETE /api/keys/a1b2c3': { ok: true }, ...over });

describe('AI and keys', () => {
  test('shows the keys and the usage, and nothing else that Inference says', async () => {
    const INFERENCE = inference();
    expect((await call('GET', '/api/keys', makeEnv({ INFERENCE }))).body).toEqual({ keys: [aKey], usage: { requests: 5, daily: [{ date: '2027-01-14', requests: 5 }] } });
    // the keys and the usage are asked for at the same time, so either call can arrive first
    const { jwt } = INFERENCE.calls.find((c) => c.action === 'key_list');
    const callers = callersWithKeys({ platform: { actions: ['key_list'], why: ['person'] } }, { [`FS1_PUB_PLATFORM_${KID}`]: pub });
    expect(await verifyServiceJwt(jwt, { callers, aud: 'https://inference.flisk.si', action: 'key_list', now: NOW / 1000 })).toMatchObject({ login: 'ana', githubId: 7, why: 'person' });
  });
  test('without the numbers the keys are still there', async () => {
    const INFERENCE = inference({ 'GET /api/usage': () => new Response('x', { status: 500 }) });
    expect((await call('GET', '/api/keys', makeEnv({ INFERENCE }))).body).toEqual({ keys: [aKey], usage: null });
  });
  test('a new key goes to the person once and is not cached', async () => {
    const INFERENCE = inference();
    const made = await call('POST', '/api/keys', makeEnv({ INFERENCE }), { body: { name: ' Shop 2 ' } });
    expect(made).toMatchObject({ status: 201, body: { id: 'd4', name: 'Shop 2', key: 'fi-secret' } });
    expect(made.headers.get('cache-control')).toBe('no-store');
    expect(INFERENCE.calls).toMatchObject([{ action: 'key_create', body: { name: 'Shop 2' } }]);
  });
  test('revoking names one key', async () => {
    const INFERENCE = inference();
    expect((await call('DELETE', '/api/keys/a1b2c3', makeEnv({ INFERENCE }))).body).toEqual({ removed: true });
    expect(INFERENCE.calls).toMatchObject([{ does: 'DELETE /api/keys/a1b2c3', action: 'key_revoke' }]);
  });
  test('what Inference refuses comes in its own words, and a refused key of ours is not "sign in again"', async () => {
    const at = (status, error) => call('POST', '/api/keys', makeEnv({ INFERENCE: inference({ 'POST /api/keys': () => Response.json({ error }, { status }) }) }), { body: { name: 'x' } });
    expect(await at(400, 'limit of 10 active keys')).toMatchObject({ status: 400, body: { error: 'limit of 10 active keys' } });
    expect((await at(401, 'service token refused')).status).toBe(502);
  });
  test('a key is named after the project, with a number when the name is taken', () => {
    expect(nextName('Shop', [])).toBe('Shop');
    expect(nextName('Shop', ['Shop', 'Shop 2'])).toBe('Shop 3');
    expect(nextName('x'.repeat(80), ['x'.repeat(36)]).length).toBeLessThanOrEqual(40);
  });
});

describe('Visitors', () => {
  const numbers = { current: { visitors: 9, pageviews: 20 }, previous: { visitors: 4 }, series: [{ t: '2027-01-14 00:00:00', v: 9, pv: 20 }], panels: { pages: [{ k: '/', v: 9 }], channels: [{ k: 'Direct', v: 9 }] } };
  const stats = { visitors: 9, before: 4, series: [{ day: '2027-01-14', visitors: 9 }], pages: [{ name: '/', visitors: 9 }], channels: [{ name: 'Direct', visitors: 9 }] };
  const only = (domain) => (url) => (url.searchParams.get('site') === domain ? Response.json(numbers) : Response.json({ error: 'site not found' }, { status: 404 }));
  test('asks for one website and one week, as Analytics allows', async () => {
    const ANALYTICS = fake({ 'GET /api/stats': numbers });
    expect((await call('GET', '/api/visitors?site=www.ana.dev/shop', makeEnv({ ANALYTICS }))).body).toEqual({ domain: 'ana.dev', stats });
    expect(ANALYTICS.calls.map((c) => c.does)).toEqual(['GET /api/stats?site=ana.dev&range=7d&parts=pages%2Cchannels']);
  });
  test('a subdomain is counted under the domain above it, when the person has that one', async () => {
    const sites = (...all) => ({ 'GET /api/sites': { sites: all.map((domain) => ({ domain })) } });
    const at = async (t) => (await call('GET', '/api/visitors?site=shop.ana.dev', makeEnv({ ANALYTICS: fake(t) }))).body;
    expect(await at({ 'GET /api/stats': only('ana.dev'), ...sites('other.dev', 'ana.dev') })).toEqual({ domain: 'ana.dev', stats });
    expect(await at(sites('other.dev', 'notana.dev'))).toEqual({ domain: 'shop.ana.dev', stats: null });
  });
  test('a bad address asks nothing', async () => {
    const ANALYTICS = fake({});
    for (const q of ['', '?site=localhost', '?site=']) expect((await call('GET', `/api/visitors${q}`, makeEnv({ ANALYTICS }))).status).toBe(400);
    expect(ANALYTICS.calls).toEqual([]);
  });
  test('the week is compared in words', () => {
    expect([compare(9, 4), compare(4, 9), compare(4, 4), compare(4, null)]).toEqual(['5 more than in the 7 days before', '5 fewer than in the 7 days before', 'As many as in the 7 days before', '']);
  });
});

describe('Computers', () => {
  const pod = (id, status) => ({ id, provider: 'e2b', cpu: 1, ram: 2, started: '2027-01-14T00:00:00Z', status });
  const fleet = (over = {}) => fake({ 'GET /v1/pods': { pods: [pod('e2b-1', 'running'), pod('e2b-2', 'likely-stopped'), pod('e2b-3', 'stopped'), pod('e2b-4', 'gone')] }, 'GET /v1/connections': { connections: { e2b: { hint: '…x' } } }, 'DELETE /v1/pods/e2b-1': { stopped: true }, ...over });
  test('shows what may be running, without the provider keys', async () => {
    const { body } = await call('GET', '/api/computers', makeEnv({ FLEET: fleet() }));
    expect(body.computers.map((c) => [c.id, c.isUnsure, c.pricePerHour])).toEqual([['e2b-1', false, null], ['e2b-2', true, null]]);
    expect(body.hasProvider).toBe(true);
    expect(JSON.stringify(body)).not.toContain('…x');
  });
  test('stops one, and passes on why it could not', async () => {
    const FLEET = fleet();
    expect((await call('DELETE', '/api/computers/e2b-1', makeEnv({ FLEET }))).body).toEqual({ stopped: true });
    expect(FLEET.calls).toMatchObject([{ does: 'DELETE /v1/pods/e2b-1', action: 'pod_stop' }]);
    expect(await call('DELETE', '/api/computers/e2b-1', makeEnv({ FLEET: fleet({ 'DELETE /v1/pods/e2b-1': () => Response.json({ error: 'e2b: no' }, { status: 502 }) }) }))).toMatchObject({ status: 502, body: { error: 'e2b: no' } });
  });
});

describe('MCP', () => {
  const at = NOW / 1000;
  const answer = {
    agents: [{ name: 'Claude', connectors: ['Ship'], created: at - 900, last_used: null, calls_today: 2, id: 'never shown', recent: [{ at, connector: 'Ship', action: 'projects', code: 200 }, { at, connector: null, action: 'list_connections', code: 502 }] }],
    waiting: [{ connector: 'Ship', summary: 'Deploy ana/shop', created: at, expires: at + 600 }],
  };
  test('shows the agents, their calls and what waits, in the name of this person', async () => {
    const CONNECTORS = fake({ 'GET /service/agents': answer });
    const now = new Date(NOW).toISOString();
    expect((await call('GET', '/api/agents', makeEnv({ CONNECTORS }))).body).toEqual({
      agents: [{ name: 'Claude', connectors: ['Ship'], created: new Date(NOW - 900_000).toISOString(), lastUsed: null, callsToday: 2, recent: [{ at: now, connector: 'Ship', action: 'projects', failed: false }, { at: now, connector: null, action: 'list_connections', failed: true }] }],
      waiting: [{ connector: 'Ship', summary: 'Deploy ana/shop', expires: new Date(NOW + 600_000).toISOString() }],
    });
    expect(CONNECTORS.calls).toMatchObject([{ does: 'GET /service/agents', action: 'agent_list' }]);
    expect(decodeJwt(CONNECTORS.calls[0].jwt)).toMatchObject({ aud: 'https://connectors.flisk.si' });
  });
  test('it only reads', async () => {
    const CONNECTORS = fake({});
    for (const [m, p] of [['POST', '/api/agents'], ['DELETE', '/api/agents/a1'], ['GET', '/api/agents/a1']]) expect((await call(m, p, makeEnv({ CONNECTORS }))).status).toBe(405);
    expect((await call('GET', '/api/agents', makeEnv({ CONNECTORS }), { anonymous: true })).status).toBe(401);
    expect((await call('GET', '/api/agents', { ...makeEnv({ CONNECTORS }), [`FS1_KEY_${KID}`]: undefined })).status).toBe(503);
    expect(CONNECTORS.calls).toEqual([]);
  });
});

test('nothing is sent for a visitor, another site, an old sign-in, a wrong id or method, or without a key', async () => {
  const all = { INFERENCE: fake({}), ANALYTICS: fake({}), FLEET: fake({}) };
  const env = makeEnv(all);
  expect((await call('GET', '/api/keys', env, { anonymous: true })).status).toBe(401);
  expect((await call('POST', '/api/keys', env, { body: { name: 'x' }, origin: 'https://evil.example' })).status).toBe(403);
  for (const [m, p, body] of [['POST', '/api/keys', { name: 'x' }], ['DELETE', '/api/keys/a1'], ['DELETE', '/api/computers/e2b-1']]) expect((await call(m, p, env, { body, signedIn: NOW - DAY - 1000 })).body.needs).toBe('signin');
  for (const [m, p] of [['DELETE', '/api/keys/..%2Fusage'], ['DELETE', '/api/computers/..%2F..'], ['DELETE', '/api/keys/%zz'], ['DELETE', '/api/computers'], ['POST', '/api/computers'], ['POST', '/api/visitors'], ['GET', '/api/keys/a1'], ['PUT', '/api/keys']]) expect([m, p, (await call(m, p, env)).status >= 400]).toEqual([m, p, true]);
  for (const name of ['', 'x'.repeat(41), 7]) expect((await call('POST', '/api/keys', env, { body: { name } })).status).toBe(400);
  for (const p of ['/api/keys', '/api/visitors?site=ana.dev', '/api/computers']) expect((await call('GET', p, { ...env, [`FS1_KEY_${KID}`]: undefined })).status).toBe(503);
  expect(Object.values(all).flatMap((s) => s.calls)).toEqual([]);
});

describe('Search', () => {
  const ID = 'aB3dE6gH9jK2mN5p';
  const table = (over = {}) => fake({
    'GET /service/keys': { keys: [{ id: ID, name: 'Shop', last4: 'wxyz', createdAt: '2027-01-01T00:00:00Z', lastUsed: null, hash: 'never shown' }], max: 10, today: { day: '2027-01-15', calls: 3, limit: 200, left: 197 }, days: [] },
    'GET /service/sites': { sites: [{ id: 's1', address: 'https://a.com/', state: 'proven', proof: 'ship', pages: { in: 2, waiting: 0, out: 1 } }, { id: 's2', address: 'https://b.com/', state: 'unproven', proof: null, proofs: [{ value: 'secret code' }] }], max: 10 },
    'GET /service/sites/s1/pages': { pages: [{ url: 'https://a.com/x', title: 'X', state: 'out', reason: 'noindex', why: 'the page says noindex', readAt: null }], next: null },
    'POST /service/sites': () => Response.json({ id: 's3', address: 'https://c.com/' }, { status: 201 }),
    'POST /service/sites/s1/pages': () => Response.json({}, { status: 202 }),
    'POST /service/keys': () => Response.json({ id: ID, name: 'New', key: 'search_secret' }, { status: 201 }),
    [`DELETE /service/keys/${ID}`]: { ok: true },
    ...over,
  });
  const at = (method, path, over, body) => { const SEARCH = table(over); return call(method, path, makeEnv({ SEARCH }), { body }).then((r) => ({ ...r, calls: SEARCH.calls })); };
  test('shows keys, calls and sites, and nothing else that Search says', async () => {
    expect((await at('GET', '/api/search')).body).toEqual({
      keys: [{ id: ID, name: 'Shop', last4: 'wxyz', created: '2027-01-01T00:00:00Z', lastUsed: null }], max: 10, today: { calls: 3, limit: 200 },
      sites: [{ id: 's1', address: 'https://a.com/', isProven: true, isApp: true, pages: { in: 2, waiting: 0, out: 1 } }, { id: 's2', address: 'https://b.com/', isProven: false, isApp: false, pages: null }],
    });
    expect((await at('GET', '/api/sites?site=s1')).body).toEqual({ pages: [{ url: 'https://a.com/x', title: 'X', state: 'out', why: 'the page says noindex' }], hasMore: false });
    expect((await at('GET', '/api/sites?site=..%2Fkeys')).calls).toEqual([]);
  });
  test('without the sites a key can still be revoked', async () => {
    const got = await at('GET', '/api/search', { 'GET /service/sites': () => new Response('x', { status: 500 }) });
    expect([got.status, got.body.sites, got.body.keys.length]).toEqual([200, null, 1]);
  });
  test('each press is one action in the name of the person', async () => {
    const made = await at('POST', '/api/search', {}, { name: ' New ' });
    expect([made.status, made.body, made.calls[0].action, made.calls[0].body]).toEqual([201, { id: ID, name: 'New', key: 'search_secret' }, 'key_create', { name: 'New' }]);
    expect((await at('DELETE', `/api/search/${ID}`)).calls).toMatchObject([{ action: 'key_revoke' }]);
    expect((await at('POST', '/api/sites', {}, { url: ' c.com ' })).calls).toMatchObject([{ action: 'site_add', body: { url: 'c.com' } }]);
    expect((await at('POST', '/api/sites', {}, { url: 'https://a.com/x', id: 's1' })).calls).toMatchObject([{ does: 'POST /service/sites/s1/pages', action: 'page_read_again', body: { url: 'https://a.com/x' } }]);
    for (const body of [null, {}, { url: 'https://a.com/x', id: '../keys' }]) expect((await at('POST', '/api/sites', {}, body)).calls).toEqual([]);
    expect((await call('POST', '/api/sites', makeEnv({ SEARCH: table() }), { body: { url: 'c.com' }, signedIn: NOW - 2 * DAY })).body.needs).toBe('signin');
  });
  test('what Search refuses comes in its own words, with what to do', async () => {
    const no = await at('POST', '/api/sites', { 'POST /service/sites': () => Response.json({ error: { code: 'on_ship', message: 'Apps on Flisk Ship need no proof.', hint: 'Turn it on there.' } }, { status: 400 }) }, { url: 'a.flisk.sh' });
    expect(no).toMatchObject({ status: 400, body: { error: 'Apps on Flisk Ship need no proof. Turn it on there.' } });
  });
  test('the numbers of a site are in words', () => {
    const site = { id: 's', address: 'https://a.com/', isProven: true, isApp: false, pages: { in: 2, waiting: 0, out: 1 } };
    expect(countsOf(site)).toEqual(['Pages in Search: 2', 'Left out: 1']);
    expect(countsOf({ ...site, isProven: false, pages: null })).toEqual(['Not read yet: show first that it is yours']);
  });
});

describe('Usage', () => {
  const HOUR = 3600_000;
  const iso = (ms) => new Date(ms).toISOString();
  const pod = (over) => ({ id: 'x', provider: 'e2b', cpu: 1, ram: 2, pricePerHour: 0.1, started: iso(NOW - 5 * HOUR), stopped: null, gone: null, ...over });
  const row = (over) => ({ day: '2027-01-14', app: 'inference', meter: 'tokens_in', pays: 'flisk', amount: 1, ...over });
  const services = (over = {}) => ({
    INFERENCE: fake({ 'GET /api/usage': { ...usage, daily: [{ date: '2027-01-13', requests: 2, input: 10, output: 5 }, { date: '2027-01-14', requests: 5, input: 1, output: 1 }] } }),
    SEARCH: fake({ 'GET /service/keys': { keys: [{ id: 'k', name: 'never shown' }], days: [{ day: '2027-01-13', keyId: 'k', calls: 3 }, { day: '2027-01-14', keyId: 'k', calls: 4 }] } }),
    FLEET: fake({ 'GET /v1/pods': { pods: [pod({ status: 'stopped', stopped: iso(NOW - 3 * HOUR) })] } }),
    USAGE: fake({ 'GET /service/usage': { days: [row({ day: '2027-01-14', usd: 0.02 }), row({ day: '2027-01-13', usd: 0.01 }), row({ pays: 'own_account', usd: null, amount: 40 }), row({ pays: 'own_account', meter: 'calls', usd: null, amount: 3 }), row({ pays: 'plan', usd: 9 }), row({ app: 'chat', usd: 9, amount: 500 }), row({ app: 'chat', meter: 'calls', usd: null, amount: 2 })] } }),
    ...over,
  });
  const read = async (over) => call('GET', '/api/usage', makeEnv(services(over)));

  test('adds up the last 30 days, with calls that the services already allow', async () => {
    const all = services();
    const { body } = await call('GET', '/api/usage', makeEnv(all));
    expect(body.ai).toEqual({ requests: 7, input: 11, output: 6, daily: [{ date: '2027-01-13', input: 10, output: 5 }, { date: '2027-01-14', input: 1, output: 1 }] });
    expect(body.search).toEqual({ calls: 7 });
    expect(body.computers).toMatchObject({ count: 1, unpriced: 0, unknown: 0, isCut: false });
    expect(body.computers.hours).toBeCloseTo(2);
    expect(body.computers.usd).toBeCloseTo(0.2);
    expect(JSON.stringify(body)).not.toContain('never shown');
    expect(Object.values(all).flatMap((s) => s.calls.map((c) => c.action)).sort()).toEqual(['key_list', 'pod_list', 'usage_read', 'usage_read']);
  });
  test('what Flisk paid, what ran on own keys and other products are never added together', async () => {
    const { cost, chat } = (await read()).body;
    expect(chat).toMatchObject({ tokens: 500, cost: { usd: 9 } });
    expect(cost).toMatchObject({ isPart: false, isNone: false, ownTokens: 40 });
    expect(cost.usd).toBeCloseTo(0.03);
    const costs = async (USAGE) => (await read({ USAGE })).body.cost;
    expect(await costs(fake({ 'GET /service/usage': { days: [row({ usd: null })] } }))).toMatchObject({ usd: 0, isPart: true, isNone: false, ownTokens: 0 });
    expect(await costs(fake({ 'GET /service/usage': { days: [] } }))).toMatchObject({ usd: 0, isNone: true, ownTokens: 0 });
    expect([await costs(undefined), await costs(fake({}))]).toEqual([null, null]);
    // The first day of the count is only named while it is inside the 30 days.
    const start = Date.parse(COUNTED_FROM);
    expect([aiCost([], start + 5 * DAY).since, aiCost([], start + 31 * DAY).since]).toEqual([COUNTED_FROM, null]);
  });
  test('only the hours inside the 30 days have a price, and an end that nobody saw has none', async () => {
    const pods = [
      pod({ status: 'running', started: iso(NOW - HOUR / 2) }),
      pod({ status: 'stopped', started: iso(NOW - 31 * DAY), stopped: iso(NOW - 30 * DAY + HOUR) }),
      pod({ status: 'stopped', started: iso(NOW - 40 * DAY), stopped: iso(NOW - 35 * DAY) }),
      pod({ status: 'stopped', pricePerHour: null, stopped: iso(NOW - 4 * HOUR) }),
      pod({ status: 'likely-stopped' }), pod({ status: 'gone', gone: iso(NOW - HOUR) }), pod({ status: 'likely-stopped', started: iso(NOW - 31 * DAY) }),
      pod({ status: 'stopped', stopped: null }), pod({ status: 'gone', started: iso(NOW - 41 * DAY), gone: iso(NOW - 40 * DAY) }),
      pod({ status: 'failed', id: null }), pod({ status: 'stopped', provider: 'demo', stopped: iso(NOW) }),
    ];
    const { computers } = (await read({ FLEET: fake({ 'GET /v1/pods': { pods } }) })).body;
    expect(computers).toMatchObject({ count: 3, unpriced: 1, unknown: 4 });
    expect(computers.hours).toBeCloseTo(2.5);
    expect(computers.usd).toBeCloseTo(0.15);
    expect((await read({ FLEET: fake({ 'GET /v1/pods': { pods: Array(100).fill(pod({ status: 'failed' })) } }) })).body.computers.isCut).toBe(true);
  });
  test('a service that does not answer leaves the others, and only silence from all is a failure', async () => {
    const down = fake({ });
    const some = await read({ INFERENCE: down });
    expect([some.status, some.body.ai, some.body.search]).toEqual([200, null, { calls: 7 }]);
    // A page in place of JSON, or an answer without its list.
    const odd = await read({ INFERENCE: fake({ 'GET /api/usage': () => new Response('<html>') }), SEARCH: fake({ 'GET /service/keys': { keys: [] } }) });
    expect([odd.status, odd.body.ai, odd.body.search, odd.body.computers.count]).toEqual([200, null, null, 1]);
    const none = await read({ INFERENCE: undefined, SEARCH: undefined, FLEET: undefined, USAGE: undefined });
    expect([none.status, typeof none.body.error]).toEqual([503, 'string']);
    expect((await call('POST', '/api/usage', makeEnv(services()), { body: {} })).status).toBe(405);
    expect((await call('GET', '/api/usage', makeEnv(services()), { anonymous: true })).status).toBe(401);
  });
  test('the estimate says that it is one, and what it leaves out', () => {
    expect([dollarsOf(0), dollarsOf(0.004), dollarsOf(1.236)]).toEqual(['About $0.00', 'Under $0.01', 'About $1.24']);
    expect([costOf({ usd: 0, unpriced: 0, unknown: 1 }), costOf({ usd: 0, unpriced: 2, unknown: 0 }), costOf({ usd: 0, unpriced: 0, unknown: 0 }), costOf({ usd: 1, unpriced: 1, unknown: 1 })]).toEqual(['Cost not known', 'Cost not known', 'About $0.00', 'About $1.00']);
    const cost = { usd: 0.5, isPart: false, isNone: false, ownTokens: 0, since: null };
    expect(aboutCost(cost)).toEqual(['What it cost Flisk at list prices: About $0.50']);
    expect(aboutCost({ ...cost, isPart: true, ownTokens: 1000, since: '2026-12-31' })).toHaveLength(4);
    expect(aboutCost({ ...cost, usd: 0, isPart: true })).toEqual(['What it cost Flisk at list prices: Cost not known']);
    expect(aboutCost({ ...cost, usd: 0, isNone: true, since: '2026-12-31' })).toEqual([]);
    // Chat with nothing counted still says from when, and what is not in it.
    expect(aboutChat({ tokens: 0, cost: { ...cost, usd: 0, isNone: true, since: '2026-12-30' } })).toHaveLength(2);
    expect(aboutChat({ tokens: 5, cost: { ...cost, since: null } })).toHaveLength(2);
    expect(aboutCost(null)).toEqual(['What it cost Flisk: no answer right now']);
    expect(leftOut({ unpriced: 0, unknown: 2, isCut: true })).toEqual(['Not in it, because Fleet did not see them stop: 2', 'Only your last 100 computers are counted']);
  });
});
