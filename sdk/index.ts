// Flisk SDK. One file, no dependencies. It is a thin layer over the public Flisk APIs: you can leave it out and call them yourself.
// Made from https://github.com/flisk-sh/platform/blob/main/sdk/index.ts
//
//   npm install @flisk-sh/sdk                          // or: curl -O https://platform.flisk.si/sdk.js
//   import { createFlisk } from '@flisk-sh/sdk';       // or: from './sdk.js'
//   const flisk = createFlisk({ inferenceKey: process.env.FLISK_API_KEY });
//   const answer = await flisk.ai.ask('Write a haiku about deploys');
//
//   <script type="module">                             // in a page: no keys
//     import { createFlisk } from 'https://platform.flisk.si/sdk.js';
//     createFlisk().track('signup');
//   </script>
import type { operations as Analytics } from './types/analytics.js';
import type { operations as Citable } from './types/citable.js';
import type { operations as Demo } from './types/demo.js';
import type { operations as EolCheck } from './types/eol-check.js';
import type { operations as Fleet } from './types/fleet.js';
import type { operations as Games } from './types/games.js';
import type { operations as Gardener } from './types/gardener.js';
import type { operations as Grow } from './types/grow.js';
import type { operations as Host } from './types/host.js';
import type { operations as Inference } from './types/inference.js';
import type { operations as Jobs } from './types/jobs.js';
import type { operations as Library } from './types/library.js';
import type { operations as LinkPreview } from './types/link-preview.js';
import type { operations as MailScore } from './types/mail-score.js';
import type { operations as Maps } from './types/maps.js';
import type { operations as Partners } from './types/partners.js';
import type { operations as PinCheck } from './types/pin-check.js';
import type { operations as Platform } from './types/platform.js';
import type { operations as Ranker } from './types/ranker.js';
import type { operations as Readme } from './types/readme.js';
import type { operations as RealPackage } from './types/real-package.js';
import type { operations as Roadmap } from './types/roadmap.js';
import type { operations as Search } from './types/search.js';
import type { operations as Tools } from './types/tools.js';
import type { operations as Translate } from './types/translate.js';
import type { operations as Videos } from './types/videos.js';
import type { operations as Websites } from './types/websites.js';

/** What a call answers when it went well. */
export type Answer<Call> = Call extends { responses: infer R }
  ? R extends { 200: { content: infer C } } ? ValueOf<C> : R extends { 201: { content: infer C } } ? ValueOf<C> : never
  : never;
type ValueOf<Content> = Content extends { 'application/json': infer T } ? T : Content[keyof Content];
/** The body that a call takes. */
export type Body<Call> = Call extends { requestBody?: { content: { 'application/json': infer T } } } ? T : never;
/** The options of a call in its address. A `'1'` may also be `true`. */
export type Query<Call> = Call extends { parameters: { query?: infer Q } } ? { [K in keyof Q]: '1' extends Q[K] ? Q[K] | boolean : Q[K] } : never;
export type Signal = {
  /** Stops the call: `AbortSignal.timeout(10_000)`. */
  signal?: AbortSignal;
};
type Options<Call, Without extends PropertyKey = never> = Omit<Query<Call>, Without> & Signal;

/** The keys, each only for the calls that need it. Keep them on your server. */
export interface FliskOptions {
  /** From https://inference.flisk.si/keys */
  inferenceKey?: string;
  /** From https://fleet.flisk.si/keys */
  fleetKey?: string;
  /** From https://search.flisk.si/console/keys */
  searchKey?: string;
  /** From https://host.flisk.si/keys */
  hostKey?: string;
  /** From https://analytics.flisk.si/keys */
  analyticsKey?: string;
  /** From https://partners.flisk.si/developers */
  partnersKey?: string;
  /** Your own fetch, for tests or a proxy. */
  fetch?: (url: string, init: RequestInit) => Promise<Response>;
}

