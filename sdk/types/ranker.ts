// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/api/trending": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The 100 products that gained the most stars */
        get: operations["listTrending"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/lookup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Find products by name, words or repository */
        get: operations["findProducts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/repos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every product Ranker follows */
        get: operations["listProducts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stars": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The stars of one repository */
        get: operations["getStars"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trends": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Stars gained by kind of product and day, and the fastest products */
        get: operations["getTrends"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trends/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The stars of every product over time */
        get: operations["getProductLines"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/seed": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Products that have a website and no repository */
        get: operations["listWebsites"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/badge/{slug}.svg": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A picture with the rank of a product, for a README */
        get: operations["getBadge"];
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
        Ranked: {
            rank: number;
            slug: string;
            name: string;
            repo: string;
            stars: number;
            /** @description Stars gained in the period. */
            gain: number;
            /** @description Its owner shows our badge. */
            verified: boolean;
            /** @enum {string} */
            period: "daily" | "weekly" | "monthly" | "yearly";
        };
        Product: {
            slug: string;
            name: string;
            repo: string;
            /** @description The words of its owner. Can be empty. */
            tagline: string;
            /** @description Can be empty. */
            homepage: string;
            topics: string[];
            stars: number;
            verified: boolean;
        };
        Fast: {
            repo: string;
            name: string;
            kind?: string;
            stars: number;
            /** @description Gained in the last day. */
            day: number;
            week: number;
            month: number;
            year: number;
            /** @description Its stars on each of the last 30 days. */
            line: number[];
        };
        Website: {
            name: string;
            tagline: string | null;
            website_url: string;
            /** @description Always null: Ranker keeps no logos. */
            logo_url: string | null;
            category: string | null;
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
    listTrending: {
        parameters: {
            query?: {
                /** @description The days that the gain covers. */
                period?: "daily" | "weekly" | "monthly" | "yearly";
                /** @description `1` also ranks lists of links, such as awesome-python. */
                awesome?: "1";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Best first. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Ranked"][];
                };
            };
            /** @description `period` is not one of the four. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    findProducts: {
        parameters: {
            query: {
                /**
                 * @description Words. Only the first 60 characters count.
                 * @example kiro
                 */
                q: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The best match first. The list is empty when nothing fits, or with fewer than two characters. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description What you asked. */
                        q: string;
                        matches: components["schemas"]["Product"][];
                    };
                };
            };
        };
    };
    listProducts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Several thousand rows. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        slug: string;
                        /** @description owner/name on GitHub, or site/<host> for a product without a repository. */
                        repo: string;
                        /** @description Such as agents/mcp. Not there when it is unknown. */
                        kind?: string;
                    }[];
                };
            };
        };
    };
    getStars: {
        parameters: {
            query: {
                /**
                 * @description The address of a GitHub repository.
                 * @example https://github.com/oven-sh/bun
                 */
                repo: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The newest number. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        stars: number;
                    };
                };
            };
            /** @description It is not the address of a GitHub repository. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Ranker does not follow it. */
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
    getTrends: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The days of all lists are those in `days`, in the same order. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        days: string[];
                        /** @description By kind, such as agents/mcp. */
                        kinds: {
                            [key: string]: {
                                label: string;
                                /** @description One number for each day in `days`. */
                                gain: number[];
                            };
                        };
                        products: components["schemas"]["Fast"][];
                    };
                };
            };
            /** @description Until the hourly job has run there is nothing to give. */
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
    getProductLines: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A large answer. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /**
                         * Format: date
                         * @description The last day in the lists.
                         */
                        day: string;
                        /** @description By repository. */
                        products: {
                            [key: string]: {
                                /** @description Stars now. */
                                s: number;
                                /** @description Gained on each of the last 30 days, oldest first. Shorter for a newer product. */
                                d: number[];
                                /** @description Gained in each of the last 52 weeks, oldest first. */
                                w: number[];
                            };
                        };
                    };
                };
            };
            /** @description Until the hourly job has run there is nothing to give. */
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
    listWebsites: {
        parameters: {
            query?: {
                /** @description How many. */
                limit?: number;
                /** @description The `next_cursor` of the page before. */
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page of the list. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["Website"][];
                        /** @description Send it as `cursor` for the next page. null on the last one. */
                        next_cursor: string | null;
                    };
                };
            };
            /** @description `limit` or `cursor` is not right. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getBadge: {
        parameters: {
            query?: {
                /** @description The days that the gain covers. */
                period?: "daily" | "weekly" | "monthly" | "yearly";
                /** @description How large. */
                size?: "large" | "small";
                /** @description `language` ranks it among products in the same programming language. */
                scope?: "language";
            };
            header?: never;
            path: {
                /**
                 * @description From GET /api/lookup.
                 * @example kirodotdev-kiro
                 */
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The picture. A product that is not listed gets one that says so. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/svg+xml": string;
                };
            };
        };
    };
}
