# 0030. The Usage screen says what your tokens cost

Status: Accepted (2026-12-30, by Kate, with flisk-sh/connectors "Flisk Usage and Flisk Wallet"). Changes point 2 of [0028](0028-one-screen-for-what-you-used.md).

## In short

- Under the tokens of Flisk Inference, the screen now says what they cost Flisk. Tokens on the person's own keys are named as not free.
- The costs come from Flisk Usage (usage.flisk.si), which knows the model of each call and its list price.

## Decision

- **Flisk Chat has a line from Flisk Usage alone**, because Chat keeps no tokens of its own. Its backup models and own keys are not in it, and the line says so.

1. **Usage is asked beside Inference, Search and Fleet, not instead of them.** Usage starts empty and only Inference reports to it, so reading it alone would hide 30 days that the other three already know. A product moves over when it has reported to Usage for 30 days.
2. **What Flisk pays and what the person pays are never added.** The same holds for the third kind, a plan, which no line shows yet. Tokens on own keys have no dollars, because Usage knows only Cloudflare's prices.
3. **The day the count began is named** while it is inside the 30 days. It is a date in the code (`COUNTED_FROM`), not the person's first use.
4. **A model without a known price is said, not counted as $0.**

## Consequences

- One look is four signed reads.
- The token count and the cost can cover different days until Usage is 30 days old.
