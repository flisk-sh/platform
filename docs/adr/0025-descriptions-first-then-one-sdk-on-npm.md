# 0025. API descriptions first, then one SDK on npm

Status: Accepted (2026-12-27, by the owner, on a card: "Yes, all of it"). Builds on [0022](0022-every-product-has-an-api.md). It replaces point 5 of [0005](0005-static-pages-and-one-file-sdk.md), "It is not on npm yet".

## In short

- 26 Flisk products have a public API, and every one of them works. Only 5 have a description that a program can read. The other 21 get one first.
- Then the SDK we already have, `sdk.js`, also becomes the npm package `@flisk-sh/sdk`, with types made from those descriptions. One package for all products.
- No address that works today changes, and `https://platform.flisk.si/sdk.js` stays.
- Python and more languages come later, when somebody asks for them.

## Context

The owner, 2026-12-27: what is the state of making everything "API-able" and "SDK-able"? The answer to "finish the APIs and add SDKs?" was "Yes, APIs first, then SDKs".

### What we found

We asked every product in `src/apis.ts` on 2026-12-27 and compared the answers with the eight rules of 0022.

| Question | Answer |
| --- | --- |
| Does the API work? | Yes for all 26. The samples of the 22 that need no key all answered 200 |
| Full OpenAPI 3.1 description | 5: Search, Inference, Fleet, Host, Analytics |
| No description | 21: Jobs, Platform, Citable, Link Preview, README Score, Email Domain Score, Pin Check, EOL Check, Real Package, Ranker, Gardener, Grow, Translate, Maps, Library, Videos, Tools, Games, Roadmap, Websites, Demo |
| `/llms.txt` that links the description | The same 5. Platform and ten others have the file without that link, and ten have no file |
| An unknown `/v1/` address answers 404 | Not on Platform, Gardener and Games (a page with 200) and Ranker (a redirect) |
| A 429 names `Retry-After` in the description | All 5 miss it on some calls: 37 answers together |
| Errors in the shape of rule 4 | Search and Inference. Most others send `{"error": "text"}` |

22 more services have no API, with a reason written in `src/apis.ts`. Four of them could get one: Ship (reading only), Cilytics, README Diagram and Voto.

### The SDK today

`public/sdk.js` is one hand-written file of 88 lines without dependencies. It covers Inference, Fleet, Search, Citable, Link Preview and README Score. It has no types, and misses Host, Analytics, Search's written answers and the newer checks. There is no Flisk SDK on npm or PyPI. The name `@flisk-sh/sdk` is free and in our own scope.

### The tools