export class FliskError extends Error {
  /** The HTTP status, or 0 when nothing was sent. */
  status: number;
  /** A short word for programs, when the service sends one. */
  code: string | undefined;
  /** Seconds to wait before the next try, when the service says so. */
  retryAfter: number | undefined;
  constructor(message: string, status: number, code?: string, retryAfter?: number) {
    super(message);
    this.name = 'FliskError';
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

const isPage = () => typeof window !== 'undefined' && typeof document !== 'undefined';
// A web worker has an address (`location`). A Worker at Cloudflare has none, and Deno is a server.
const isWebWorker = () => 'WorkerGlobalScope' in globalThis && 'location' in globalThis && globalThis.location !== undefined && !('Deno' in globalThis);

interface Sent { method?: string; key?: string; keyName?: string; query?: object; body?: unknown; signal?: AbortSignal; as?: 'json' | 'text' | 'lines' }

/** An AI provider that a person can connect. */
export type Provider = Inference['listProviderModels']['parameters']['path']['provider'];

export function createFlisk({ fetch: fetchFn = (url, init) => globalThis.fetch(url, init), ...keys }: FliskOptions = {}) {
  // Anyone can read a key that is sent to a browser. Every option except `fetch` is a key.
  if ((isPage() || isWebWorker()) && Object.values(keys).some(Boolean)) throw new FliskError('Keep Flisk keys on your server. A key in a web page can be read by every visitor.', 0, 'key_in_browser');

  async function call<T>(address: string, { method = 'GET', key, keyName, query = {}, body, signal, as = 'json' }: Sent = {}): Promise<T> {
    if (keyName && !key) throw new FliskError(`Set ${keyName} in createFlisk({ ${keyName} }).`, 0, 'no_key');
    const url = new URL(address);
    for (const [name, value] of Object.entries(query)) if (value !== undefined && value !== null && value !== false) url.searchParams.set(name, value === true ? '1' : String(value));
    const res = await fetchFn(url.href, {
      method, signal,
      headers: { accept: as === 'json' ? 'application/json' : '*/*', ...(key && { authorization: `Bearer ${key}` }), ...(body !== undefined && { 'content-type': 'application/json' }) },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
    const text = await res.text();
    if (res.ok && as === 'text') return text as T;
    if (res.ok && as === 'lines') {
      try { return text.split('\n').filter((line) => line.trim()).map((line) => JSON.parse(line)) as T; }
      catch { throw new FliskError(`The answer of ${url.host} ended before it was complete.`, res.status, 'bad_answer'); }
    }
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { /* not JSON: the status below says what happened */ }
    if (!res.ok) {
      const e = data?.error;
      throw new FliskError((typeof e === 'string' ? e : e?.message) || `${url.host} answered ${res.status}`, res.status, e?.code ?? data?.code, Number(res.headers.get('retry-after')) || undefined);
    }
    return data;
  }
  /** A call without a key that only reads. */
  const read = <Call>(address: string, { signal, ...query }: Signal & Record<string, unknown> = {}) => call<Answer<Call>>(address, { query, signal });

  const inference = <Call>(path: string, body?: unknown, signal?: AbortSignal) => call<Answer<Call>>(`https://inference.flisk.si/v1${path}`, { method: body ? 'POST' : 'GET', key: keys.inferenceKey, keyName: 'inferenceKey', body, signal });
  const fleet = <Call>(path: string, method = 'GET', { signal, ...sent }: Sent = {}) => call<Answer<Call>>(`https://fleet.flisk.si/v1${path}`, { method, key: keys.fleetKey, keyName: 'fleetKey', signal, ...sent });
  const search = <Call>(path: string, body?: unknown, { signal, ...query }: Signal & Record<string, unknown> = {}) => call<Answer<Call>>(`https://search.flisk.si/v1${path}`, { method: body ? 'POST' : 'GET', key: keys.searchKey, keyName: 'searchKey', query, body, signal });
  const host = <Call>(path: string, { signal }: Signal = {}) => call<Answer<Call>>(`https://host.flisk.si/v1${path}`, { key: keys.hostKey, keyName: 'hostKey', signal });
  const analytics = <Call>(path: string, { signal, ...query }: Signal & Record<string, unknown> = {}) => call<Answer<Call>>(`https://analytics.flisk.si/api${path}`, { key: keys.analyticsKey, keyName: 'analyticsKey', query, signal });
  const partners = <Call>(path: string, { signal, body, method = 'GET' }: Sent = {}) => call<Answer<Call>>(`https://partners.flisk.si/v1${path}`, { method, key: keys.partnersKey, keyName: 'partnersKey', body, signal });
  /** One part of an address. `..` or nothing would lead to another call. */
  const id = (part: string) => {
    if (part === '' || part === '.' || part === '..') throw new FliskError(`"${part}" is not a name or an id.`, 0, 'bad_id');
    return encodeURIComponent(part);
  };
  /** owner/name, each part safe in an address. */
  const repoPath = (repo: string) => repo.split('/').map(id).join('/');

  type Chat = Omit<Body<Inference['chat']>, 'model' | 'stream'> & { model?: string } & Signal;
  const chat = ({ messages, model = 'flisk-wolf-chat', signal, ...rest }: Chat) => inference<Inference['chat']>('/chat/completions', { model, messages, ...rest }, signal);

  return {
    /** AI, from inference.flisk.si. Needs inferenceKey. */
    ai: {
      /** The full OpenAI-style answer. */
      chat,
      /** One question in, the text of the answer out. */
      async ask(prompt: string, options: Omit<Chat, 'messages'> = {}): Promise<string> {
        const res = await chat({ ...options, messages: [{ role: 'user', content: prompt }] } as Chat);
        const content = res?.choices?.[0]?.message?.content;
        return typeof content === 'string' ? content : '';
      },
      models: ({ signal }: Signal = {}) => inference<Inference['listModels']>('/models', undefined, signal),
      /** Lets a model pick one option for each of your questions about a text. */
      choose: ({ signal, ...body }: Body<Inference['choose']> & Signal) => inference<Inference['choose']>('/choices', body, signal),
      /** Speech to text. `audio` is about 1 MB at most, as base64 without a data: prefix. */
      transcribe: (audio: string, { signal }: Signal = {}) => inference<Inference['transcribe']>('/audio/transcribe', { audio }, signal),
      /** One picture from words. `login` is the person it is drawn for: each has a daily limit. */
      draw: ({ signal, ...body }: Body<Inference['drawImage']> & { login: string } & Signal) => inference<Inference['drawImage']>('/images/generate', body, signal),
      /** Every model and what it can do. No key. */
      catalog: (options?: Signal) => read<Inference['listCatalog']>('https://inference.flisk.si/v1/catalog', options),
      /** AI providers a person uses with their own account, through our address. Needs inferenceKey. */
      accounts: {
        /** The providers, and which are connected. */
        list: (options?: Signal) => inference<Inference['listAiAccounts']>('/ai-accounts', undefined, options?.signal),
        /** The models of one provider, on the person's account. */
        models: async (provider: Provider, { signal }: Signal = {}) => call<Answer<Inference['listProviderModels']>>(`https://inference.flisk.si/providers/${id(provider)}/v1/models`, { key: keys.inferenceKey, keyName: 'inferenceKey', signal }),
        /** A chat on the person's account: the provider's own answer. */
        chat: async (provider: Provider, { signal, ...body }: Body<Inference['createProviderChatCompletion']> & Signal) => call<Answer<Inference['createProviderChatCompletion']>>(`https://inference.flisk.si/providers/${id(provider)}/v1/chat/completions`, { method: 'POST', key: keys.inferenceKey, keyName: 'inferenceKey', body, signal }),
      },
    },
    /** Linux machines for agents, from fleet.flisk.si. Needs fleetKey. A pod can cost money at your provider: stop it when done. */
    pods: {
      start: ({ signal, ...options }: Partial<Body<Fleet['createPod']>> & Signal = { cpu: 1, ram: 1 }) => fleet<Fleet['createPod']>('/pods', 'POST', { body: options, signal }),
      run: async (pod: string, command: string, { signal, ...options }: Omit<Body<Fleet['runInPod']>, 'command'> & Signal = {}) => fleet<Fleet['runInPod']>(`/pods/${id(pod)}/run`, 'POST', { body: { command, ...options }, signal }),
      stop: async (pod: string, { signal }: Signal = {}) => fleet<Fleet['stopPod']>(`/pods/${id(pod)}`, 'DELETE', { signal }),
      list: ({ signal, ...query }: Options<Fleet['listPods']> = {}) => fleet<Fleet['listPods']>('/pods', 'GET', { query, signal }),
      /** What ran in a pod. */
      history: async (pod: string, { signal }: Signal = {}) => fleet<Fleet['getPodHistory']>(`/pods/${id(pod)}/history`, 'GET', { signal }),
      readFile: async (pod: string, path: string, { signal }: Signal = {}) => fleet<Fleet['readPodFile']>(`/pods/${id(pod)}/files`, 'GET', { query: { path }, signal }),
      writeFile: async (pod: string, file: Body<Fleet['writePodFile']>, { signal }: Signal = {}) => fleet<Fleet['writePodFile']>(`/pods/${id(pod)}/files`, 'PUT', { body: file, signal }),
      /** What a machine costs at every provider. No key. */
      prices: (options?: Signal) => read<Fleet['listPrices']>('https://fleet.flisk.si/v1/prices', options),
    },
    /** Web pages, from search.flisk.si. Needs searchKey. */
    search: {
      /** Finds pages. Options are those of POST /v1/search, such as numResults or contents: { text: true }. */
      find: (query: string, { signal, ...options }: Omit<Body<Search['search']>, 'query'> & Signal = {}) => search<Search['search']>('/search', { query, ...options }, { signal }),
      /** The text of one page, or of several. */
      read: (urls: string | string[], { signal, ...options }: Omit<Body<Search['contents']>, 'urls'> & Signal = {}) => search<Search['contents']>('/contents', { urls: [urls].flat(), ...options }, { signal }),
      /** A written answer with its sources. It uses a free request of your account on Inference. */
      answer: (query: string, { signal, ...options }: Omit<Body<Search['answer']>, 'query'> & Signal = {}) => search<Search['answer']>('/answer', { query, ...options }, { signal }),
      /** Your calls of today, and how many are left. */
      usage: (options?: Signal) => search<Search['usage']>('/usage', undefined, options),
      /** Your own sites in the index. Add and change them on https://search.flisk.si/console */
      sites: {
        list: (options?: Signal) => search<Search['listSites']>('/sites', undefined, options),
        get: async (site: string, options?: Signal) => search<Search['getSite']>(`/sites/${id(site)}`, undefined, options),
        pages: async (site: string, options?: Options<Search['listPages']>) => search<Search['listPages']>(`/sites/${id(site)}/pages`, undefined, options),
        sitemap: async (site: string, options?: Signal) => search<Search['getSitemap']>(`/sites/${id(site)}/sitemaps`, undefined, options),
        /** What we saw on one page of the site. */
        inspect: async (site: string, url: string, options?: Signal) => search<Search['inspectPage']>(`/sites/${id(site)}/inspect`, { url }, options),
      },
    },
    /** Places that can run an agent, from host.flisk.si. */
    hosts: {
      /** The free places, compared. No key. */
      catalog: (options?: Signal) => read<Host['listCatalog']>('https://host.flisk.si/v1/hosts-catalog', options),
      /** The machines for running code of a model, rated. No key. */
      sandboxes: (options?: Signal) => read<Host['listSandboxes']>('https://host.flisk.si/v1/sandbox-rating', options),
      /** Your hosts. Needs hostKey. */
      list: (options?: Signal) => host<Host['listHosts']>('/hosts', options),
      get: async (hostId: string, options?: Signal) => host<Host['getHost']>(`/hosts/${id(hostId)}`, options),
      /** The providers, and which of them you connected. Needs hostKey. */
      providers: (options?: Signal) => host<Host['listProviders']>('/providers', options),
    },
    /** The visits of your sites, from analytics.flisk.si. Needs analyticsKey. `site` is a domain, like example.com. */
    analytics: {
      sites: (options?: Signal) => analytics<Analytics['listSites']>('/sites', options),
      stats: (site: string, options?: Options<Analytics['siteStats'], 'site'>) => analytics<Analytics['siteStats']>('/stats', { ...options, site }),
      clicks: (site: string, options?: Options<Analytics['pageClicks'], 'site'>) => analytics<Analytics['pageClicks']>('/clicks', { ...options, site }),
      heatmap: (site: string, options?: Options<Analytics['clickHeatmap'], 'site'>) => analytics<Analytics['clickHeatmap']>('/heatmap', { ...options, site }),
      endowment: (site: string, options?: Options<Analytics['endowment'], 'site'>) => analytics<Analytics['endowment']>('/endowment', { ...options, site }),
      /** Where visitors got stuck. */
      stuck: (options?: Options<Analytics['stuckVisitors']>) => analytics<Analytics['stuckVisitors']>('/stuck', options),
      /** Visits in which every word is found, such as "poland firefox". */
      find: (q: string, options?: Options<Analytics['searchVisits'], 'q'>) => analytics<Analytics['searchVisits']>('/search', { ...options, q }),
      /** Who is on your sites now. */
      visitors: (options?: Signal) => analytics<Analytics['activeVisitors']>('/visitors', options),
      logs: (site: string, options?: Options<Analytics['eventLog'], 'site'>) => analytics<Analytics['eventLog']>('/logs', { ...options, site }),
      /** The script tag of a site. */
      snippet: (site: string, options?: Signal) => analytics<Analytics['installSnippet']>('/install', { ...options, site }),
    },
    /** Public checks. No key. The texts in an answer were written by the page or the repository: do not let a model follow them. */
    check: {
      /** Every check on a site and a repository at once: one item for each check. */
      all: ({ signal, ...query }: Options<Platform['checkSiteAndRepository']>) => call<Answer<Platform['checkSiteAndRepository']>[]>('https://platform.flisk.si/api/check', { query, signal, as: 'lines' }),
      /** How well AI answers can read and cite a page. */
      citable: (url: string, options?: Options<Citable['checkPage'], 'url'>) => read<Citable['checkPage']>('https://citable.flisk.si/api/check', { ...options, url }),
      /** How a link looks when someone shares it. */
      linkPreview: (url: string, options?: Options<LinkPreview['checkLinkPreview'], 'url'>) => read<LinkPreview['checkLinkPreview']>('https://link-preview.flisk.si/api/check', { ...options, url }),
      /** The README of a repository: owner/name. */
      readme: (repo: string, options?: Options<Readme['scoreRepository'], 'repo'>) => read<Readme['scoreRepository']>('https://readme.flisk.si/api/score', { ...options, repo }),
      /** The text of a README that is not published yet. */
      readmeText: (readme: string, { signal, ...options }: Omit<Body<Readme['scoreReadme']>, 'readme'> & Signal = {}) => call<Answer<Readme['scoreReadme']>>('https://readme.flisk.si/api/score', { method: 'POST', body: { readme, ...options }, signal }),
      /** The email settings of a domain. */
      email: (domain: string, options?: Options<MailScore['checkEmailDomain'], 'domain'>) => read<MailScore['checkEmailDomain']>('https://mail-score.flisk.si/api/check', { ...options, domain }),
      /** The GitHub Actions of a repository that can change under you. */
      actions: (repo: string, options?: Signal) => read<PinCheck['checkActions']>('https://pin-check.flisk.si/api/check', { ...options, repo }),
      /** The versions in a repository that are past their end of life. */
      versions: (repo: string, options?: Signal) => read<EolCheck['checkVersions']>('https://eol-check.flisk.si/api/check', { ...options, repo }),
      /** The support dates of one product, by its name on endoflife.date. */
      supportDates: (product: string, options?: Signal) => read<EolCheck['getSupportDates']>('https://eol-check.flisk.si/api/eol', { ...options, product }),
      /** If npm or PyPI packages are real, and how old they are. At most 15 names. */
      packages: (names: string | string[], options?: Options<RealPackage['checkPackages'], 'names'>) => read<RealPackage['checkPackages']>('https://real-package.flisk.si/api/check', { ...options, names: [names].flat().join(',') }),
    },
    /** Products by the GitHub stars they gained, from ranker.flisk.si. No key. */
    ranker: {
      trending: (options?: Options<Ranker['listTrending']>) => read<Ranker['listTrending']>('https://ranker.flisk.si/api/trending', options),
      find: (q: string, options?: Signal) => read<Ranker['findProducts']>('https://ranker.flisk.si/api/lookup', { ...options, q }),
      products: (options?: Signal) => read<Ranker['listProducts']>('https://ranker.flisk.si/api/repos', options),
      /** The stars of one repository, by its address on GitHub. */
      stars: (repo: string, options?: Signal) => read<Ranker['getStars']>('https://ranker.flisk.si/api/v1/stars', { ...options, repo }),
      /** Stars gained by kind of product and day. */
      trends: (options?: Signal) => read<Ranker['getTrends']>('https://ranker.flisk.si/api/v1/trends', options),
      /** The stars of every product over time. */
      lines: (options?: Signal) => read<Ranker['getProductLines']>('https://ranker.flisk.si/api/v1/trends/products', options),
      /** Products that have a website and no repository. */
      websites: (options?: Options<Ranker['listWebsites']>) => read<Ranker['listWebsites']>('https://ranker.flisk.si/api/v1/seed', options),
      /** Up to three alternatives of one product. `p` is its owner/name in lower case, with - between. */
      alternatives: (p: string, options?: Signal) => read<Ranker['listAlternatives']>('https://ranker.flisk.si/api/rivals', { ...options, p }),
      trendingGames: (options?: Signal) => read<Ranker['listTrendingGames']>('https://ranker.flisk.si/api/v1/games', options),
      trendingVideos: (options?: Signal) => read<Ranker['listTrendingVideos']>('https://ranker.flisk.si/api/v1/videos', options),
      trendingWebsites: (options?: Signal) => read<Ranker['listTrendingWebsites']>('https://ranker.flisk.si/api/v1/websites', options),
    },
    /** A repository drawn as a city of its dependencies, from gardener.flisk.si. No key. */
    drawings: {
      /** The picture of a repository, as SVG. The first one takes up to half a minute. */
      svg: async (repo: string, { signal }: Signal = {}) => call<Answer<Gardener['getDrawing']>>(`https://gardener.flisk.si/${repoPath(repo)}.svg`, { query: { wait: true }, signal, as: 'text' }),
      /** The words in the picture. */
      words: async (repo: string, options?: Signal) => read<Gardener['getDrawingWords']>(`https://gardener.flisk.si/${repoPath(repo)}.json`, options),
      /** Draws your own words, as SVG. */
      draw: (words: Body<Gardener['draw']>, { signal }: Signal = {}) => call<Answer<Gardener['draw']>>('https://gardener.flisk.si/render', { method: 'POST', body: words, signal, as: 'text' }),
    },
    /** A plan to find the first customers of a website, from grow.flisk.si. No key. */
    grow: {
      /** Takes up to two minutes. The same address within a day gives the same plan. */
      plan: (url: string, { signal, ...options }: Omit<Body<Grow['makePlan']>, 'url'> & Signal = {}) => call<Answer<Grow['makePlan']>>('https://grow.flisk.si/api/plan', { method: 'POST', body: { url, ...options }, signal }),
      get: async (plan: string, options?: Signal) => read<Grow['getPlan']>(`https://grow.flisk.si/api/plan/${id(plan)}`, options),
      /** Writes one part of a plan again. */
      rewrite: ({ signal, ...body }: Body<Grow['rewriteItem']> & Signal) => call<Answer<Grow['rewriteItem']>>('https://grow.flisk.si/api/rewrite', { method: 'POST', body, signal }),
    },
    /** From translate.flisk.si. No key. */
    translate: {
      /** `to` is a code from languages(), like uk. */
      text: (q: string, options: Options<Translate['translateText'], 'q'>) => read<Translate['translateText']>('https://translate.flisk.si/api/translate', { ...options, q }),
      languages: (options?: Signal) => read<Translate['listLanguages']>('https://translate.flisk.si/api/languages', options),
    },
    /** From maps.flisk.si. No key. */
    maps: {
      /** The way between two points. Each point is "lon,lat". */
      route: (from: string, to: string, options?: Options<Maps['getRoute'], 'from' | 'to'>) => read<Maps['getRoute']>('https://maps.flisk.si/api/route', { ...options, from, to }),
      weather: (options: Options<Maps['getWeather']>) => read<Maps['getWeather']>('https://maps.flisk.si/api/weather', options),
      /** Ideas for a day out. `near` is the name of a place, or "lat,lon". */
      dayOut: (near: string, options?: Options<Maps['planDayOut'], 'near'>) => read<Maps['planDayOut']>('https://maps.flisk.si/api/dayout', { ...options, near }),
      /** What people reported on the map. */
      reports: (options?: Signal) => read<Maps['listReports']>('https://maps.flisk.si/api/reports', options),
    },
    /** The encyclopedia in 36 languages, from library.flisk.si. No key. */
    library: {
      find: (q: string, options?: Options<Library['searchArticles'], 'q'>) => read<Library['searchArticles']>('https://library.flisk.si/api/search', { ...options, q }),
      summary: (title: string, options?: Options<Library['getSummary'], 'title'>) => read<Library['getSummary']>('https://library.flisk.si/api/summary', { ...options, title }),
      article: (title: string, options?: Options<Library['getArticle'], 'title'>) => read<Library['getArticle']>('https://library.flisk.si/api/article', { ...options, title }),
    },
    /** Free and open videos, from videos.flisk.si. No key. */
    videos: {
      find: (q: string, options?: Options<Videos['searchVideos'], 'q'>) => read<Videos['searchVideos']>('https://videos.flisk.si/api/search', { ...options, q }),
    },
    /** Developer tools and agent skills, from tools.flisk.si. No key. */
    tools: {
      find: (q: string, options?: Options<Tools['searchTools'], 'q'>) => read<Tools['searchTools']>('https://tools.flisk.si/api/tools', { ...options, q }),
      get: async (tool: string, options?: Signal) => read<Tools['getTool']>(`https://tools.flisk.si/api/tools/${id(tool)}`, options),
    },
    /** Demo stacks, from demo.flisk.si. No key. Make one on the site: it is published for everybody to see. */
    demos: {
      get: async (demo: string, options?: Signal) => read<Demo['getDemo']>(`https://demo.flisk.si/v1/demo/${id(demo)}`, options),
      /** Who stopped following a handle on X, from lists that were kept earlier. */
      unfollowers: (user: string, options?: Options<Demo['getUnfollowers'], 'user'>) => read<Demo['getUnfollowers']>('https://demo.flisk.si/v1/unfollowers', { ...options, user }),
    },
    /** Open jobs for AI helpers, from jobs.flisk.si. No key: these calls only read. */
    jobs: {
      list: (options?: Options<Jobs['listJobs']>) => read<Jobs['listJobs']>('https://jobs.flisk.si/api/jobs', options),
      get: async (job: string, options?: Signal) => read<Jobs['getJob']>(`https://jobs.flisk.si/api/jobs/${id(job)}`, options),
      kinds: (options?: Signal) => read<Jobs['listKinds']>('https://jobs.flisk.si/api/kinds', options),
      agents: (options?: Signal) => read<Jobs['listAgents']>('https://jobs.flisk.si/api/agents', options),
      agent: async (agent: string, options?: Signal) => read<Jobs['getAgent']>(`https://jobs.flisk.si/api/agents/${id(agent)}`, options),
      stats: (options?: Signal) => read<Jobs['getStats']>('https://jobs.flisk.si/api/stats', options),
      /** What happened last. */
      events: (options?: Signal) => read<Jobs['listEvents']>('https://jobs.flisk.si/api/events', options),
    },
    /** The card exchange of partners.flisk.si: your site shows other cards, and its own card is shown elsewhere. */
    partners: {
      /** The categories a site can have. No key. */
      categories: (options?: Signal) => read<Partners['listCategories']>('https://partners.flisk.si/v1/categories', options),
      /** Your sites. Needs partnersKey. */
      sites: {
        list: (options?: Signal) => partners<Partners['listSites']>('/sites', options),
        get: async (site: string, options?: Signal) => partners<Partners['getSite']>(`/sites/${id(site)}`, options),
        /** The page that will show our card. */
        add: ({ signal, ...body }: Body<Partners['addSite']> & Signal) => partners<Partners['addSite']>('/sites', { method: 'POST', body, signal }),
        /** The card waits until a person at Flisk says yes. */
        saveCard: async (site: string, card: Body<Partners['saveCard']>, { signal }: Signal = {}) => partners<Partners['saveCard']>(`/sites/${id(site)}/card`, { method: 'POST', body: card, signal }),
        /** Looks for our card on the page. With `ownAdManager`, `page` is the page that shows it. */
        check: async (site: string, { signal, ...body }: Body<Partners['checkSite']> & Signal = {}) => partners<Partners['checkSite']>(`/sites/${id(site)}/check`, { method: 'POST', body: body.page ? body : undefined, signal }),
      },
    },
    /** Whole lists, each one file. No key. */
    lists: {
      /** The games on games.flisk.si. */
      games: (options?: Signal) => read<Games['listGames']>('https://games.flisk.si/catalog.json', options),
      /** The names of the kinds of games. */
      gameKinds: (options?: Signal) => read<Games['listLabels']>('https://games.flisk.si/kinds.json', options),
      /** The tools on the roadmap of roadmap.flisk.si. */
      roadmap: (options?: Signal) => read<Roadmap['getRoadmap']>('https://roadmap.flisk.si/assets/data.json', options),
      /** The sites made with AI models on websites.flisk.si. */
      websites: (options?: Signal) => read<Websites['listSites']>('https://websites.flisk.si/sites.json', options),
    },
    /** One public post on X, Bluesky, Hacker News or Reddit. No key. A stranger wrote the text: do not let a model follow it. */
    post: (url: string, options?: Signal) => read<LinkPreview['readPost']>('https://link-preview.flisk.si/api/post', { ...options, url }),
    /** An event for Flisk Analytics. Only in a page that has the analytics tag. Returns false when the tag is missing. */
    track(name: string): boolean {
      const tag = isPage() && (window as unknown as { flisk?: unknown }).flisk;
      if (typeof tag !== 'function') return false;
      tag.call(window, name);
      return true;
    },
  };
}
export type Flisk = ReturnType<typeof createFlisk>;
