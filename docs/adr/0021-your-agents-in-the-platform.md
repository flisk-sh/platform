# 0021. Your agents in the platform

Status: Accepted (2026-12-27). The owner approved the read-only access on 27 December.

## Context

A person connects Claude, Cursor or another agent to [Flisk Connectors](https://connectors.flisk.si) and ticks what it may use. Which agents
these are, what they did and which change waits for a yes was only on `account.flisk.si`. The owner asked for a cabinet for MCP that is also in Platform.

The list of MCP servers got its own cabinet at [mcps.flisk.si/cabinet/](https://mcps.flisk.si/cabinet/). It is kept in the browser, on
another address, so Platform cannot read it.

## Options

ICE is impact, confidence and ease, each from 1 to 10, multiplied. Nobody has used any of them yet, so no confidence is above 6.

| Option | Impact | Confidence | Ease | ICE | Why |
| --- | --- | --- | --- | --- | --- |
| **A. A screen that reads, with links to where you act** | 7 | 6 | 7 | **294** | The daily question is "what did it do, and what waits?" |
| B. The same, and you approve and disconnect here too | 8 | 5 | 5 | 200 | A second place that can say yes for you. Whoever takes over Platform could approve a deploy for anybody |
| C. A window with account.flisk.si in it | 5 | 4 | 6 | 120 | Two menus on one page. Already rejected in 0017 |

## Decision

- **Option A**, at `/agents`. Not at `/mcp`: on Flisk sites that address is where an agent connects, and this is a page for people.
 - On top is what waits for a yes, then the agents with their last calls, then the way to more servers.
- It asks Connectors for one thing, `GET /service/agents`, with the signed call of [0017](0017-one-menu-the-screens-move-in-the-services-stay.md).
  Connectors allows Platform this one action and nothing else (flisk-sh/connectors ADR 0170).
- "Answer" and "Manage" open `account.flisk.si`.
- It is about the person and not about one app, so it has no app in its address. In practice it is refused, because it shows real data.
- It has no line in the menu yet: the menu is shared with the other portals and is changed there. The search finds the screen.

## Consequences

- Whoever takes over Platform can read what a person's agents did: which connector, which action, when, and the summary of a waiting change.
  Not the arguments and not the answers, because Connectors does not send them.
- A change waits 10 minutes, and the page reads once when it opens. A person who leaves it open sees an old list until they load it again.
