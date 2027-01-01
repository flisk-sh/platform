// The SDK against the descriptions in sdk/api/ (docs/adr/0025): every call of an API is in the SDK or left out with a reason, and the SDK
// sends only what the description names.
import { readFileSync } from 'node:fs';
import { expect, test } from 'bun:test';
import { createFlisk, type FliskOptions } from '../sdk/index.ts';
import { LEFT_OUT } from '../sdk/left-out.ts';
import { PRODUCTS, script, typesOf } from '../scripts/sdk.ts';
import { APIS } from '../src/apis.ts';

interface Schema { $ref?: string; properties?: Record<string, unknown>; required?: string[]; additionalProperties?: unknown }
interface Parameter { $ref?: string; in: string; name: string; required?: boolean }
interface Operation { operationId: string; security?: object[]; parameters?: Parameter[]; requestBody?: { content: Record<string, { schema: Schema }> }; responses: Record<string, unknown> }
interface Doc { security?: object[]; servers: { url: string }[]; paths: Record<string, Record<string, Operation> & { parameters?: Parameter[] }>; components: Record<string, Record<string, unknown>> }
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const docs = new Map(PRODUCTS.map((name) => [name, JSON.parse(read(`sdk/api/${name}.json`)) as Doc]));
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
const operations = [...docs].flatMap(([product, doc]) => Object.entries(doc.paths).flatMap(([path, item]) => Object.entries(item).filter(([m]) => METHODS.includes(m)).map(([method, op]) => ({ product, doc, path, method, op: op as Operation, common: item.parameters ?? [] }))));

