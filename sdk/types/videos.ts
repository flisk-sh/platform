// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/api/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Find videos
         * @description YouTube is on our pages but not in the API.
         */
        get: operations["searchVideos"];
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
        Video: {
            id: string;
            /** @enum {string} */
            src: "peertube" | "archive" | "vimeo" | "ccc";
            host: string;
            title: string;
            channel: string | null;
            thumbnail: string | null;
            /** @description Seconds. */
            duration: number | null;
            views: number | null;
            /** @description A date in ISO 8601. */
            published: string | null;
            /** @description The video at its source. */
            url: string;
            /** @description The video on Flisk Videos. */
            watch: string;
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
    searchVideos: {
        parameters: {
            query: {
                /**
                 * @description What to look for.
                 * @example cats
                 */
                q: string;
                /** @description One source, or all. */
                src?: "all" | "peertube" | "archive" | "vimeo";
                /** @description How long the video is. */
                dur?: "short" | "medium" | "long";
                /** @description 1 to 50. */
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The videos. When one source failed, `sources` says so and the others are still here. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        q: string;
                        page: number;
                        results: components["schemas"]["Video"][];
                        hasMore: boolean;
                        sources: {
                            /**
                             * @description failed means that the source did not answer, skipped that it was not asked.
                             * @enum {string}
                             */
                            peertube: "ok" | "failed" | "skipped";
                            /**
                             * @description failed means that the source did not answer, skipped that it was not asked.
                             * @enum {string}
                             */
                            archive: "ok" | "failed" | "skipped";
                            /**
                             * @description failed means that the source did not answer, skipped that it was not asked.
                             * @enum {string}
                             */
                            vimeo: "ok" | "failed" | "skipped";
                        };
                    };
                };
            };
            /** @description q is missing, or a filter has a value that does not exist. */
            400: {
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
            /** @description No source answered. */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        q: string;
                        page: number;
                        results: components["schemas"]["Video"][];
                        hasMore: boolean;
                        sources: {
                            /**
                             * @description failed means that the source did not answer, skipped that it was not asked.
                             * @enum {string}
                             */
                            peertube: "ok" | "failed" | "skipped";
                            /**
                             * @description failed means that the source did not answer, skipped that it was not asked.
                             * @enum {string}
                             */
                            archive: "ok" | "failed" | "skipped";
                            /**
                             * @description failed means that the source did not answer, skipped that it was not asked.
                             * @enum {string}
                             */
                            vimeo: "ok" | "failed" | "skipped";
                        };
                        error: string;
                    };
                };
            };
        };
    };
}
