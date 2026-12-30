# 0028. One screen for what you used

Status: Accepted (2026-12-30, by Kate). The first step of [flisk-sh/connectors ADR 0177](https://github.com/flisk-sh/connectors/blob/main/docs/adr/0177-usage-and-wallet.md). Builds on [0017](0017-one-menu-the-screens-move-in-the-services-stay.md).

## In short

- A new screen, **Usage**: AI tokens, Search calls and computers of the last 30 days.
- It asks Inference, Search and Fleet for numbers that they already keep, with calls that they already allow. Nothing new is stored, and no other service changes.
- When Flisk Usage is live, the screen reads that too ([0030](0030-what-your-tokens-cost.md)).

## Decision

1. **Free and paid are not added together.** What Flisk gives is counted in tokens and calls. What runs on the person's own accounts is shown in dollars, as an estimate.
2. **No dollars for AI yet.** Inference does not keep which model was used, so a price would be a guess.
3. **A computer without a known end has no price.** Fleet does not always see a computer stop. Those are counted apart, and the screen says so.
4. **One service that does not answer does not empty the screen.** Its line says "No answer right now".
5. **What is missing is named.** Chat, Code and Host are not in it yet.
6. **The $100 is not shown** until Flisk Wallet exists. A number that nobody can spend would mislead.
7. **Not in practice.** The numbers are real, so practice refuses them, as for Computers.

## Why there is no public API yet

Every number here has one already, at the service that keeps it. The API for all of them together, with OpenAPI and MCP, comes with Flisk Usage, so that programs do not have to move from one address to another.

## Consequences

- One look is three signed reads.
- Fleet gives at most 100 computers. With more, the screen says that only the last 100 are counted.