const KEYS: FliskOptions = { inferenceKey: 'inference', fleetKey: 'fleet', searchKey: 'search', hostKey: 'host', analyticsKey: 'analytics', partnersKey: 'partners' };
const SITE = ['example.com', { signal: undefined }];
/** One way to call each function of the SDK, with every option that it adds itself. */
const USES: Record<string, unknown[]> = {
  'ai.chat': [{ messages: [{ role: 'user', content: 'Hello' }], max_tokens: 9 }], 'ai.ask': ['Hello'], 'ai.models': [], 'ai.choose': [{ state: 'a', questions: {} }], 'ai.transcribe': ['UklGRg=='], 'ai.draw': [{ prompt: 'a cat', login: 'ada' }], 'ai.catalog': [],
  'ai.accounts.list': [], 'ai.accounts.models': ['openai'], 'ai.accounts.chat': ['openai', { model: 'm', messages: [{ role: 'user', content: 'Hello' }] }],
  'pods.start': [], 'pods.run': ['a/b', 'ls', { timeout: 5 }], 'pods.stop': ['p'], 'pods.list': [{ status: 'running' }], 'pods.history': ['p'], 'pods.readFile': ['p', '/a b'], 'pods.writeFile': ['p', { path: '/a', content: 'x' }], 'pods.prices': [],
  'search.find': ['bun', { numResults: 3 }], 'search.read': ['https://a.com', { text: true }], 'search.answer': ['what is bun'], 'search.usage': [],
  'search.sites.list': [], 'search.sites.get': ['s'], 'search.sites.pages': ['s', { state: 'in' }], 'search.sites.sitemap': ['s'], 'search.sites.inspect': ['s', 'https://a.com/'],
  'hosts.catalog': [], 'hosts.sandboxes': [], 'hosts.list': [], 'hosts.get': ['h'], 'hosts.providers': [],
  'analytics.sites': [], 'analytics.stats': SITE, 'analytics.clicks': SITE, 'analytics.heatmap': SITE, 'analytics.endowment': SITE, 'analytics.stuck': [{ days: 7 }], 'analytics.find': ['poland'], 'analytics.visitors': [], 'analytics.logs': SITE, 'analytics.snippet': SITE,
  'check.all': [{ site: 'a.com', repo: 'o/r' }], 'check.citable': ['https://a.com', { fresh: true }], 'check.linkPreview': ['https://a.com', { fresh: false }], 'check.readme': ['o/r'], 'check.readmeText': ['# a', { type: 'cli' }], 'check.email': ['a.com'], 'check.actions': ['o/r'], 'check.versions': ['o/r'], 'check.supportDates': ['nodejs'], 'check.packages': [['react', 'vue'], { ecosystem: 'npm' }],
  'ranker.trending': [{ period: 'daily' }], 'ranker.find': ['bun'], 'ranker.products': [], 'ranker.stars': ['https://github.com/o/r'], 'ranker.trends': [], 'ranker.lines': [], 'ranker.websites': [{ limit: 5 }], 'ranker.alternatives': ['o-r'], 'ranker.trendingGames': [], 'ranker.trendingVideos': [], 'ranker.trendingWebsites': [],
  'drawings.svg': ['o/r'], 'drawings.words': ['o/r'], 'drawings.draw': [{ name: 'a', layers: [] }],
  'grow.plan': ['https://a.com', { about: 'x' }], 'grow.get': ['g'], 'grow.rewrite': [{ id: 'g', kind: 'email', index: 0 }],
  'translate.text': ['hello', { to: 'uk' }], 'translate.languages': [],
  'maps.route': ['14.50,46.05', '14.51,46.06', { profile: 'foot' }], 'maps.weather': [{ lat: 46, lon: 14, date: '2026-12-28' }], 'maps.dayOut': ['Ljubljana', { kids: '3,7' }], 'maps.reports': [],
  'library.find': ['bun'], 'library.summary': ['Bun'], 'library.article': ['Bun', { lang: 'en' }], 'videos.find': ['cats', { page: 2 }], 'tools.find': ['docker'], 'tools.get': ['t'],
  'demos.get': ['d'], 'demos.unfollowers': ['ada'],
  'jobs.list': [{ status: 'open' }], 'jobs.get': ['j'], 'jobs.kinds': [], 'jobs.agents': [], 'jobs.agent': ['a'], 'jobs.stats': [], 'jobs.events': [],
  'partners.categories': [], 'partners.sites.list': [], 'partners.sites.get': ['abcde12345'], 'partners.sites.add': [{ url: 'https://a.com/', category: 'tools' }], 'partners.sites.saveCard': ['abcde12345', { title: 'A', text: 'B' }], 'partners.sites.check': ['abcde12345', { page: 'https://a.com/' }],
  'lists.games': [], 'lists.gameKinds': [], 'lists.roadmap': [], 'lists.websites': [], post: ['https://bsky.app/profile/a/post/b'],
};
type Any = (...args: unknown[]) => Promise<unknown>;
const functions = (part: object, name = ''): [string, Any][] => Object.entries(part).flatMap(([k, v]) => (typeof v === 'function' ? [[`${name}${k}`, v as Any] as [string, Any]] : functions(v, `${name}${k}.`)));
const deref = <T extends { $ref?: string }>(doc: Doc, x: T): T => (x.$ref ? (doc.components[x.$ref.split('/')[2]!]![x.$ref.split('/')[3]!] as T) : x);

