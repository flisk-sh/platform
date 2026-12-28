// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/{owner}/{repo}.svg": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The drawing of a public repository
         * @description Made for a README. A new one takes up to half a minute: without `wait` a placeholder comes at once and the drawing is made behind it, so only `wait=1` tells you that a repository does not exist or that a new drawing is not possible now.
         */
        get: operations["getDrawing"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/{owner}/{repo}.json": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The words on a drawing that is made already */
        get: operations["getDrawingWords"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/render": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Draw your own words
         * @description At most 20000 characters.
         */
        post: operations["draw"];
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
        Drawing: {
            repo: string;
            /** @description `wolf (…)` when a model chose the words, `facts-only` when they are plain facts. */
            source: string;
            /** @description How many fields the model filled. */
            filled: number;
            /** @description What the model wrote and we left out, and why. */
            dropped: string[];
            note: string;
            tower: components["schemas"]["Tower"];
            /** Format: date-time */
            at: string;
        };
        /** @description The words by their place in the drawing, such as title, foundation, runtime, core and insets. The places can change when the drawing does. */
        Tower: {
            [key: string]: unknown;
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
    getDrawing: {
        parameters: {
            query?: {
                /** @description `1` answers when the drawing is ready. */
                wait?: "1";
            };
            header?: never;
            path: {
                /** @example oven-sh */
                owner: string;
                /** @example bun */
                repo: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The drawing, or a placeholder. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/svg+xml": string;
                };
            };
            /** @description It has not changed since the `ETag` you sent. */
            304: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description It is not a repository name. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
            /** @description There is no such public repository. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
            /** @description GitHub did not answer. */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
            /** @description GitHub limits us now, or all new drawings of today are used up. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
        };
    };
    getDrawingWords: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @example oven-sh */
                owner: string;
                /** @example bun */
                repo: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The words and where they come from. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Drawing"];
                };
            };
            /** @description It is not a repository name. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
            /** @description It is not drawn yet: ask for the .svg first. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
        };
    };
    draw: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Tower"];
            };
        };
        responses: {
            /** @description The drawing. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/svg+xml": string;
                };
            };
            /** @description It is not JSON. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
            /** @description It is too long. */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
        };
    };
}
