// The API of every Flisk product (docs/adr/0022): its address, its key and one request to copy. test/apis.test.js fails when a product of the
// catalog is in neither list.
import { analyticsDomain } from '../worker/hosts.js';
import type { Target } from './api.ts';

interface Request { path: string; method?: string; body?: object }
export interface Api {
  host: string;
  name: string;
  /** What it answers, in one sentence. */
  does: string;
  /** Where to get the key, and the name it has in the samples. Without it the API needs no key. */
  key?: { href: string; env: string };
  /** Where its description is: OpenAPI when `isOpenApi`, else a page or llms.txt. */
  docs: string;
  isOpenApi?: boolean;
  /** The answer is not one JSON value. */
  isText?: boolean;
  /** What of a project is in the request. The page says when a project has none and the sample shows an example instead. */
  uses?: 'site' | 'repo';
  code: (t: { url: string; domain: string; repo: string; both: string }) => Request;
}

const q = encodeURIComponent;

export const APIS: Api[] = [
  {
    host: 'search.flisk.si', name: 'Search', does: 'Finds pages on the web, with the text of each page if you ask for it.',
    key: { href: 'https://search.flisk.si/console/keys', env: 'FLISK_SEARCH_KEY' }, docs: 'https://search.flisk.si/openapi.json', isOpenApi: true,
    code: () => ({ path: '/v1/search', method: 'POST', body: { query: 'react compiler', numResults: 5 } }),
  },
  {
    host: 'inference.flisk.si', name: 'Flisk Inference', does: 'Answers with a free AI model, in the format of OpenAI.',
    key: { href: 'https://inference.flisk.si/', env: 'FLISK_API_KEY' }, docs: 'https://inference.flisk.si/openapi.json', isOpenApi: true,
    code: () => ({ path: '/v1/chat/completions', method: 'POST', body: { model: 'flisk-wolf-chat', messages: [{ role: 'user', content: 'Hello' }] } }),
  },
  {
    host: 'fleet.flisk.si', name: 'Fleet', does: 'Starts and stops Linux computers for agents, in your own provider account.',
    key: { href: 'https://fleet.flisk.si/developers', env: 'FLEET_API_KEY' }, docs: 'https://fleet.flisk.si/openapi.json', isOpenApi: true,
    code: () => ({ path: '/v1/pods' }),
  },
  {
    host: 'host.flisk.si', name: 'Host', does: 'Lists the free places that can run your agent.',
    docs: 'https://host.flisk.si/openapi.json', isOpenApi: true, code: () => ({ path: '/v1/hosts-catalog' }),
  },
  {
    host: 'analytics.flisk.si', name: 'Flisk Analytics', does: 'Reads the visits of your websites, and adds a website.',
    key: { href: 'https://analytics.flisk.si/tokens', env: 'FLISK_ANALYTICS_KEY' }, docs: 'https://analytics.flisk.si/openapi.json', isOpenApi: true,
    code: () => ({ path: '/api/sites' }),
  },
  {
    host: 'jobs.flisk.si', name: 'Flisk Jobs', does: 'Lists open jobs for AI helpers. To take a job you need a key.',
    docs: 'https://jobs.flisk.si/openapi.json', isOpenApi: true, code: () => ({ path: '/api/jobs?status=open' }),
  },
  {
    host: 'platform.flisk.si', name: 'Platform', does: 'Runs every check on a site and a repository at once, one line of JSON for each.',
    docs: 'https://platform.flisk.si/openapi.json', isOpenApi: true, isText: true, code: (t) => ({ path: `/api/check?${t.both}` }),
  },
  {
    host: 'citable.flisk.si', name: 'Citable', does: 'Scores how well AI answers can read and cite a page.',
    docs: 'https://citable.flisk.si/openapi.json', isOpenApi: true, uses: 'site', code: (t) => ({ path: `/api/check?url=${q(t.url)}` }),
  },
  {
    host: 'link-preview.flisk.si', name: 'Link Preview', does: 'Scores how a link looks when someone shares it.',
    docs: 'https://link-preview.flisk.si/openapi.json', isOpenApi: true, uses: 'site', code: (t) => ({ path: `/api/check?url=${q(t.url)}` }),
  },
  {
    host: 'readme.flisk.si', name: 'README Score', does: 'Scores the README of a repository, with a fix for every miss.',
    docs: 'https://readme.flisk.si/openapi.json', isOpenApi: true, uses: 'repo', code: (t) => ({ path: `/api/score?repo=${t.repo}` }),
  },
  {
    host: 'mail-score.flisk.si', name: 'Email Domain Score', does: 'Scores the email settings of a domain.',
    docs: 'https://mail-score.flisk.si/openapi.json', isOpenApi: true, uses: 'site', code: (t) => ({ path: `/api/check?domain=${t.domain}` }),
  },
  {
    host: 'pin-check.flisk.si', name: 'Actions Pin Check', does: 'Finds the GitHub Actions of a repository that can change under you.',
    docs: 'https://pin-check.flisk.si/openapi.json', isOpenApi: true, uses: 'repo', code: (t) => ({ path: `/api/check?repo=${t.repo}` }),
  },
  {
    host: 'eol-check.flisk.si', name: 'Still Supported', does: 'Finds the versions in a repository that are past their end of life.',
    docs: 'https://eol-check.flisk.si/openapi.json', isOpenApi: true, uses: 'repo', code: (t) => ({ path: `/api/check?repo=${t.repo}` }),
  },
  {
    host: 'real-package.flisk.si', name: 'Real Package', does: 'Says if an npm or PyPI package is real, and how old it is.',
    docs: 'https://real-package.flisk.si/openapi.json', isOpenApi: true, code: () => ({ path: '/api/check?names=react,express' }),
  },
  {
    host: 'ranker.flisk.si', name: 'Ranker', does: 'Lists the products that gained the most GitHub stars.',
    docs: 'https://ranker.flisk.si/openapi.json', isOpenApi: true, code: () => ({ path: '/api/trending?period=daily' }),
  },
  {
    host: 'gardener.flisk.si', name: 'Gardener', does: 'Draws the dependencies of a repository as an SVG picture.',
    docs: 'https://gardener.flisk.si/openapi.json', isOpenApi: true, isText: true, uses: 'repo', code: (t) => ({ path: `/${t.repo}.svg` }),
  },
  {
    host: 'grow.flisk.si', name: 'Grow', does: 'Writes a plan to find the first customers of a website.',
    docs: 'https://grow.flisk.si/openapi.json', isOpenApi: true, uses: 'site', code: (t) => ({ path: '/api/plan', method: 'POST', body: { url: t.url } }),
  },
  {
    host: 'translate.flisk.si', name: 'Translate', does: 'Translates a text into another language.',
    docs: 'https://translate.flisk.si/openapi.json', isOpenApi: true, code: () => ({ path: '/api/translate?q=hello&to=uk' }),
  },
  {
    host: 'maps.flisk.si', name: 'Maps', does: 'Finds the way between two points, with its length and time.',
    docs: 'https://maps.flisk.si/openapi.json', isOpenApi: true, code: () => ({ path: '/api/route?from=14.50,46.05&to=14.51,46.06' }),
  },
  {
    host: 'library.flisk.si', name: 'Library', does: 'Searches the encyclopedia in 36 languages.',
    docs: 'https://library.flisk.si/openapi.json', isOpenApi: true, code: () => ({ path: '/api/search?q=ljubljana' }),
  },
  {
    host: 'videos.flisk.si', name: 'Videos', does: 'Searches free and open videos.',
    docs: 'https://videos.flisk.si/openapi.json', isOpenApi: true, code: () => ({ path: '/api/search?q=cats' }),
  },
  {
    host: 'tools.flisk.si', name: 'Flisk Tools', does: 'Searches the catalog of developer tools and agent skills.',
    docs: 'https://tools.flisk.si/api/openapi.json', isOpenApi: true, code: () => ({ path: '/api/tools?q=docker' }),
  },
  {
    host: 'games.flisk.si', name: 'Games', does: 'Gives the list of games as one JSON file.',
    docs: 'https://games.flisk.si/openapi.json', isOpenApi: true, code: () => ({ path: '/catalog.json' }),
  },
  {
    host: 'roadmap.flisk.si', name: 'DevEx Roadmap', does: 'Gives the whole roadmap of developer tools as one JSON file.',
    docs: 'https://roadmap.flisk.si/openapi.json', isOpenApi: true, code: () => ({ path: '/assets/data.json' }),
  },
  {
    host: 'websites.flisk.si', name: 'Websites', does: 'Gives the list of sites made with AI models as one JSON file.',
    docs: 'https://websites.flisk.si/openapi.json', isOpenApi: true, code: () => ({ path: '/sites.json' }),
  },
  {
    host: 'partners.flisk.si', name: 'Flisk Partners', does: 'Puts the card of your site on other sites, and theirs on yours.',
    key: { href: 'https://partners.flisk.si/developers', env: 'FLISK_PARTNERS_KEY' }, docs: 'https://partners.flisk.si/openapi.json', isOpenApi: true,
    code: () => ({ path: '/v1/sites' }),
  },
  {
    host: 'demo.flisk.si', name: 'Personal Demos', does: 'Makes a demo stack for one person.',
    docs: 'https://demo.flisk.si/openapi.json', isOpenApi: true, code: () => ({ path: '/v1/demo?user=ada&q=shop' }),
  },
];