/** The operation that a request belongs to, and what is wrong with the request. */
function described(sent: { url: string; method: string; headers: Record<string, string>; body?: string }) {
  const url = new URL(sent.url);
  const fits = (path: string) => new RegExp(`^${path.replace(/[.]/g, '\\.').replace(/\{\w+\}/g, '[^/]+')}$`).test(url.pathname);
  const found = operations.filter((o) => new URL(o.doc.servers[0]!.url).host === url.host && o.method === sent.method.toLowerCase() && fits(o.path)).sort((a, b) => a.path.split('{').length - b.path.split('{').length)[0];
  if (!found) return { name: '', wrong: [`no such call: ${sent.method} ${sent.url}`] };
  const { doc, op, common } = found;
  const query = [...common, ...(op.parameters ?? [])].map((p) => deref(doc, p)).filter((p) => p.in === 'query');
  const wrong = [
    ...[...url.searchParams.keys()].filter((k) => !query.some((p) => p.name === k)).map((k) => `${k} is not described`),
    ...query.filter((p) => p.required && !url.searchParams.has(p.name)).map((p) => `${p.name} is missing`),
  ];
  const schema = op.requestBody && deref(doc, op.requestBody.content['application/json']!.schema);
  const body = sent.body ? (JSON.parse(sent.body) as object) : undefined;
  if (body && !schema) wrong.push('it takes no body');
  if (schema) wrong.push(...(schema.required ?? []).filter((k) => !(k in (body ?? {}))).map((k) => `body.${k} is missing`), ...Object.keys(body ?? {}).filter((k) => !schema.additionalProperties && !(k in (schema.properties ?? {}))).map((k) => `body.${k} is not described`));
  const needsKey = (op.security ?? doc.security ?? []).length > 0;
  if (needsKey !== Boolean(sent.headers.authorization)) wrong.push(needsKey ? 'it needs a key' : 'it sends a key that nobody asked for');
  if (needsKey && sent.headers.authorization !== `Bearer ${found.product}`) wrong.push('it sends the key of another product');
  return { name: `${found.product}.${op.operationId}`, wrong };
}

test('every call of the SDK is in a description, with the right options and key', async () => {
  const sent: Parameters<typeof described>[0][] = [];
  const flisk = createFlisk({ ...KEYS, fetch: async (url, init) => { sent.push({ url, ...init } as never); return new Response('{}'); } });
  const all = functions(flisk).filter(([name]) => name !== 'track');
  expect(all.map(([name]) => name).sort()).toEqual(Object.keys(USES).sort());
  const used = new Set<string>();
  for (const [name, fn] of all) {
    sent.length = 0;
    await fn(...USES[name]!);
    expect([name, sent.length]).toEqual([name, 1]);
    const { name: operation, wrong } = described(sent[0]!);
    expect([name, wrong]).toEqual([name, []]);
    used.add(operation);
  }
  const left = Object.entries(LEFT_OUT).flatMap(([product, calls]) => Object.keys(calls).map((call) => `${product}.${call}`));
  expect([...used, ...left].sort()).toEqual(operations.map((o) => `${o.product}.${o.op.operationId}`).sort());
});

test('every product with an OpenAPI description has its part', () => {
  expect(APIS.filter((a) => a.isOpenApi).map((a) => a.host).filter((host) => ![...docs.values()].some((d) => new URL(d.servers[0]!.url).host === host))).toEqual([]);
});

test('its page on npm names every part and call', () => {
  const page = read('sdk/README.md');
  for (const name of Object.keys(USES)) for (const word of name.split('.')) expect([name, page.includes(`\`${word}`) || page.includes(`.${word}\``)]).toEqual([name, true]);
});

test('the types carry no list of addresses, so no guard reads them as a server', () => {
  for (const name of PRODUCTS) expect([name, /interface paths|["'`]\/mcp["'`]/.test(read(`sdk/types/${name}.ts`))]).toEqual([name, false]);
});

test('the types and sdk.js are made from what is here: bun run sdk', async () => {
  for (const name of PRODUCTS) expect([name, read(`sdk/types/${name}.ts`) === (await typesOf(name))]).toEqual([name, true]);
  expect(read('public/sdk.js') === script()).toBe(true);
});

// Descriptions change often (Roadmap changed three times in 30 minutes on 2026-12-28), and an installed SDK is older than the live one.
test('an answer comes back as the service sent it, also with fields that the types do not know yet', async () => {
  const sent = { counted: [], published: [], added_after_this_version: { names: ['a'] } };
  const flisk = createFlisk({ fetch: async () => Response.json(sent) });
  expect(await flisk.lists.roadmap() as unknown).toEqual(sent);
  expect(await flisk.ranker.products() as unknown).toEqual(sent);
});

test('the address of a preview picture is not a call of the SDK', () => {
  expect(LEFT_OUT['link-preview']).toHaveProperty('previewPicture');
});