- [openapi-typescript](https://www.npmjs.com/package/openapi-typescript) writes types only, so nothing is added to what a person downloads. Version 7.13.0 read all five of our descriptions, and TypeScript accepted the result.
- [Hey API](https://www.npmjs.com/package/@hey-api/openapi-ts) writes a whole client. Version 0.99.0 also read all five, and made 112 to 136 KB of source for each product.
- Stainless is [closed to new customers](https://scalar.com/library/best-sdk-generators-2026). Fern and Speakeasy have a free plan with limits, and cost money above it.
- npm can take a release straight from a GitHub workflow, [without a stored token](https://docs.npmjs.com/trusted-publishers).

## Decision

### 1. Descriptions first

Each of the 21 products gets `/openapi.json` by the rules of 0022: a name and an answer shape for every call, a link in `/llms.txt`, and a test that compares it with the routes. The same pull request checks that the API has a daily limit over all callers, and adds one where it is missing. An API whose answers are files, or that only reads what is already kept, gets no daily limit: counting would cost more than the answer. We describe what the API does today. An old error shape stays as it is until that API gets its next version.

### 2. One package, made from the descriptions

1. **Name:** `@flisk-sh/sdk`, for Node, Bun, Deno and Workers. In a browser it refuses every secret key, also one for a product that joins later, and also in a web worker, which today's check misses.
2. **Source:** in this repository. The code people call stays hand-written and small, in TypeScript, and uses types made from the descriptions by openapi-typescript. So a renamed field fails our type check and not somebody's program. The descriptions and the types are committed. A daily job fetches the live ones and turns red when something changed, with the one command that updates them. (Written first as "opens a pull request". That needs the key of an app that may write here, and a new key is a decision of its own.)
3. **One source, two ways to get it:** `sdk.js` and the package are built from the same code. The names that work today keep working.
4. **One part per product.** A test reads the committed descriptions, and fails when a call is neither in the SDK nor in a list of calls left out with a reason. Today's code can only read one JSON value, so it also learns to return text and lines of JSON, which Gardener and Platform send. The list is `sdk/left-out.ts`.
5. **Versions:** `0.x` at first. Until `1.0.0` a breaking change raises the middle number, and the notes say what to change. `1.0.0` comes after three months without one. For `sdk.js` the promise of 0005 stays: a breaking change goes into a new file, `sdk-2.js`, and `sdk.js` stays as it was, with fixes only.
6. **Publishing:** from a GitHub workflow after green checks, with npm's proof of where it was built. npm lets us set up publishing without a token in the settings of a package, so the first version goes out with the npm token our other packages use. After that this package refuses tokens.

### 3. What we leave out

- A package per product: more releases to keep than people who use them.
- Calls that change something public or cost money, beyond what `sdk.js` has now (pods in Fleet). 0022 keeps those in Connectors, where a person says yes.

## Options for the SDK

ICE is impact, confidence and ease, each from 1 to 10, multiplied. The scores are our judgement. We don't know how many people use `sdk.js`.

| Option | Impact | Confidence | Ease | ICE | Why |
| --- | --- | --- | --- | --- | --- |
| **A. One npm package: our small code, types from the descriptions** | 8 | 6 | 7 | **336** | One install, no dependencies, and types that follow the APIs |
| B. Keep only `sdk.js` and add to it by hand | 4 | 6 | 8 | 192 | Almost free. No types, no versions, and it falls behind |
| C. Generate a whole client with Hey API | 7 | 5 | 5 | 175 | Every call is covered at once. Much more code, and the names we have now would change |
| D. No SDK, only descriptions and samples | 3 | 5 | 10 | 150 | People can generate their own, and most will not |
| E. A package per product | 6 | 4 | 3 | 72 | Small downloads, many releases |
| F. Pay a service for many languages | 6 | 4 | 3 | 72 | Six or more languages that nobody has asked for |

## Order of work

Each step is its own set of pull requests and useful alone.

| Step | Impact | Confidence | Ease | ICE |
| --- | --- | --- | --- | --- |
| **P0.** Unknown addresses answer 404 on Platform, Gardener, Games and Ranker, and the 5 descriptions name `Retry-After` on every 429 | 6 | 6 | 9 | 324 |
| **P0.** Descriptions for the 8 checkers: Citable, Link Preview, README Score, Email Domain Score, Pin Check, EOL Check, Real Package, Ranker. Five of them share one layout of code | 7 | 6 | 7 | 294 |
| **P0.** Descriptions for the other 13 | 6 | 6 | 6 | 216 |
| **P1.** `@flisk-sh/sdk` 0.1.0 with every described product, and `sdk.js` from the same source | 8 | 6 | 6 | 288 |
| **P2.** APIs for Ship (reading), Cilytics, README Diagram and Voto, each with its own decision | 5 | 5 | 4 | 100 |
| **P2.** Python, under a free name such as `flisk-sdk`, because a stranger owns `flisk` on PyPI | 5 | 4 | 4 | 80 |

The SDK scores higher than the last descriptions and still comes after them: its types are made from them, and the owner chose that order.

## Consequences

Good: an editor suggests every Flisk call and its options. The same descriptions serve people who use another language.

Bad:

- 21 repositories get one more file and one more test to keep true.
- A version on npm cannot be taken back once people use it. A mistake needs a new version.
- `sdk.js` changes for everybody at once, as it does today. People who want to choose the moment use the package.
- An easier API is used more, and all Workers share 100,000 free requests a day. That is why the daily limits come before the package.
