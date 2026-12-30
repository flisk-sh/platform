// What the screens "AI and keys", "Visitors", "Computers", "MCP", "Search" and "Usage" ask the services for (docs/adr/0017, 0021, 0022 and 0028). `read` looks; `create` and
// `remove` act, so index.ts asks for a fresh sign-in first. Each passes on only what its screen shows.
import { analyticsDomain, parseRepo, parseSite, tagCounts } from './hosts.js';
import { ServiceError, serviceCaller } from './service-call.js';

/** @typedef {{ id: string, body: any, site: string | null }} Asked */
/** @typedef {{ read(asked: Asked): Promise<unknown>, create?(asked: Asked): Promise<unknown>, remove?(asked: Asked): Promise<unknown> }} Acts */

const words = (binding, name) => ({ binding, name, closed: `${name} is not connected to the platform yet. Open it to go on.`, refused: `${name} did not accept the platform. Open it to go on.` });
const INFERENCE = {
  ...words('INFERENCE', 'Flisk Inference'), origin: 'https://inference.flisk.si',
  routes: { usage_read: ['GET', '/api/usage'], key_list: ['GET', '/api/keys'], key_create: ['POST', '/api/keys'], key_revoke: ['DELETE', '/api/keys/{id}'] },
};
const ANALYTICS = { ...words('ANALYTICS', 'Flisk Analytics'), origin: 'https://analytics.flisk.si', routes: { site_stats: ['GET', '/api/stats'], list_sites: ['GET', '/api/sites'] } };
const FLEET = {
  ...words('FLEET', 'Fleet'), origin: 'https://fleet.flisk.si',
  routes: { pod_list: ['GET', '/v1/pods'], connections: ['GET', '/v1/connections'], pod_stop: ['DELETE', '/v1/pods/{id}'] },
};
// A yes to an agent and a disconnect stay on account.flisk.si (flisk-sh/connectors ADR 0170). The two changes are pull requests with
// content that Connectors writes itself (its ADR 0177).
const CONNECTORS = {
  ...words('CONNECTORS', 'Flisk Connectors'), origin: 'https://connectors.flisk.si',
  routes: { agent_list: ['GET', '/service/agents'], analytics_tag_add: ['POST', '/service/analytics-tag'], gel_add: ['POST', '/service/gel'] },
};
// Proving that a site is yours, and taking out a site or a page, stay on search.flisk.si (flisk-sh/connectors ADR 0171).
const SEARCH = {
  ...words('SEARCH', 'Flisk Search'), origin: 'https://search.flisk.si',
  routes: {
    key_list: ['GET', '/service/keys'], key_create: ['POST', '/service/keys'], key_revoke: ['DELETE', '/service/keys/{id}'],
    site_list: ['GET', '/service/sites'], site_add: ['POST', '/service/sites'], page_list: ['GET', '/service/sites/{id}/pages'], page_read_again: ['POST', '/service/sites/{id}/pages'],
  },
};
// What the tokens cost, which only Flisk Usage knows (docs/adr/0030).
const USAGE = { ...words('USAGE', 'Flisk Usage'), origin: 'https://usage.flisk.si', routes: { usage_read: ['GET', '/service/usage'] } };
const notFound = () => new ServiceError(404, 'Not found.');

const keyName = (body) => {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > 40) throw new ServiceError(400, 'Give the key a name of at most 40 characters.');
  return name;
};

/** @returns {Acts} */
export function keys(env, who, now) {
  const call = serviceCaller(INFERENCE, env, who, now);
  return {
    async read() {
      // The numbers are extra: without them the keys can still be managed.
      const [list, usage] = await Promise.all([call('key_list'), call('usage_read').catch(() => null)]);
      return {
        keys: list.map(({ id, name, prefix, last4, created, lastUsed }) => ({ id, name, prefix, last4, created, lastUsed })),
        usage: usage && { requests: usage.totals.requests, daily: usage.daily.map(({ date, requests }) => ({ date, requests })) },
        // The daily limit of the free model is shared by everybody, so what is left of it is left for this person too.
        ...(usage?.today?.limit ? { today: { used: usage.today.used, limit: usage.today.limit } } : {}),
      };
    },
    async create({ body }) {
      const made = await call('key_create', { body: { name: keyName(body) } });
      return { id: made.id, name: made.name, key: made.key };
    },
    async remove({ id }) {
      if (!/^[0-9a-f]{1,40}$/.test(id)) throw notFound();
      await call('key_revoke', { id });
      return { removed: true };
    },
  };
}

