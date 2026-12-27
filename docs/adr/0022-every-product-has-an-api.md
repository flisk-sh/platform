# 0022. Every product on the platform has an API

Status: Accepted (2026-12-27, by the owner, on a card: "Yes, all of it"). `/apis`, its test and `flisk.search` in the SDK are built; the rest is not yet. Builds on [0001](0001-one-console-for-developers.md), [0007](0007-the-missing-services.md) and [0017](0017-one-menu-the-screens-move-in-the-services-stay.md).

## In short

- A product that joins Platform brings an API, or one line that says why it has none. A test checks that, as it does for the wires in 0007.
- The API stays on the product's own address. All of them follow the same eight rules, so the second one you use feels like the first.
- Platform gets one page, **APIs**: every product's API, a sample with your own app filled in, and the place to make a key.
- Search is the first new one: [search ADR 0007](https://github.com/flisk-sh/search/blob/main/docs/adr/0007-search-is-an-api-with-its-own-cabinet.md).

## Context

The owner, 2026-12-27: Platform should also work as an "apificator". Everything that is added to it needs an API, and Search should have its own cabinet and API, like Inference and Host.

We asked all 48 addresses in our list of services on 2026-12-27:

| What we asked | Who answers |
| --- | --- |
| `/openapi.json`, a description a program can read | 3: Analytics, Fleet, Founder |
| The same, but a web page comes back with "200 OK" | 2: Games, Platform itself |
| `/mcp`, a list of tools without signing in | 15, such as Citable, Maps, Search, Pages |
| `/mcp`, after signing in | Analytics, Connectors, Fleet |

From their code and READMEs:

- Inference and Host have an API with keys and no `/openapi.json`.
- Ship has none for people. Only other Flisk services can call it, with a signed token.
- Errors differ. Inference sends `{"error": {"code", "message"}}`, Platform sends `{"error": "text"}`.

So many APIs exist. What is missing is one shape, one place to find them and one place to get a key.

## Decision

### 1. Eight rules for a Flisk API

They hold for new APIs, and for an old one when its next version is made. No working address changes.

1. **Address:** the product's own, under `/v1`. For example `https://search.flisk.si/v1/search`.
2. **Description:** `GET /openapi.json` is OpenAPI 3.1, sent as JSON. An address that does not exist answers 404, never a web page with 200.
3. **Key:** `Authorization: Bearer <key>`. The key starts with the product's name (`host_…` and `fleet_…` do already), is shown once and is stored only as a hash. It is never part of an address. A check that only reads public data may work without a key.
4. **Errors:** `{"error": {"code": "daily_limit", "message": "One sentence for a person."}}` with the right status. A `hint` next to them is optional: what the caller can do about it. A 429 also has `Retry-After`.
5. **Words and lists:** `camelCase` names, times in ISO 8601 UTC, lists as `{"items": [], "next": null}`. An API that follows a well-known one, such as OpenAI's or Exa's, keeps those names instead.
6. **Versions:** a change that breaks a caller gets a new path. The old one sends `Deprecation` and `Sunset` at least 90 days before it ends, as Fleet promises already.
7. **For agents:** `/llms.txt` links the API. An MCP server runs the same code under the same limits.
8. **A test** compares the routes with `/openapi.json`, so the description cannot fall behind.

### 2. What "every product" means

| Kind | What it offers | Examples |
| --- | --- | --- |
| Does work for you | API with a key | Search, Inference, Fleet, Host, Analytics, Translate |
| Checks something public | API without a key, with a limit per address | Citable, Link Preview, Pin Check, Ranker |
| Has a list or lessons | Reading only, as JSON | Jobs, Roadmap, Library, Videos |
| Runs on your own computer, or is a game | None, and one line says why | FliskOS, Games |
| Changes something public or costs money | Reading with a key. Doing goes on through [Connectors](https://connectors.flisk.si), where a person says yes | Ship |

The last row matters: an API key that can deploy is a key that can spend a person's money without asking. That is a separate decision.

### 3. What Platform does

- `src/services.ts` gets an `api` entry for each product: the address of its description, how you sign in, one sample. A product without one is in a list with a reason. A test fails when it is in neither.
- `/apis` shows them, with a search and samples in curl and JavaScript that use the chosen app.
- **AI and keys** becomes **Keys**: one place to make and remove the key of each product. Every product still makes, keeps and checks its own keys. Platform asks with the signed call of 0017 and never stores one.
- `sdk.js` gets one part per product, starting with `flisk.search`.

## Options

ICE is impact, confidence and ease, each from 1 to 10, multiplied. The scores are our judgement, and nobody has used any of this yet.

| Option | Impact | Confidence | Ease | ICE | Why |
| --- | --- | --- | --- | --- | --- |
| **A. One set of rules, each product keeps its API, Platform shows them and makes the keys** | 8 | 6 | 6 | **288** | One failure stays one failure (0001), and a leaked key opens one product |
| B. One address, `api.flisk.si`, that passes every call on | 8 | 4 | 3 | 96 | One name to remember. But every call depends on it, and it would see everybody's data |
| C. One key for all products, checked by each | 7 | 4 | 4 | 112 | Easier for a newcomer. A leak opens everything. It can still come later, as a key on which you tick the products |
| D. Write the descriptions by a program that reads each site | 5 | 3 | 5 | 75 | Quick, but it describes what it guesses |
| E. Leave it | 1 | 6 | 10 | 60 | People keep finding our APIs one by one |

## Order of work

Each step is its own pull request and useful alone.

- **P0:** Search's API. It is new, so it follows the rules from the first day and shows what is wrong with them.
- **P0:** the `api` entry, its test, and the page `/apis` with what exists today.
- **P1:** `/openapi.json` for Inference and Host. Games and Platform answer 404 there instead of a web page.
- **P1:** **Keys** for more than Inference. Each service that lets Platform make keys needs a line in connectors ADR 0132, as Search does in [0171](https://github.com/flisk-sh/connectors/blob/main/docs/adr/0171-search-joins-the-signed-calls.md).
  Built for Search: `/search` has the keys of its API and the person's sites.
- **P2:** the products that only have a list, and Ship's reading API.

## Consequences

Good: a developer who knows one Flisk API knows the others. A new product cannot join without one by accident.

Bad:

- Every product carries one more thing to keep working for others, for at least 90 days after we want to change it.
- All Workers share 100,000 requests a day on Cloudflare's free plan. An API that becomes popular can stop the others, so each needs a daily limit over all its keys.
- Several keys instead of one, until option C is worth it.