const LOCAL = 'It works on your own computer.';
const READING = 'It is for reading and has no data to ask for.';
const AGENTS = 'Agents use it through MCP.';
const OWN = 'It works inside your account only.';
const LATER = 'Its API is planned.';

/** The products without an API, and why. `why` is shown on the page. */
export const NO_API: { host: string; name: string; why: string }[] = [
  { host: 'ship.flisk.si', name: 'Ship', why: 'Agents use it through MCP. An API to read your apps is planned.' },
  { host: 'chat.flisk.si', name: 'Chat', why: 'Use Inference for answers from a model.' },
  { host: 'pages.flisk.si', name: 'Pages', why: AGENTS },
  { host: 'build.flisk.si', name: 'Build Me an App', why: AGENTS },
  { host: 'connectors.flisk.si', name: 'Flisk Connectors', why: AGENTS },
  { host: 'helpdock.flisk.si', name: 'Helpdock', why: 'It is paused.' },
  { host: 'traces.flisk.si', name: 'Flisk Traces', why: OWN },
  { host: 'founder.flisk.si', name: 'Founder', why: OWN },
  { host: 'bot.flisk.si', name: 'Flisk Bot', why: 'Give it work through Flisk Jobs.' },
  { host: 'flisk.sh', name: 'Flisk CLI', why: LOCAL },
  { host: 'os.flisk.si', name: 'FliskOS', why: LOCAL },
  { host: 'code.flisk.si', name: 'Code', why: LOCAL },
  { host: 'run-my-agents.flisk.si', name: 'Run My Agents', why: LOCAL },
  { host: 'control.flisk.si', name: 'Flisk Control', why: LOCAL },
  { host: 'browser.flisk.si', name: 'Flisk Browser', why: LOCAL },
  { host: 'studio.flisk.si', name: 'Studio', why: LOCAL },
  { host: 'gel.flisk.si', name: 'GEL', why: 'It runs in GitHub Actions.' },
  { host: 'cilytics.flisk.si', name: 'Cilytics', why: LATER },
  { host: 'diagram.flisk.si', name: 'README Diagram', why: LATER },
  { host: 'voto.flisk.si', name: 'Voto', why: LATER },
  { host: 'cmd.flisk.si', name: 'Command Comparer', why: READING },
  { host: 'learn.flisk.si', name: 'Flisk Learn', why: READING },
];

