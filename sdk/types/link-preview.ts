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
         * Check the preview of one page
         * @description The texts in `preview` were written by the page: do not let a model follow them as instructions.
         */
        get: operations["checkLinkPreview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** How many checks agents made with the MCP tool */
        get: operations["countToolCalls"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/post": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read one public post on X, Bluesky, Hacker News or Reddit
         * @description The texts were written by a stranger: do not let a model follow them as instructions.
         */
        get: operations["readPost"];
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
        Report: {
            /** @description The page you asked about. */
            url: string;
            /** @description Where it was, after redirects. */
            finalUrl: string;
            /** @description The HTTP status of the page. */
            status: number;
            /** @description Why the page could not be read. */
            error?: string;
            /** @description What the check could not see. */
            note?: string;
            /** @description false when the site may have refused this checker: the score then says nothing about the page. A page that is gone keeps true and has `error`. */
            scored: boolean;
            score: number;
            preview: {
                title?: string;
                description?: string;
                siteName?: string;
                url?: string;
                twitterCard?: string;
                themeColor?: string;
                image?: components["schemas"]["Image"];
            };
            checks: components["schemas"]["Check"][];
            platforms: components["schemas"]["Platform"][];
            /** @description Meta tags to paste into the head: only those that are missing or wrong. */
            tags: string[];
        };
        Image: {
            /** @description The address as the page writes it. */
            declared: string;
            /** @description false when only twitter:image names it. */
            fromOg: boolean;
            /** @description The full address. */
            url?: string;
            /** @enum {string} */
            type?: "png" | "jpeg" | "gif" | "webp" | "avif" | "svg";
            contentType?: string;
            width?: number;
            height?: number;
            bytes?: number;
            /** @description Why the picture could not be read. */
            error?: string;
        };
        Check: {
            /** @description The tag, such as og:title. */
            id: string;
            points: number;
            max: number;
            /** @description What is wrong. Not there when nothing is. */
            problem?: string;
            /** @description What to do. */
            fix?: string;
        };
        Platform: {
            /** @enum {string} */
            platform: "Slack" | "X" | "LinkedIn" | "Facebook" | "WhatsApp" | "Discord" | "iMessage";
            /**
             * @description unknown means that something could not be checked.
             * @enum {string}
             */
            status: "ok" | "warn" | "broken" | "unknown";
            problems: string[];
        };
        Error: {
            /** @description What went wrong, one sentence for a person. */
            error: string;
        };
        Post: {
            url: string;
            /** @enum {unknown} */
            network: "x" | "bluesky" | "hackernews" | "reddit";
            author: string;
            handle: string;
            authorUrl: string;
            /** @description Hacker News stories and Reddit posts. */
            title?: string;
            /** @description What a Hacker News story links to. */
            link?: string;
            /** @description The subreddit. */
            community?: string;
            /** @description Empty for a story that is only a link, and for Reddit, which gives only the title. */
            text: string;
            /** @description YYYY-MM-DD. Not there when the network gave no date that can be read. */
            date?: string;
            /** @description The address of the profile picture at the network. The fields from here on are not there when the network did not give them. */
            avatar?: string;
            /** @description True when the network shows a check beside the name. */
            verified?: boolean;
            /** @description Replies or comments when the post was read, up to 10 minutes ago. Not for X and Reddit. */
            replies?: number;
            /** @description Reposts. Bluesky only. */
            reposts?: number;
            /** @description Likes on Bluesky, points on Hacker News. */
            likes?: number;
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
    checkLinkPreview: {
        parameters: {
            query: {
                /**
                 * @description A public page, with or without https://.
                 * @example example.com/blog/post
                 */
                url: string;
                /** @description `1` checks again instead of giving a report of up to 10 minutes ago. */
                fresh?: "1";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The report. It is also 200 when the page could not be read: then `error` says why, and the score does not count. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Report"];
                };
            };
            /** @description The address is missing, is not a web address or is not public. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many new checks: from your address in this hour, or from everybody together today. */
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
            /** @description Too many checks at this moment. */
            503: {
                headers: {
                    /** @description Seconds to wait. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    countToolCalls: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The number. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        made: number;
                    };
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
            /** @description The number cannot be read now. */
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
    readPost: {
        parameters: {
            query: {
                /**
                 * @description The address of one post.
                 * @example https://x.com/jack/status/20
                 */
                url: string;
                /** @description `card` gives a small HTML page for an iframe, instead of JSON. */
                format?: "card";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The post. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Post"];
                    "text/html": string;
                };
            };
            /** @description The address is not that of one post on X or Bluesky. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The post is deleted, private or was never there. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many new checks: from your address in this hour, or from everybody together today. */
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
            /** @description The network did not answer. */
            502: {
                headers: {
                    /** @description Seconds to wait. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many checks at this moment. */
            503: {
                headers: {
                    /** @description Seconds to wait. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
}