/** @returns {Acts} */
export function visitors(env, who, now) {
  const call = serviceCaller(ANALYTICS, env, who, now);
  return {
    async read({ site }) {
      const typed = site ? parseSite(site) : null;
      if (!typed) throw new ServiceError(400, 'That does not look like a public website address.');
      const domain = analyticsDomain(typed.site);
      const top = (rows) => (rows ?? []).slice(0, 5).map(({ k, v }) => ({ name: k, visitors: v }));
      const stats = async (of) => {
        const s = await call('site_stats', { query: { site: of, range: '7d', parts: 'pages,channels' } });
        return { domain: of, stats: { visitors: s.current.visitors, before: s.previous?.visitors ?? null, series: s.series.map(({ t, v }) => ({ day: String(t).slice(0, 10), visitors: v })), pages: top(s.panels?.pages), channels: top(s.panels?.channels) } };
      };
      try {
        return await stats(domain);
      } catch (e) {
        // Not added in Analytics yet, or added by someone else. Analytics does not say which.
        if (!(e instanceof ServiceError) || e.status !== 404) throw e;
      }
      // The person may have added the domain above this one, which counts its subdomains too.
      const { sites = [] } = await call('list_sites');
      const above = sites.find((s) => s.domain !== domain && tagCounts(s.domain, domain));
      return above ? stats(above.domain) : { domain, stats: null };
    },
  };
}

/** @returns {Acts} */
export function computers(env, who, now) {
  const call = serviceCaller(FLEET, env, who, now);
  return {
    async read() {
      const [{ pods = [] }, connected] = await Promise.all([call('pod_list'), call('connections').catch(() => null)]);
      // One that is stopped or gone is history, which Fleet keeps.
      return {
        computers: pods.filter((p) => p.status === 'running' || p.status === 'likely-stopped').map(({ id, provider, cpu, ram, pricePerHour, started, status }) => ({ id, provider, cpu, ram, pricePerHour: pricePerHour ?? null, started, isUnsure: status === 'likely-stopped' })),
        // null: Fleet did not say.
        hasProvider: connected ? Object.keys(connected.connections ?? {}).length > 0 : null,
      };
    },
    async remove({ id }) {
      if (!/^[\w.:~=+-]{1,200}$/.test(id) || /^\.+$/.test(id)) throw notFound();
      await call('pod_stop', { id });
      return { stopped: true };
    },
  };
}

// Connectors counts in seconds.
const iso = (seconds) => (seconds ? new Date(seconds * 1000).toISOString() : null);

/** @returns {Acts} */
export function agents(env, who, now) {
  const call = serviceCaller(CONNECTORS, env, who, now);
  return {
    async read() {
      const { agents: list = [], waiting = [] } = await call('agent_list');
      return {
        agents: list.map((a) => ({
          name: a.name, connectors: a.connectors, created: iso(a.created), lastUsed: iso(a.last_used), callsToday: a.calls_today,
          // No connector: the agent asked Connectors itself, for example what it may use.
          recent: a.recent.map(({ at, connector, action, code }) => ({ at: iso(at), connector, action, failed: code >= 400 })),
        })),
        waiting: waiting.map(({ connector, summary, expires }) => ({ connector, summary, expires: iso(expires) })),
      };
    },
  };
}

const SITE_ID = /^[A-Za-z0-9_-]{1,64}$/;

/** A pull request with the Analytics tag or with GEL in the person's repository (docs/adr/0029). @returns {Acts} */
export function pulls(env, who, now) {
  const call = serviceCaller(CONNECTORS, env, who, now);
  return {
    async read() { throw notFound(); },
    async create({ body }) {
      const repo = typeof body?.repo === 'string' ? parseRepo(body.repo) : null;
      if (!repo) throw new ServiceError(400, 'Write the repository as owner/name.');
      let made;
      if (body.add === 'gel') made = await call('gel_add', { body: { repo } });
      else {
        const typed = body.add === 'analytics' && typeof body.site === 'string' ? parseSite(body.site) : null;
        if (!typed) throw new ServiceError(400, 'That does not look like a public website address.');
        made = await call('analytics_tag_add', { body: { repo, domain: analyticsDomain(typed.site) } });
      }
      const url = typeof made.url === 'string' && made.url.startsWith('https://github.com/') ? made.url : null;
      return { url, isEarlier: Boolean(made.earlier), isThere: Boolean(made.already), isNotFound: made.found === false };
    },
  };
}

/** Keys of the Search API, and the person's sites in its index. @returns {Acts} */
export function search(env, who, now) {
  const call = serviceCaller(SEARCH, env, who, now);
  return {
    async read() {
      // Without the sites a key can still be revoked.
      const [{ keys: list, max, today }, mine] = await Promise.all([call('key_list'), call('site_list').catch(() => null)]);
      return {
        keys: list.map(({ id, name, last4, createdAt, lastUsed }) => ({ id, name, last4, created: createdAt, lastUsed })),
        max,
        today: { calls: today.calls, limit: today.limit },
        sites: mine && mine.sites.map(({ id, address, state, proof, pages }) => ({ id, address, isProven: state === 'proven', isApp: proof === 'ship', pages: pages ?? null })),
      };
    },
    async create({ body }) {
      const made = await call('key_create', { body: { name: keyName(body) } });
      return { id: made.id, name: made.name, key: made.key };
    },
    async remove({ id }) {
      if (!/^[A-Za-z0-9]{16}$/.test(id)) throw notFound();
      await call('key_revoke', { id });
      return { removed: true };
    },
  };
}

