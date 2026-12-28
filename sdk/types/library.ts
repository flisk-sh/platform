// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/api/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Find articles */
        get: operations["searchArticles"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The start of one article */
        get: operations["getSummary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/article": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** One article as sections of plain text */
        get: operations["getArticle"];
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
        Result: {
            title: string;
            /** @description May be empty. */
            description: string;
            /** @description The first sentences. */
            extract: string;
            thumbnail: components["schemas"]["Image"];
            /** @description The article on Wikipedia. */
            url: string;
        };
        Summary: {
            title: string;
            lang: string;
            /** @description May be empty. */
            description: string;
            extract: string;
            thumbnail: components["schemas"]["Image"];
            /**
             * @description disambiguation means that the title has several meanings.
             * @enum {string}
             */
            type: "standard" | "disambiguation";
            url: string;
            attribution: components["schemas"]["Attribution"];
        };
        Article: {
            title: string;
            lang: string;
            /** @description May be empty. */
            description: string;
            thumbnail: components["schemas"]["Image"];
            url: string;
            sections: {
                /** @description 0 is the text before the first heading, 2 a main heading, up to 6. */
                level: number;
                heading: string;
                paragraphs: string[];
            }[];
            /** @description true when the article was too long and its end is left out. */
            truncated: boolean;
            /** @description The same article in other languages. */
            languages: {
                lang: string;
                title: string;
            }[];
            attribution: components["schemas"]["Attribution"];
        };
        Image: {
            /** @description On upload.wikimedia.org or thumb.wikimedia.org. */
            src: string;
            width: number | null;
            height: number | null;
        } | null;
        Attribution: {
            text: string;
            license: string;
            licenseUrl: string;
            source: string;
            /** @description Who wrote it. */
            history: string;
            /** @description What Library changed. */
            changes: string;
        };
        BadRequest: {
            error: string;
            supported?: string[];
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
    searchArticles: {
        parameters: {
            query: {
                /**
                 * @description What to look for.
                 * @example ljubljana
                 */
                q: string;
                /** @description A Wikipedia language code, such as en, de or uk. Without it, the first language in Accept-Language that Library has, else en. */
                lang?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The answer. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        q: string;
                        lang: string;
                        /** @description Up to 12, best first. */
                        results: components["schemas"]["Result"][];
                    };
                };
            };
            /** @description The question or the title is missing or not valid, or Library does not have this language; then `supported` lists the ones it has. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BadRequest"];
                };
            };
            /** @description The limit of the day is reached, for this address or for everybody. */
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
            /** @description Wikipedia did not answer. */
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
    getSummary: {
        parameters: {
            query: {
                /**
                 * @description The title of the article. A redirect is followed.
                 * @example Ljubljana
                 */
                title: string;
                /** @description A Wikipedia language code, such as en, de or uk. Without it, the first language in Accept-Language that Library has, else en. */
                lang?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The answer. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Summary"];
                };
            };
            /** @description The question or the title is missing or not valid, or Library does not have this language; then `supported` lists the ones it has. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BadRequest"];
                };
            };
            /** @description Wikipedia has no such article in this language. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The limit of the day is reached, for this address or for everybody. */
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
            /** @description Wikipedia did not answer. */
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
    getArticle: {
        parameters: {
            query: {
                /**
                 * @description The title of the article. A redirect is followed.
                 * @example Ljubljana
                 */
                title: string;
                /** @description A Wikipedia language code, such as en, de or uk. Without it, the first language in Accept-Language that Library has, else en. */
                lang?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The answer. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Article"];
                };
            };
            /** @description The question or the title is missing or not valid, or Library does not have this language; then `supported` lists the ones it has. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BadRequest"];
                };
            };
            /** @description Wikipedia has no such article in this language. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The limit of the day is reached, for this address or for everybody. */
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
            /** @description Wikipedia did not answer. */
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
