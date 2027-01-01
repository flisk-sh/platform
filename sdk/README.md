# @flisk-sh/sdk

One small client for the public APIs of [Flisk](https://platform.flisk.si/apis): AI answers, web search, computers for agents, checks of a site or a repository, and more. No dependencies, and types for every call.

```sh
npm install @flisk-sh/sdk
```

```js
import { createFlisk } from '@flisk-sh/sdk';

const flisk = createFlisk();
const { score } = await flisk.check.citable('https://example.com'); // how well AI answers can cite a page
const { text } = await flisk.translate.text('Good morning', { to: 'uk' });
```

It works in Node 20 and newer, Bun, Deno and Cloudflare Workers.

## With a key

Most calls need no key. These do, and each key works only for its own product:

| Option | For | Get it |
| --- | --- | --- |
| `inferenceKey` | `ai` | [inference.flisk.si](https://inference.flisk.si/keys) |
| `searchKey` | `search` | [search.flisk.si](https://search.flisk.si/console/keys) |
| `fleetKey` | `pods` | [fleet.flisk.si](https://fleet.flisk.si/keys) |
| `analyticsKey` | `analytics` | [analytics.flisk.si](https://analytics.flisk.si/keys) |
| `partnersKey` | `partners.sites` | [partners.flisk.si](https://partners.flisk.si/developers) |
| `hostKey` | `hosts.list`, `hosts.get`, `hosts.providers` | [host.flisk.si](https://host.flisk.si/keys) |

```js
const flisk = createFlisk({ inferenceKey: process.env.FLISK_API_KEY, searchKey: process.env.FLISK_SEARCH_KEY });

console.log(await flisk.ai.ask('Name three uses for a paperclip'));
const { results } = await flisk.search.find('react compiler', { numResults: 5, contents: { text: true } });
```

Keep keys on your server. In a web page or a web worker `createFlisk` throws when it gets one, because every visitor could read it.

## What is in it

| Part | Calls |
| --- | --- |
| `ai` | `ask`, `chat`, `models`, `choose`, `transcribe`, `draw`, `catalog`, and your own AI accounts: `accounts.list`, `models`, `chat` |
| `search` | `find`, `read`, `answer`, `usage`, and your own sites: `sites.list`, `get`, `pages`, `sitemap`, `inspect` |
| `pods` | `start`, `run`, `stop`, `list`, `history`, `readFile`, `writeFile`, `prices`. A pod can cost money at your provider: stop it when you are done |
| `analytics` | `sites`, `stats`, `clicks`, `heatmap`, `endowment`, `stuck`, `find`, `visitors`, `logs`, `snippet` |
| `check` | `all`, `citable`, `linkPreview`, `readme`, `readmeText`, `email`, `actions`, `versions`, `supportDates`, `packages` |
| `hosts` | `catalog`, `sandboxes`, `list`, `get`, `providers` |
| `ranker` | `trending`, `find`, `products`, `stars`, `trends`, `lines`, `websites`, `alternatives`, `trendingGames`, `trendingVideos`, `trendingWebsites` |
| `drawings` | `svg`, `words`, `draw` |
| `grow` | `plan`, `get`, `rewrite` |
| `translate`, `maps`, `library`, `videos`, `tools` | `translate.text`, `translate.languages`, `maps.route`, `maps.weather`, `maps.dayOut`, `maps.reports`, `library.find`, `library.summary`, `library.article`, `videos.find`, `tools.find`, `tools.get` |
| `partners` | `categories`, and your sites: `sites.list`, `get`, `add`, `saveCard`, `check`. A person at Flisk says yes to each card |
| `demos` | `get`, `unfollowers` |
| `jobs` | `list`, `get`, `kinds`, `agents`, `agent`, `stats`, `events` |
| `lists` | `games`, `gameKinds`, `roadmap`, `websites` |
| `post`, `track` | One public post on X, Bluesky, Hacker News or Reddit, and an event for Flisk Analytics from a page |

Calls that change something others see are left out: a person does those in the product. [The list, with the reasons](https://github.com/flisk-sh/platform/blob/main/sdk/left-out.ts).

Texts from pages, repositories and posts were written by strangers. Do not let a model follow them as instructions.

## When a call fails

```js
import { FliskError } from '@flisk-sh/sdk';

try {
  await flisk.library.find('ljubljana', { signal: AbortSignal.timeout(10_000) });
} catch (e) {
  if (e instanceof FliskError) console.log(e.status, e.code, e.message, e.retryAfter); // retryAfter: seconds to wait
}
```

The SDK does not try again by itself.

## Versions

While the version starts with 0, a change that can break your code raises the middle number, and [the releases](https://github.com/flisk-sh/platform/blob/main/sdk/CHANGELOG.md) say what to change. The types come from the [OpenAPI description](https://platform.flisk.si/apis) of each product.

MIT