/** The pages of one site, named by `site`. Adding a site, or with its `id` having one page read again. @returns {Acts} */
export function sites(env, who, now) {
  const call = serviceCaller(SEARCH, env, who, now);
  return {
    async read({ site }) {
      if (!SITE_ID.test(site ?? '')) throw notFound();
      const { pages, next } = await call('page_list', { id: site ?? '' });
      return { pages: pages.map(({ url, title, state, why }) => ({ url, title, state, why })), hasMore: Boolean(next) };
    },
    async create({ body }) {
      const url = typeof body?.url === 'string' ? body.url.trim() : '';
      if (!url || url.length > (body.id === undefined ? 500 : 4000)) throw new ServiceError(400, 'That does not look like a public website address.');
      if (body.id === undefined) return { id: (await call('site_add', { body: { url } })).id };
      if (typeof body.id !== 'string' || !SITE_ID.test(body.id)) throw notFound();
      await call('page_read_again', { id: body.id, body: { url } });
      return { asked: true };
    },
  };
}

const DAY = 86_400_000;
export const USAGE_DAYS = 30;

/** What the computers of the last 30 days cost at list price. Fleet does not see every end: one without a known end is only counted in `unknown`. */
export function computerUse(pods, now) {
  const from = now - USAGE_DAYS * DAY;
  const sum = { count: 0, hours: 0, usd: 0, unpriced: 0, unknown: 0 };
  for (const p of pods) {
    if (p.status === 'failed' || p.provider === 'demo') continue;
    const started = Date.parse(p.started);
    const end = p.status === 'stopped' ? Date.parse(p.stopped) : p.status === 'running' ? now : NaN;
    // It may have run through all the 30 days, unless Fleet noticed before them that it was gone.
    if (Number.isNaN(end)) { if (!(Date.parse(p.gone) < from)) sum.unknown += 1; continue; }
    const hours = (Math.min(end, now) - Math.max(started, from)) / 3_600_000;
    if (!(hours > 0)) continue;
    sum.count += 1;
    sum.hours += hours;
    if (typeof p.pricePerHour === 'number') sum.usd += hours * p.pricePerHour;
    else sum.unpriced += 1;
  }
  return sum;
}

/** The day that Inference began to report to Flisk Usage, for itself and for Chat. */
export const COUNTED_FROM = '2026-12-30';

/** What the AI of one product cost Flisk at list price, and how much of it ran on the person's own keys, from the rows of Flisk Usage. */
export function aiCost(days, now, app = 'inference') {
  const rows = days.filter((d) => d.app === app);
  const flisk = rows.filter((d) => d.pays === 'flisk');
  return {
    usd: total(flisk, 'usd'), isPart: flisk.some((d) => typeof d.usd !== 'number'), isNone: !flisk.length,
    ownTokens: total(rows.filter((d) => d.pays === 'own_account' && d.meter.startsWith('tokens_')), 'amount'),
    // Named only while the count is younger than the 30 days of the screen.
    since: Date.parse(COUNTED_FROM) > now - USAGE_DAYS * DAY ? COUNTED_FROM : null,
  };
}

const total = (rows, of) => rows.reduce((n, r) => n + (r[of] ?? 0), 0);

/** What the person used in the last 30 days, from each service that counts it. One that does not answer is null, and the others still show. @returns {Acts} */
export function usage(env, who, now) {
  const ask = (service, action) => serviceCaller(service, env, who, now)(action);
  return {
    async read() {
      const asked = await Promise.allSettled([ask(INFERENCE, 'usage_read'), ask(SEARCH, 'key_list'), ask(FLEET, 'pod_list'), ask(USAGE, 'usage_read')]);
      const [first] = asked;
      if (first?.status === 'rejected' && asked.every((a) => a.status === 'rejected')) throw first.reason;
      // An answer without its list is no answer: counting it as 0 would say something that nobody knows.
      const [ai, found, fleet, counted] = asked.map((a, i) => (a.status === 'fulfilled' && Array.isArray(a.value?.[['daily', 'days', 'pods', 'days'][i] ?? '']) ? a.value : null));
      return {
        ai: ai && { requests: total(ai.daily, 'requests'), input: total(ai.daily, 'input'), output: total(ai.daily, 'output'), daily: ai.daily.map(({ date, input = 0, output = 0 }) => ({ date, input, output })) },
        search: found && { calls: total(found.days, 'calls') },
        // Fleet's list ends at 100 computers, so an older one can be missing.
        computers: fleet && { ...computerUse(fleet.pods, now), isCut: fleet.pods.length >= 100 },
        cost: counted && aiCost(counted.days, now),
        // Chat keeps no tokens of its own: Inference tells Flisk Usage about its answers.
        chat: counted && { tokens: total(counted.days.filter((d) => d.app === 'chat' && d.meter.startsWith('tokens_')), 'amount'), cost: aiCost(counted.days, now, 'chat') },
      };
    },
  };
}
