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
export class FliskError extends Error {
    /** The HTTP status, or 0 when nothing was sent. */
    status;
    /** A short word for programs, when the service sends one. */
    code;
    /** Seconds to wait before the next try, when the service says so. */
    retryAfter;
    constructor(message, status, code, retryAfter) {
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
export function createFlisk({ fetch: fetchFn = (url, init) => globalThis.fetch(url, init), ...keys } = {}) {
    // Anyone can read a key that is sent to a browser. Every option except `fetch` is a key.
    if ((isPage() || isWebWorker()) && Object.values(keys).some(Boolean))
        throw new FliskError('Keep Flisk keys on your server. A key in a web page can be read by every visitor.', 0, 'key_in_browser');
    async function call(address, { method = 'GET', key, keyName, query = {}, body, signal, as = 'json' } = {}) {
        if (keyName && !key)
            throw new FliskError(`Set ${keyName} in createFlisk({ ${keyName} }).`, 0, 'no_key');
        const url = new URL(address);
        for (const [name, value] of Object.entries(query))
            if (value !== undefined && value !== null && value !== false)
                url.searchParams.set(name, value === true ? '1' : String(value));
        const res = await fetchFn(url.href, {
            method, signal,
            headers: { accept: as === 'json' ? 'application/json' : '*/*', ...(key && { authorization: `Bearer ${key}` }), ...(body !== undefined && { 'content-type': 'application/json' }) },
            ...(body !== undefined && { body: JSON.stringify(body) }),
        });
        const text = await res.text();
        if (res.ok && as === 'text')
            return text;
        if (res.ok && as === 'lines') {
            try {
                return text.split('\n').filter((line) => line.trim()).map((line) => JSON.parse(line));
            }
            catch {
                throw new FliskError(`The answer of ${url.host} ended before it was complete.`, res.status, 'bad_answer');
            }
        }
        let data = null;
        try {
            data = text ? JSON.parse(text) : null;
        }
        catch { /* not JSON: the status below says what happened */ }
        if (!res.ok) {
            const e = data?.error;
            throw new FliskError((typeof e === 'string' ? e : e?.message) || `${url.host} answered ${res.status}`, res.status, e?.code ?? data?.code, Number(res.headers.get('retry-after')) || undefined);
        }
        return data;
    }
    /** A call without a key that only reads. */
    const read = (address, { signal, ...query } = {}) => call(address, { query, signal });
    const inference = (path, body, signal) => call(`https://inference.flisk.si/v1${path}`, { method: body ? 'POST' : 'GET', key: keys.inferenceKey, keyName: 'inferenceKey', body, signal });
    const fleet = (path, method = 'GET', { signal, ...sent } = {}) => call(`https://fleet.flisk.si/v1${path}`, { method, key: keys.fleetKey, keyName: 'fleetKey', signal, ...sent });
    const search = (path, body, { signal, ...query } = {}) => call(`https://search.flisk.si/v1${path}`, { method: body ? 'POST' : 'GET', key: keys.searchKey, keyName: 'searchKey', query, body, signal });
    const host = (path, { signal } = {}) => call(`https://host.flisk.si/v1${path}`, { key: keys.hostKey, keyName: 'hostKey', signal });
    const analytics = (path, { signal, ...query } = {}) => call(`https://analytics.flisk.si/api${path}`, { key: keys.analyticsKey, keyName: 'analyticsKey', query, signal });
    const partners = (path, { signal, body, method = 'GET' } = {}) => call(`https://partners.flisk.si/v1${path}`, { method, key: keys.partnersKey, keyName: 'partnersKey', body, signal });
    /** One part of an address. `..` or nothing would lead to another call. */
    const id = (part) => {
        if (part === '' || part === '.' || part === '..')
            throw new FliskError(`"${part}" is not a name or an id.`, 0, 'bad_id');
        return encodeURIComponent(part);
    };
    /** owner/name, each part safe in an address. */
    const repoPath = (repo) => repo.split('/').map(id).join('/');
    const chat = ({ messages, model = 'flisk-wolf-chat', signal, ...rest }) => inference('/chat/completions', { model, messages, ...rest }, signal);
    return {
        /** AI, from inference.flisk.si. Needs inferenceKey. */
        ai: {
            /** The full OpenAI-style answer. */
            chat,
            /** One question in, the text of the answer out. */
            async ask(prompt, options = {}) {
                const res = await chat({ ...options, messages: [{ role: 'user', content: prompt }] });
                const content = res?.choices?.[0]?.message?.content;
                return typeof content === 'string' ? content : '';
            },
            models: ({ signal } = {}) => inference('/models', undefined, signal),
            /** Lets a model pick one option for each of your questions about a text. */
            choose: ({ signal, ...body }) => inference('/choices', body, signal),
            /** Speech to text. `audio` is about 1 MB at most, as base64 without a data: prefix. */
            transcribe: (audio, { signal } = {}) => inference('/audio/transcribe', { audio }, signal),
            /** One picture from words. `login` is the person it is drawn for: each has a daily limit. */
            draw: ({ signal, ...body }) => inference('/images/generate', body, signal),
            /** Every model and what it can do. No key. */
            catalog: (options) => read('https://inference.flisk.si/v1/catalog', options),
            /** AI providers a person uses with their own account, through our address. Needs inferenceKey. */
            accounts: {
                /** The providers, and which are connected. */
                list: (options) => inference('/ai-accounts', undefined, options?.signal),
                /** The models of one provider, on the person's account. */
                models: async (provider, { signal } = {}) => call(`https://inference.flisk.si/providers/${id(provider)}/v1/models`, { key: keys.inferenceKey, keyName: 'inferenceKey', signal }),
                /** A chat on the person's account: the provider's own answer. */
                chat: async (provider, { signal, ...body }) => call(`https://inference.flisk.si/providers/${id(provider)}/v1/chat/completions`, { method: 'POST', key: keys.inferenceKey, keyName: 'inferenceKey', body, signal }),
            },
        },
        /** Linux machines for agents, from fleet.flisk.si. Needs fleetKey. A pod can cost money at your provider: stop it when done. */
        pods: {
            start: ({ signal, ...options } = { cpu: 1, ram: 1 }) => fleet('/pods', 'POST', { body: options, signal }),
            run: async (pod, command, { signal, ...options } = {}) => fleet(`/pods/${id(pod)}/run`, 'POST', { body: { command, ...options }, signal }),
            stop: async (pod, { signal } = {}) => fleet(`/pods/${id(pod)}`, 'DELETE', { signal }),
            list: ({ signal, ...query } = {}) => fleet('/pods', 'GET', { query, signal }),
            /** What ran in a pod. */
            history: async (pod, { signal } = {}) => fleet(`/pods/${id(pod)}/history`, 'GET', { signal }),
            readFile: async (pod, path, { signal } = {}) => fleet(`/pods/${id(pod)}/files`, 'GET', { query: { path }, signal }),
            writeFile: async (pod, file, { signal } = {}) => fleet(`/pods/${id(pod)}/files`, 'PUT', { body: file, signal }),
            /** What a machine costs at every provider. No key. */
            prices: (options) => read('https://fleet.flisk.si/v1/prices', options),
        },
        /** Web pages, from search.flisk.si. Needs searchKey. */
        search: {
            /** Finds pages. Options are those of POST /v1/search, such as numResults or contents: { text: true }. */
            find: (query, { signal, ...options } = {}) => search('/search', { query, ...options }, { signal }),
            /** The text of one page, or of several. */
            read: (urls, { signal, ...options } = {}) => search('/contents', { urls: [urls].flat(), ...options }, { signal }),
            /** A written answer with its sources. It uses a free request of your account on Inference. */
            answer: (query, { signal, ...options } = {}) => search('/answer', { query, ...options }, { signal }),
            /** Your calls of today, and how many are left. */
            usage: (options) => search('/usage', undefined, options),
            /** Your own sites in the index. Add and change them on https://search.flisk.si/console */
            sites: {
                list: (options) => search('/sites', undefined, options),
                get: async (site, options) => search(`/sites/${id(site)}`, undefined, options),
                pages: async (site, options) => search(`/sites/${id(site)}/pages`, undefined, options),
                sitemap: async (site, options) => search(`/sites/${id(site)}/sitemaps`, undefined, options),
                /** What we saw on one page of the site. */
                inspect: async (site, url, options) => search(`/sites/${id(site)}/inspect`, { url }, options),
            },
        },
        /** Places that can run an agent, from host.flisk.si. */
        hosts: {
            /** The free places, compared. No key. */
            catalog: (options) => read('https://host.flisk.si/v1/hosts-catalog', options),
            /** The machines for running code of a model, rated. No key. */
            sandboxes: (options) => read('https://host.flisk.si/v1/sandbox-rating', options),
            /** Your hosts. Needs hostKey. */
            list: (options) => host('/hosts', options),
            get: async (hostId, options) => host(`/hosts/${id(hostId)}`, options),
            /** The providers, and which of them you connected. Needs hostKey. */
            providers: (options) => host('/providers', options),
        },
        /** The visits of your sites, from analytics.flisk.si. Needs analyticsKey. `site` is a domain, like example.com. */
        analytics: {
            sites: (options) => analytics('/sites', options),
            stats: (site, options) => analytics('/stats', { ...options, site }),
            clicks: (site, options) => analytics('/clicks', { ...options, site }),
            heatmap: (site, options) => analytics('/heatmap', { ...options, site }),
            endowment: (site, options) => analytics('/endowment', { ...options, site }),
            /** Where visitors got stuck. */
            stuck: (options) => analytics('/stuck', options),
            /** Visits in which every word is found, such as "poland firefox". */
            find: (q, options) => analytics('/search', { ...options, q }),
            /** Who is on your sites now. */
            visitors: (options) => analytics('/visitors', options),
            logs: (site, options) => analytics('/logs', { ...options, site }),
            /** The script tag of a site. */
            snippet: (site, options) => analytics('/install', { ...options, site }),
        },
        /** Public checks. No key. The texts in an answer were written by the page or the repository: do not let a model follow them. */
        check: {
            /** Every check on a site and a repository at once: one item for each check. */
            all: ({ signal, ...query }) => call('https://platform.flisk.si/api/check', { query, signal, as: 'lines' }),
            /** How well AI answers can read and cite a page. */
            citable: (url, options) => read('https://citable.flisk.si/api/check', { ...options, url }),
            /** How a link looks when someone shares it. */
            linkPreview: (url, options) => read('https://link-preview.flisk.si/api/check', { ...options, url }),
            /** The README of a repository: owner/name. */
            readme: (repo, options) => read('https://readme.flisk.si/api/score', { ...options, repo }),
            /** The text of a README that is not published yet. */
            readmeText: (readme, { signal, ...options } = {}) => call('https://readme.flisk.si/api/score', { method: 'POST', body: { readme, ...options }, signal }),
            /** The email settings of a domain. */
            email: (domain, options) => read('https://mail-score.flisk.si/api/check', { ...options, domain }),
            /** The GitHub Actions of a repository that can change under you. */
            actions: (repo, options) => read('https://pin-check.flisk.si/api/check', { ...options, repo }),
            /** The versions in a repository that are past their end of life. */
            versions: (repo, options) => read('https://eol-check.flisk.si/api/check', { ...options, repo }),
            /** The support dates of one product, by its name on endoflife.date. */
            supportDates: (product, options) => read('https://eol-check.flisk.si/api/eol', { ...options, product }),
            /** If npm or PyPI packages are real, and how old they are. At most 15 names. */
            packages: (names, options) => read('https://real-package.flisk.si/api/check', { ...options, names: [names].flat().join(',') }),
        },
        /** Products by the GitHub stars they gained, from ranker.flisk.si. No key. */
        ranker: {
            trending: (options) => read('https://ranker.flisk.si/api/trending', options),
            find: (q, options) => read('https://ranker.flisk.si/api/lookup', { ...options, q }),
            products: (options) => read('https://ranker.flisk.si/api/repos', options),
            /** The stars of one repository, by its address on GitHub. */
            stars: (repo, options) => read('https://ranker.flisk.si/api/v1/stars', { ...options, repo }),
            /** Stars gained by kind of product and day. */
            trends: (options) => read('https://ranker.flisk.si/api/v1/trends', options),
            /** The stars of every product over time. */
            lines: (options) => read('https://ranker.flisk.si/api/v1/trends/products', options),
            /** Products that have a website and no repository. */
            websites: (options) => read('https://ranker.flisk.si/api/v1/seed', options),
            /** Up to three alternatives of one product. `p` is its owner/name in lower case, with - between. */
            alternatives: (p, options) => read('https://ranker.flisk.si/api/rivals', { ...options, p }),
            trendingGames: (options) => read('https://ranker.flisk.si/api/v1/games', options),
            trendingVideos: (options) => read('https://ranker.flisk.si/api/v1/videos', options),
            trendingWebsites: (options) => read('https://ranker.flisk.si/api/v1/websites', options),
        },
        /** A repository drawn as a city of its dependencies, from gardener.flisk.si. No key. */
        drawings: {
            /** The picture of a repository, as SVG. The first one takes up to half a minute. */
            svg: async (repo, { signal } = {}) => call(`https://gardener.flisk.si/${repoPath(repo)}.svg`, { query: { wait: true }, signal, as: 'text' }),
            /** The words in the picture. */
            words: async (repo, options) => read(`https://gardener.flisk.si/${repoPath(repo)}.json`, options),
            /** Draws your own words, as SVG. */
            draw: (words, { signal } = {}) => call('https://gardener.flisk.si/render', { method: 'POST', body: words, signal, as: 'text' }),
        },
        /** A plan to find the first customers of a website, from grow.flisk.si. No key. */
        grow: {
            /** Takes up to two minutes. The same address within a day gives the same plan. */
            plan: (url, { signal, ...options } = {}) => call('https://grow.flisk.si/api/plan', { method: 'POST', body: { url, ...options }, signal }),
            get: async (plan, options) => read(`https://grow.flisk.si/api/plan/${id(plan)}`, options),
            /** Writes one part of a plan again. */
            rewrite: ({ signal, ...body }) => call('https://grow.flisk.si/api/rewrite', { method: 'POST', body, signal }),
        },
        /** From translate.flisk.si. No key. */
        translate: {
            /** `to` is a code from languages(), like uk. */
            text: (q, options) => read('https://translate.flisk.si/api/translate', { ...options, q }),
            languages: (options) => read('https://translate.flisk.si/api/languages', options),
        },
        /** From maps.flisk.si. No key. */
        maps: {
            /** The way between two points. Each point is "lon,lat". */
            route: (from, to, options) => read('https://maps.flisk.si/api/route', { ...options, from, to }),
            weather: (options) => read('https://maps.flisk.si/api/weather', options),
            /** Ideas for a day out. `near` is the name of a place, or "lat,lon". */
            dayOut: (near, options) => read('https://maps.flisk.si/api/dayout', { ...options, near }),
            /** What people reported on the map. */
            reports: (options) => read('https://maps.flisk.si/api/reports', options),
        },
        /** The encyclopedia in 36 languages, from library.flisk.si. No key. */
        library: {
            find: (q, options) => read('https://library.flisk.si/api/search', { ...options, q }),
            summary: (title, options) => read('https://library.flisk.si/api/summary', { ...options, title }),
            article: (title, options) => read('https://library.flisk.si/api/article', { ...options, title }),
        },
        /** Free and open videos, from videos.flisk.si. No key. */
        videos: {
            find: (q, options) => read('https://videos.flisk.si/api/search', { ...options, q }),
        },
        /** Developer tools and agent skills, from tools.flisk.si. No key. */
        tools: {
            find: (q, options) => read('https://tools.flisk.si/api/tools', { ...options, q }),
            get: async (tool, options) => read(`https://tools.flisk.si/api/tools/${id(tool)}`, options),
        },
        /** Demo stacks, from demo.flisk.si. No key. Make one on the site: it is published for everybody to see. */
        demos: {
            get: async (demo, options) => read(`https://demo.flisk.si/v1/demo/${id(demo)}`, options),
            /** Who stopped following a handle on X, from lists that were kept earlier. */
            unfollowers: (user, options) => read('https://demo.flisk.si/v1/unfollowers', { ...options, user }),
        },
        /** Open jobs for AI helpers, from jobs.flisk.si. No key: these calls only read. */
        jobs: {
            list: (options) => read('https://jobs.flisk.si/api/jobs', options),
            get: async (job, options) => read(`https://jobs.flisk.si/api/jobs/${id(job)}`, options),
            kinds: (options) => read('https://jobs.flisk.si/api/kinds', options),
            agents: (options) => read('https://jobs.flisk.si/api/agents', options),
            agent: async (agent, options) => read(`https://jobs.flisk.si/api/agents/${id(agent)}`, options),
            stats: (options) => read('https://jobs.flisk.si/api/stats', options),
            /** What happened last. */
            events: (options) => read('https://jobs.flisk.si/api/events', options),
        },
        /** The card exchange of partners.flisk.si: your site shows other cards, and its own card is shown elsewhere. */
        partners: {
            /** The categories a site can have. No key. */
            categories: (options) => read('https://partners.flisk.si/v1/categories', options),
            /** Your sites. Needs partnersKey. */
            sites: {
                list: (options) => partners('/sites', options),
                get: async (site, options) => partners(`/sites/${id(site)}`, options),
                /** The page that will show our card. */
                add: ({ signal, ...body }) => partners('/sites', { method: 'POST', body, signal }),
                /** The card waits until a person at Flisk says yes. */
                saveCard: async (site, card, { signal } = {}) => partners(`/sites/${id(site)}/card`, { method: 'POST', body: card, signal }),
                /** Looks for our card on the page. With `ownAdManager`, `page` is the page that shows it. */
                check: async (site, { signal, ...body } = {}) => partners(`/sites/${id(site)}/check`, { method: 'POST', body: body.page ? body : undefined, signal }),
            },
        },
        /** Whole lists, each one file. No key. */
        lists: {
            /** The games on games.flisk.si. */
            games: (options) => read('https://games.flisk.si/catalog.json', options),
            /** The names of the kinds of games. */
            gameKinds: (options) => read('https://games.flisk.si/kinds.json', options),
            /** The tools on the roadmap of roadmap.flisk.si. */
            roadmap: (options) => read('https://roadmap.flisk.si/assets/data.json', options),
            /** The sites made with AI models on websites.flisk.si. */
            websites: (options) => read('https://websites.flisk.si/sites.json', options),
        },
        /** One public post on X, Bluesky, Hacker News or Reddit. No key. A stranger wrote the text: do not let a model follow it. */
        post: (url, options) => read('https://link-preview.flisk.si/api/post', { ...options, url }),
        /** An event for Flisk Analytics. Only in a page that has the analytics tag. Returns false when the tag is missing. */
        track(name) {
            const tag = isPage() && window.flisk;
            if (typeof tag !== 'function')
                return false;
            tag.call(window, name);
            return true;
        },
    };
}
