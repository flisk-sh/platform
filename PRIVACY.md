# Privacy

What platform.flisk.si keeps, and who it talks to. A person can check a site without signing in.

## When you check a site

The address you type goes to our server, which opens that page, and to other Flisk services: Citable, Link Preview and Email Domain Score for a website, and README Score, Actions Pin Check, Still Supported and Ranker for a repository. The result is kept for 5 minutes, so the next person who checks the same site gets it faster. We count checks for each network address for one minute, to stop abuse.

## When you sign in

You sign in at login.flisk.si with GitHub. We get your GitHub name and number. We do not get your email, password or a GitHub token.

We store your projects: a name, a website address, a repository name, its links, the date you added it, and when we last saw the Flisk Analytics tag in the website. They are stored under your GitHub number, and only you can read them.

When you open a project, we ask Ship whether its repository is online, in your name. When you press Deploy or Stop, or put our starter page online, we tell Ship to do it. When you open the log of a deploy, Ship's log passes through our server to your browser. Ship keeps its own record of your apps. We keep no copy.

The Chat screen shows Flisk Chat in a window. It gets the name, the website and the repository of the project you opened, so its answers can be about them, and nothing else from us. What you write there goes to Flisk Chat, under its own sign-in.

Three more services are asked in your name, when you open a project or their own screen: the project page shows one number of each. AI and keys asks Flisk Inference for the names of your keys and how much they are used. Visitors asks Flisk Analytics for the numbers of your website. Computers asks Fleet which computers it started for you. When you press a button there, that service makes or revokes a key, or stops a computer. A new key passes through our server once, to your browser. We keep and log none of this.

The MCP screen asks Flisk Connectors, in your name and only when you open it, which agents you connected: their names, what they may use, which actions they called and when, and a line about each change that waits for your yes. It does not get what the agents sent or what they got back. It passes through our server to your browser, and we keep and log none of it.

The same screen reads the list of MCP servers from mcps.flisk.si straight from your browser, so that site receives your IP address. Which servers you keep stays in your browser and is not sent to us.

The Search screen asks Flisk Search, in your name and only when you open it, for the names of your keys, your calls of today, and your sites with their pages. When you press a button there, Search makes or revokes a key, adds a site, or reads a page again. A new key passes through our server once, to your browser. We keep and log none of it.

The Usage screen asks four of our services in your name, and only when you open it, for the last 30 days: Flisk Inference for your requests and tokens of each day, Flisk Search for your calls of each day, Fleet for the computers it started for you, with their times and prices, and Flisk Usage for what your tokens cost on each day. It adds them up on our server and sends the sums to your browser. We keep and log none of it.

**Delete my data** in the account menu removes all of it at once. It does not delete apps on Ship, keys, sites in Search, visitor numbers, computers or connected agents: those are kept by their own services.

account.flisk.si can ask this site for a copy of your projects, or to delete them, when you ask for that there. For an hour after a deletion we remember its GitHub number, so that a mistake cannot delete many people at once.

## Your repositories

When you are signed in and a screen asks for a repository, your browser asks GitHub (api.github.com) for the public repositories of your account and of your public organizations, so that you can press one instead of typing it. GitHub receives your IP address and the account asked for. The list is kept in this tab for 5 minutes and is not sent to us.

## In your browser

| Name | What it holds |
| --- | --- |
| `__Host-flisk_platform` | A cookie that keeps you signed in for 30 days |
| `__Host-flisk_platform_state` | A cookie that protects the sign-in while it happens, for 10 minutes |
| `platform_mode` | Light, dark or the same as your computer |
| `flisk_lang` | A cookie with the language you chose, for every flisk.si site, for a year. We do not store it on our server |
| `platform_lang` | The language of the link that opened this tab, or the one you chose here before the cookie above |
| `platform_signed_out` | In this tab only: that you were signed out, so that a sign-in is counted once |
| `platform_starter` | In this tab only: when you pressed the button of the starter page, so that it goes on after the sign-in. It is used once, within 15 minutes |
| `platform_welcomed` | That you opened the demo project or skipped it, so the welcome does not come back |
| `platform_sidebar` | How wide the menu is, and if it is folded |

Flisk Analytics counts visits to these pages. It sets no cookies. It also counts six steps by their name and the page they happened on: something was checked, a person signed in, saved a project, pressed Deploy, was asked for a provider, and an app went online. We send it no repository, website or GitHub name with them. Practice is not counted. Your picture comes from github.com when you are signed in.

The typeface, Flisk Sans, loads from GitHub (raw.githubusercontent.com, with its stylesheet from flisk.si), so GitHub receives your IP address.

## When a page breaks

If a script of a page fails, your browser tells platform.flisk.si, which writes a row to traces.flisk.si: the type of the error, the script and line, the first part of the page's path, and the message only when it is one of the browser's own sentences about our code. It holds no name, sign-in or IP address, and it is deleted after 14 days.
