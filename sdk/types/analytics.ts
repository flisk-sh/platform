// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Error: {
            error: string;
            /**
             * @example site_not_found
             * @example bad_range
             * @example sign_in
             */
            code: string;
            hint: string;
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
    listSites: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { sites: [{ domain, total, previous, change, days, last, add, visits, bounceRate }] } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    addSite: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { domain, created, install } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    installSnippet: {
        parameters: {
            query: {
                /** @description A domain from GET /api/sites */
                site: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { script tag and installer } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    siteStats: {
        parameters: {
            query: {
                /** @description A domain from GET /api/sites, like flisk.sh */
                site: string;
                /** @description today, 7d, 30d (default) or 12m */
                range?: "today" | "7d" | "30d" | "12m";
                /** @description A custom window start in epoch ms (with to; at most 400 days) */
                from?: number;
                /** @description A custom window end in epoch ms */
                to?: number;
                /** @description Bucket size for the series */
                by?: "hour" | "day" | "week";
                /** @description Comma-separated lists, like channels,pages,landings,insights */
                parts?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { current, previous, bounceChange, step, series, live, panels, entries, insights } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next). Your daily limit of reads is used up; it starts again at 00:00 UTC */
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
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    pageClicks: {
        parameters: {
            query: {
                /** @description A domain from GET /api/sites, like flisk.sh */
                site: string;
                /** @description A path, like / */
                page?: string;
                /** @description desktop or mobile */
                dev?: "desktop" | "mobile";
                /** @description 7 or 30 */
                days?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { page, clicks, dead, cells, targets, since } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next). Your daily limit of reads is used up; it starts again at 00:00 UTC */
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
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    clickHeatmap: {
        parameters: {
            query: {
                /** @description A domain from GET /api/sites, like flisk.sh */
                site: string;
                /** @description A path, like / */
                page?: string;
                /** @description desktop or mobile */
                dev?: "desktop" | "mobile";
                /** @description How many days back */
                days?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { clicks, sections, elements, scroll } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next). Your daily limit of reads is used up; it starts again at 00:00 UTC */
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
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    toolCallCount: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { made } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description The counter did not answer */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    endowment: {
        parameters: {
            query: {
                /** @description A domain from GET /api/sites, like flisk.sh */
                site: string;
                /** @description The event name, lowercase a-z 0-9 . _ - and at most 40 characters (default owned) */
                event?: string;
                /** @description How many days back, 1 to 30 (default 30) */
                days?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { site, event, since, days, visitors, endowed } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next). Your daily limit of reads is used up; it starts again at 00:00 UTC */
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
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    stuckVisitors: {
        parameters: {
            query?: {
                /** @description One domain; leave out for all your sites */
                site?: string;
                /** @description How many days back, 1 to 7 (default 7) */
                days?: number;
                /** @description issues: the problems of the last 30 days in place of the visitors, as { days, truncated, issues }. people counts one person on one day, recent the same for the last 7 days */
                view?: "issues";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { days, truncated, visitors: [{ site, visitor, first, last, minutes, place, system, source, pageviews, signals, pages, steps }] } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next). Your daily limit of reads is used up; it starts again at 00:00 UTC */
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
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    searchVisits: {
        parameters: {
            query: {
                /** @description One to five words, such as "AS47898" or "poland firefox" */
                q: string;
                /** @description One of your domains; empty for all of them */
                site?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { words, truncated, events: [{ site, t, kind, path, target, source, country, city, browser, os, network }] } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next). Your daily limit of reads is used up; it starts again at 00:00 UTC */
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
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    publicTrends: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { at, days, min, items: [{ site, kind, id, people }], totals: [{ site, kind, people }], plays: [{ site, id, people }], byHour: [{ site, id, at, people }], byDay: [{ site, id, at, people }] } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    publicIssues: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { at, days, lastStored, quietHours, issues: [{ id, site, code, what, path, people?, times?, last }] } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    activeVisitors: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { days, truncated, visitors } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next). Your daily limit of reads is used up; it starts again at 00:00 UTC */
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
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    stages: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { at, stages, axes, products, since, moves } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next). Your daily limit of reads is used up; it starts again at 00:00 UTC */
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
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    eventLog: {
        parameters: {
            query: {
                /** @description A domain from GET /api/sites, like flisk.sh */
                site: string;
                /** @description How many events, at most 100 */
                limit?: number;
                /** @description pageview, click or event; empty for all */
                kind?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description { site, events: [{ t, kind, path, target, source, country, city, browser, os, network, referrer }] } */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next). Your daily limit of reads is used up; it starts again at 00:00 UTC */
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
            /** @description An error: error (a sentence), code (stable, machine-readable) and hint (what to do next) */
            502: {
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
