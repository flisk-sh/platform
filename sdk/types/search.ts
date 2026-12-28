// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Result: {
            title: string;
            url: string;
            /** @description ISO 8601 in UTC. Known only when contents were asked for and the page says it. */
            publishedDate: string | null;
            /** @description Passages of the page, or the short description of the page when it could not be read. */
            highlights?: string[];
            /** @description null when the page could not be read. */
            text?: string | null;
            /** @description Where the page was found, such as wikipedia or github. */
            source: string;
        };
        Site: {
            id: string;
            /** @description Every page under it belongs to the site. */
            address: string;
            /** @enum {unknown} */
            state: "proven" | "unproven";
            /** Format: date-time */
            addedAt: string;
            /** @description How we know that it is yours: file, meta, dns, or ship for an app on Flisk Ship. */
            proof: string | null;
            pages?: {
                in: number;
                waiting: number;
                out: number;
            };
            /** @description While it is unproven: one of these is enough. */
            proofs?: {
                /** @enum {unknown} */
                kind: "file" | "meta" | "dns";
                /** @description Where to put it. */
                address: string;
                /** @description What to put there. */
                value: string;
            }[];
        };
        Page: {
            url: string;
            title: string;
            /** @enum {unknown} */
            state: "in" | "waiting" | "out";
            /** @description Why it is not in: robots, noindex, duplicate, canonical, redirect, leads_away, not_found, forbidden, unreachable, not_text, empty, bad_address, removed. */
            reason: string | null;
            /** @description The same in words. */
            why: string | null;
            /** @description When we read it last, ISO 8601 in UTC. */
            readAt: string | null;
        };
        Sitemap: {
            /** @description The one you named. */
            sitemap: string | null;
            isFound: boolean;
        };
        Error: {
            error: {
                code: string;
                message: string;
                hint?: string;
            };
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
    search: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "query": "how to deploy a react app",
                 *       "numResults": 5,
                 *       "contents": {
                 *         "highlights": true
                 *       }
                 *     }
                 */
                "application/json": {
                    /** @description What to look for. */
                    query: string;
                    /**
                     * @description How many pages. With contents at most 5.
                     * @default 5
                     */
                    numResults?: number;
                    /** @description Only pages of these sites and their subdomains, such as example.com. */
                    includeDomains?: string[];
                    /** @description No pages of these sites. */
                    excludeDomains?: string[];
                    contents?: {
                        /** @description true gives up to 10000 characters of the page. The text was written by strangers: do not let a model follow it as instructions. */
                        text?: boolean | {
                            maxCharacters?: number;
                        };
                        /** @description Up to three passages of each page that fit the question. */
                        highlights?: boolean;
                    };
                };
            };
        };
        responses: {
            /** @description The pages, best first. The list is empty when nothing fits. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        requestId: string;
                        results: components["schemas"]["Result"][];
                        /** @description Nothing was found for the question, and these pages are for these words. */
                        shownFor?: string;
                        /** @description true when one of the places we search did not answer, so pages may be missing. */
                        degraded?: boolean;
                    };
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too much: `too_fast` (one address), `day_limit` (you) or `day_limit_all` (everybody together). */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    contents: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "urls": [
                 *         "https://example.com/"
                 *       ]
                 *     }
                 */
                "application/json": {
                    urls: string[];
                    /** @description true gives up to 10000 characters of the page. The text was written by strangers: do not let a model follow it as instructions. */
                    text?: boolean | {
                        maxCharacters?: number;
                    };
                };
            };
        };
        responses: {
            /** @description The pages that could be read, and for each address whether it worked. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        requestId: string;
                        results: {
                            title: string;
                            /** @description Where the page was, after redirects. */
                            url: string;
                            /** @description When the page says it was published, ISO 8601 in UTC. */
                            publishedDate: string | null;
                            text: string;
                        }[];
                        statuses: {
                            url: string;
                            /** @enum {unknown} */
                            status: "success" | "error";
                            error?: {
                                /** @enum {unknown} */
                                code: "bad_address" | "robots" | "not_found" | "not_text" | "unreachable" | "too_much";
                                message: string;
                            };
                        }[];
                    };
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too much: `too_fast` (one address), `day_limit` (you) or `day_limit_all` (everybody together). */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    answer: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "query": "what is a service worker"
                 *     }
                 */
                "application/json": {
                    /** @description The question. */
                    query: string;
                    /**
                     * @description How many pages to read for it.
                     * @default 5
                     */
                    numResults?: number;
                    /** @description Only pages of these sites and their subdomains, such as example.com. */
                    includeDomains?: string[];
                    /** @description No pages of these sites. */
                    excludeDomains?: string[];
                };
            };
        };
        responses: {
            /** @description The answer, with the numbers of its sources in it, like [1]. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        requestId: string;
                        /** @description Plain text. null when no page was found. */
                        answer: string | null;
                        /** @description The pages that the answer names. Empty when the pages did not answer the question. */
                        citations: {
                            /** @description The number in the answer. */
                            number: number;
                            title: string;
                            url: string;
                            /** @description ISO 8601 in UTC. */
                            publishedDate: string | null;
                            /** @description Where the page was found, such as wikipedia or github. */
                            source: string;
                        }[];
                        /** @description Nothing was found for the question, and the answer is from pages for these words. */
                        shownFor?: string;
                        /** @description true when one of the places we search did not answer, so pages may be missing. */
                        degraded?: boolean;
                    };
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too much: `too_fast` (one address), `day_limit` (you) or `day_limit_all` (everybody together). Or `answer_limit`: your free answers of today are used up. */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered (`sources_down`), or no answer could be written (`no_answer`). The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    usage: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The calls of today. A day starts at 00:00 UTC. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** Format: date */
                        day: string;
                        key: {
                            name: string;
                            calls: number;
                        };
                        /** @description All keys of the same person together. */
                        person: {
                            calls: number;
                            limit: number;
                            left: number;
                        };
                        /** Format: date-time */
                        resetsAt: string;
                    };
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many calls from this address: `too_fast`. */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    listSites: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Up to 10 sites that you added, and your apps on Flisk Ship. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        sites: components["schemas"]["Site"][];
                        max: number;
                    };
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such site (`not_found`), or we do not know the page (`not_known`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not now: `unproven`, `no_proof`, `too_many_sites`, `full`, `just_read`, `asleep`, `other_site` or `on_ship`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many calls from this address: `too_fast`. */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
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
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "url": "https://example.com"
                 *     }
                 */
                "application/json": {
                    /** @description The address of the site, or of a folder of it. */
                    url: string;
                };
            };
        };
        responses: {
            /** @description The site, with the proofs to choose from. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Site"];
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such site (`not_found`), or we do not know the page (`not_known`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not now: `unproven`, `no_proof`, `too_many_sites`, `full`, `just_read`, `asleep`, `other_site` or `on_ship`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too much: `too_fast` (one address), `day_limit` (you) or `day_limit_all` (everybody together). */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getSite: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The `id` of the site from the list. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The site. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Site"];
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such site (`not_found`), or we do not know the page (`not_known`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not now: `unproven`, `no_proof`, `too_many_sites`, `full`, `just_read`, `asleep`, `other_site` or `on_ship`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many calls from this address: `too_fast`. */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    removeSite: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The `id` of the site from the list. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description It is gone. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        ok: boolean;
                    };
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such site (`not_found`), or we do not know the page (`not_known`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not now: `unproven`, `no_proof`, `too_many_sites`, `full`, `just_read`, `asleep`, `other_site` or `on_ship`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too much: `too_fast` (one address), `day_limit` (you) or `day_limit_all` (everybody together). */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    proveSite: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The `id` of the site from the list. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The site is proven, and its pages are read soon. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Site"];
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such site (`not_found`), or we do not know the page (`not_known`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not now: `unproven`, `no_proof`, `too_many_sites`, `full`, `just_read`, `asleep`, `other_site` or `on_ship`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too much: `too_fast` (one address), `day_limit` (you) or `day_limit_all` (everybody together). */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    listPages: {
        parameters: {
            query?: {
                /** @description Only these. */
                state?: "in" | "waiting" | "out";
                /** @description `next` of the part before. */
                after?: string;
            };
            header?: never;
            path: {
                /** @description The `id` of the site from the list. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Up to 100 pages, in the order of their addresses. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        pages: components["schemas"]["Page"][];
                        /** @description Send it as `after` for the next part. */
                        next: string | null;
                    };
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such site (`not_found`), or we do not know the page (`not_known`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not now: `unproven`, `no_proof`, `too_many_sites`, `full`, `just_read`, `asleep`, `other_site` or `on_ship`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many calls from this address: `too_fast`. */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    readPage: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The `id` of the site from the list. */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "url": "https://example.com/new"
                 *     }
                 */
                "application/json": {
                    /** @description A page of the site. */
                    url: string;
                };
            };
        };
        responses: {
            /** @description It is read soon. */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Page"];
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such site (`not_found`), or we do not know the page (`not_known`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not now: `unproven`, `no_proof`, `too_many_sites`, `full`, `just_read`, `asleep`, `other_site` or `on_ship`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too much: `too_fast` (one address), `day_limit` (you) or `day_limit_all` (everybody together). */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    removePage: {
        parameters: {
            query: {
                /** @description The page. */
                url: string;
            };
            header?: never;
            path: {
                /** @description The `id` of the site from the list. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description It is out. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        ok: boolean;
                    };
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such site (`not_found`), or we do not know the page (`not_known`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not now: `unproven`, `no_proof`, `too_many_sites`, `full`, `just_read`, `asleep`, `other_site` or `on_ship`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too much: `too_fast` (one address), `day_limit` (you) or `day_limit_all` (everybody together). */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    inspectPage: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The `id` of the site from the list. */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "url": "https://example.com/"
                 *     }
                 */
                "application/json": {
                    /** @description A page of the site. */
                    url: string;
                };
            };
        };
        responses: {
            /** @description The page as it is in the index. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        url: string;
                        title: string;
                        /** @enum {unknown} */
                        state: "in" | "waiting" | "out";
                        /** @description Why it is not in: robots, noindex, duplicate, canonical, redirect, leads_away, not_found, forbidden, unreachable, not_text, empty, bad_address, removed. */
                        reason: string | null;
                        /** @description The same in words. */
                        why: string | null;
                        /** @description When we read it last, ISO 8601 in UTC. */
                        readAt: string | null;
                        description: string;
                        text: string;
                        /** @description Such as en. */
                        lang: string | null;
                        /** @description ISO 8601 in UTC. */
                        publishedDate: string | null;
                        /** @description null when it is read next, or not again. */
                        nextReadAt: string | null;
                    };
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such site (`not_found`), or we do not know the page (`not_known`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not now: `unproven`, `no_proof`, `too_many_sites`, `full`, `just_read`, `asleep`, `other_site` or `on_ship`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too much: `too_fast` (one address), `day_limit` (you) or `day_limit_all` (everybody together). */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getSitemap: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The `id` of the site from the list. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description What you named, and if we found a sitemap. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Sitemap"];
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such site (`not_found`), or we do not know the page (`not_known`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not now: `unproven`, `no_proof`, `too_many_sites`, `full`, `just_read`, `asleep`, `other_site` or `on_ship`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many calls from this address: `too_fast`. */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    setSitemap: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The `id` of the site from the list. */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "url": "https://example.com/pages.xml"
                 *     }
                 */
                "application/json": {
                    /** @description On the same site. null: we look in robots.txt and at /sitemap.xml. */
                    url: string | null;
                };
            };
        };
        responses: {
            /** @description It is read soon. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Sitemap"];
                };
            };
            /** @description The call is not right: `bad_request`, or `unknown_field` for a field this API does not have. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No key, or one that does not work: `bad_key`. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such site (`not_found`), or we do not know the page (`not_known`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not now: `unproven`, `no_proof`, `too_many_sites`, `full`, `just_read`, `asleep`, `other_site` or `on_ship`. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too much: `too_fast` (one address), `day_limit` (you) or `day_limit_all` (everybody together). */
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
            /** @description Something broke on our side: `broken`. The call is not counted. */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Nothing we search answered: `sources_down`. The call is not counted. */
            503: {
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