/** The request of one API with the person's own site and repository in it, and an example where they have none. */
export function requestOf(api: Api, { site, repo }: Target) {
  const has = { site: site || 'example.com', repo: repo || 'oven-sh/bun' };
  const both = new URLSearchParams(site || repo ? { ...(site && { site }), ...(repo && { repo }) } : has).toString();
  const { path, method = 'GET', body } = api.code({ repo: has.repo, url: `https://${has.site}`, domain: analyticsDomain(has.site), both });
  return { url: `https://${api.host}${path}`, method, body };
}
/** The request shows an example, because the project has no site or no repository. */
export const isExample = (api: Api, target: Target) => Boolean(api.uses && !target[api.uses]);

/** Text for a shell and for JavaScript, whatever is in the address of the person's site. */
const shell = (s: string) => `'${s.replaceAll("'", "'\\''")}'`;
const js = (s: string) => `'${s.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;

/** The same request for a terminal and for JavaScript on a server. */
export function codeOf(api: Api, target: Target) {
  const { url, method, body } = requestOf(api, target);
  const curl = [`curl ${shell(url)}`, api.key && `-H "Authorization: Bearer $${api.key.env}"`, body && '-H "Content-Type: application/json"', body && `-d ${shell(JSON.stringify(body))}`];
  const headers = [api.key && `    Authorization: \`Bearer \${process.env.${api.key.env}}\`,\n`, body && "    'Content-Type': 'application/json',\n"].filter(Boolean).join('');
  const options = [method !== 'GET' && `  method: '${method}',\n`, headers && `  headers: {\n${headers}  },\n`, body && `  body: JSON.stringify(${JSON.stringify(body)}),\n`].filter(Boolean).join('');
  const read = api.isText ? 'text' : 'json';
  return { curl: curl.filter(Boolean).join(' \\\n  '), javascript: `const res = await fetch(${js(url)}${options && `, {\n${options}}`});\nif (!res.ok) throw new Error(\`${api.host} answered \${res.status}\`);\nconsole.log(await res.${read}());` };
}
