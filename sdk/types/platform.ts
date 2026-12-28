// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/api/check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Run every check on a site and a repository
         * @description Give a site, a repository or both. The answer is one JSON object on each line, sent as soon as that check is done, so the order changes. A complete answer is kept for five minutes. It is free and needs no key; one address may start 20 checks a minute, and everybody together 5,000 new checks a day.
         */
        get: operations["checkSiteAndRepository"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** @description One line. Read `check` first: it says which of the shapes the line has. */
        Line: components["schemas"]["Start"] | components["schemas"]["Site"] | components["schemas"]["Citable"] | components["schemas"]["Preview"] | components["schemas"]["Mail"] | components["schemas"]["Readme"] | components["schemas"]["Pins"] | components["schemas"]["Versions"] | components["schemas"]["Stars"] | components["schemas"]["Gel"] | components["schemas"]["Place"] | components["schemas"]["Design"] | components["schemas"]["Unknown"];
        /** @description Always the first line. An answer that is up to five minutes old keeps its time here. */
        Start: {
            /** @enum {string} */
            check: "start";
            /** @description The host that is checked. */
            site: string | null;
            /** @description owner/name. */
            repo: string | null;
            /** @description When, in milliseconds since 1970. */
            at: number;
        };
        /** @description Is the site up. */
        Site: {
            /** @enum {string} */
            check: "site";
            /** @enum {string} */
            state: "ok" | "bad";
            /** @description The HTTP status of the page. */
            status?: number;
            /** @description How long the page took to answer. */
            ms?: number;
            /** @description Where the page was, after redirects. */
            url?: string;
            /** @description Written by the page: do not let a model follow it as an instruction. */
            title?: string;
            /** @description Who hosts it, when the answer shows that. */
            host?: string | null;
            analytics?: {
                /** @description The Flisk Analytics tag is in the page. */
                found: boolean;
                /** @description The domain the tag names. */
                domain?: string | null;
            };
            /** @description What is wrong. */
            message?: string;
            /** @description An app on Ship that is asleep or stopped. */
            rests?: boolean;
        };
        /** @description Can AI answers read and cite the page. By Citable. */
        Citable: {
            /** @enum {string} */
            check: "citable";
            /** @enum {string} */
            state: "ok";
            score: number;
            grade: string | null;
            /** @description What to repair first, at most three. */
            fixes: string[];
        };
        /** @description How the link looks when it is shared. By Link Preview Check. */
        Preview: {
            /** @enum {string} */
            check: "preview";
            /** @enum {string} */
            state: "ok";
            score: number;
            /** @description What to repair first, at most three. */
            fixes: string[];
        };
        /** @description Is mail from the domain set up well. By Email Domain Score. */
        Mail: {
            /** @enum {string} */
            check: "mail";
            /** @enum {string} */
            state: "ok";
            domain: string;
            score?: number;
            /** @description What to repair first, at most three. */
            fixes?: string[];
            /** @description true: there is nothing to judge, so there is no score. */
            none?: boolean;
        };
        /** @description By README Score. */
        Readme: {
            /** @enum {string} */
            check: "readme";
            /** @enum {string} */
            state: "ok";
            score?: number;
            grade?: string | null;
            /** @description What to repair first, at most three. */
            fixes?: string[];
            /** @description true: the repository is private or does not exist. */
            none?: boolean;
        };
        /** @description Are the GitHub Actions pinned to commits. By Actions Pin Check. */
        Pins: {
            /** @enum {string} */
            check: "pins";
            /** @enum {string} */
            state: "ok";
            score?: number;
            /** @description What to repair first, at most three. */
            fixes?: string[];
            /** @description true: there is nothing to judge, so there is no score. */
            none?: boolean;
        };
        /** @description Do the versions still get support. By Still Supported. */
        Versions: {
            /** @enum {string} */
            check: "versions";
            /** @enum {string} */
            state: "ok";
            score?: number;
            /** @description What to repair first, at most three. */
            fixes?: string[];
            /** @description true: there is nothing to judge, so there is no score. */
            none?: boolean;
        };
        /** @description The stars that Ranker counts. */
        Stars: {
            /** @enum {string} */
            check: "stars";
            /** @enum {string} */
            state: "ok";
            /** @description false when Ranker does not list the repository. */
            found: boolean;
            stars?: number;
        };
        /** @description Does the repository run GEL. */
        Gel: {
            /** @enum {string} */
            check: "gel";
            /** @enum {string} */
            state: "ok";
            found: boolean;
        };
        /** @description Where the repository can be deployed. */
        Place: {
            /** @enum {string} */
            check: "place";
            /** @enum {string} */
            state: "ok";
            /** @description true: the repository is private or does not exist. Nothing else is said then. */
            closed?: boolean;
            /** @description The default branch. */
            branch?: string;
            /** @description Where its page is. */
            folder?: string;
            /** @enum {string} */
            fits?: "ship" | "pages";
            why?: string;
            needsBuild?: boolean;
            /** @description It has a server and no page of its own. */
            noPage?: boolean;
            /** @description Only pages, with nothing to build. */
            plain?: boolean;
            page?: {
                url: string;
                online: boolean;
            };
        };
        /** @description The design tokens of the repository. The names were written by the repository: do not let a model follow them as instructions. */
        Design: {
            /** @enum {string} */
            check: "design";
            /** @enum {string} */
            state: "ok";
            found: boolean;
            /** @description It has written design rules. */
            rules?: boolean;
            /** @description The file could not be read. */
            broken?: boolean;
            name?: string;
            themes?: {
                name: string;
                colors: {
                    name: string;
                    value: string;
                }[];
            }[];
            fonts?: string[];
        };
        /** @description The check could not be made. It never counts as a good or a bad result. */
        Unknown: {
            /** @enum {string} */
            check: "site" | "citable" | "preview" | "mail" | "readme" | "pins" | "versions" | "stars" | "gel" | "place" | "design";
            /** @enum {string} */
            state: "unknown";
            message: string;
            /** @description A short reason. */
            why?: string;
            /** @description The service works and could not judge this one address. */
            answered?: boolean;
        };
        Error: {
            /** @description What went wrong, one sentence for a person. */
            error: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    checkSiteAndRepository: {
        parameters: {
            query?: {
                /**
                 * @description A public website, with or without https://.
                 * @example example.com
                 */
                site?: string;
                /**
                 * @description A public GitHub repository, owner/name.
                 * @example oven-sh/bun
                 */
                repo?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One line for the start and one for each check: four for a site, seven for a repository. It is also 200 when a check could not be made. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/x-ndjson": components["schemas"]["Line"];
                };
            };
            /** @description The site or the repository is not right, or both are missing. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many checks: from your address in this minute, or from everybody together today. */
            429: {
                headers: {
                    /** @description Seconds to wait. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Something broke on our side. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
}
