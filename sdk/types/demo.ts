// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/v1/demo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the demo of one person
         * @description The first call for a person and a stack makes a public demo in github.com/flisk-sh/demos. The same call later gives the same demo.
         */
        get: operations["makeDemo"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/demo/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read one demo */
        get: operations["getDemo"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/unfollowers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Who left an account on X in a time
         * @description X keeps no history, so this compares lists that were kept earlier.
         */
        get: operations["getUnfollowers"];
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
        Demo: {
            /** @description For an agent on X: what to do with `reply`. */
            instructions: string;
            /** @description A text to post, with the link. */
            reply: string;
            /** @description The page of the demo. */
            url: string;
            id: string;
            /** @enum {string} */
            status: "building" | "ready" | "failed";
            plan: components["schemas"]["Plan"];
            /** @description One line, such as web -> api -> postgres. */
            diagram: string;
            /** @description Milliseconds since 1970. */
            createdAt: number;
            /** @description Milliseconds since 1970. */
            readyAt?: number;
            /** @description Where the code is. */
            repo?: string;
            /** @description What was run on the demo. */
            checks?: string[];
            /** @description The addresses on your own computer. */
            urls?: {
                name: string;
                url: string;
            }[];
            errors?: string[];
            /** @description true when the demo is not kept. */
            preview?: boolean;
            /** @description When a preview can become a demo. */
            resetsAt?: string;
            liveNow: boolean;
            /** @description Where it runs now. */
            live?: {
                [key: string]: unknown;
            };
        };
        Plan: {
            user: string;
            stack: string;
            /** @description The ready-made start it uses. */
            starter: string | null;
            /** @description The words that chose each part. */
            detected: {
                [key: string]: string[];
            };
            summary: string;
            integration: {
                vendor: string;
                /** @enum {string} */
                status: "ready" | "requested";
                repo?: string;
            } | null;
            /** @description Lines for .env. */
            env: string[];
            notes: string[];
            services: components["schemas"]["Service"][];
            /** @description What to run to make it yourself. */
            commands: string[];
        };
        Service: {
            name: string;
            /** @enum {string} */
            appType: "backend" | "frontend" | "sdk" | "worker" | "migrator" | "library" | "mcp" | "agent" | "bring-your-own";
            port?: number;
            framework?: string;
            language?: string;
            image?: string;
            featuresEnabled?: string[];
            healthCheckPath?: string;
            params?: {
                [key: string]: string;
            };
            dependsOn?: string[];
            /** @description The service whose command makes this one too. */
            scaffoldedBy?: string;
            experimental?: boolean;
            note: string;
            /** @description Where its manifest goes. */
            file: string;
            /** @description The service.json, as https://flisk.sh/schema.service.json describes it. */
            manifest: {
                [key: string]: unknown;
            };
        };
        Unfollowers: {
            user: string;
            /**
             * @description partial: the lists do not go back that far. tracking_started: this is the first list.
             * @enum {string}
             */
            status: "ok" | "partial" | "tracking_started";
            /** @description true when X was asked now. */
            live: boolean;
            latestAt: string;
            since?: string;
            window: string;
            windowMs: number;
            coveredMs: number;
            followers: number;
            unfollowers: {
                id: string;
                username: string;
            }[];
            /** @description How many are new. */
            gained: number;
            /** @description A text to post. */
            reply: string;
        };
        Error: {
            /** @description A short code, such as invalid_user. */
            error: string;
            /** @description What to do. */
            hint?: string;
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
    makeDemo: {
        parameters: {
            query: {
                /**
                 * @description A handle on X, with or without @.
                 * @example ada
                 */
                user: string;
                /**
                 * @description What the person builds, in their words.
                 * @example shop
                 */
                q?: string;
                /** @description Parts to add, with commas between them, such as db,jobs. */
                parts?: string;
                /** @description A name for the stack. */
                stack?: string;
                /** @description 1 gives a reply in everyday words. */
                plain?: "1";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The person has this demo already, or it is a preview that is not kept: then `preview` is true. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Demo"];
                };
            };
            /** @description A new demo. While `status` is building, ask /v1/demo/{id} again. */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Demo"];
                };
            };
            /** @description The handle is not valid. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description More than 5 builds an hour or 30 a day from one address. */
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
            /** @description Saving is paused until 00:00 UTC. The answer is a page for people. */
            503: {
                headers: {
                    /** @description Seconds to wait. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "text/html": string;
                };
            };
        };
    };
    getDemo: {
        parameters: {
            query?: {
                /** @description 1 gives a reply in everyday words. */
                plain?: "1";
            };
            header?: never;
            path: {
                /**
                 * @description The `id` of a demo.
                 * @example ada-store-353041
                 */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The demo. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Demo"];
                };
            };
            /** @description There is no such demo. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Saving is paused until 00:00 UTC. The answer is a page for people. */
            503: {
                headers: {
                    /** @description Seconds to wait. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content: {
                    "text/html": string;
                };
            };
        };
    };
    getUnfollowers: {
        parameters: {
            query: {
                /**
                 * @description A handle on X, with or without @.
                 * @example ada
                 */
                user: string;
                /** @description A number and m, h or d. At most 2d. */
                window?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The people who left. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Unfollowers"];
                };
            };
            /** @description The handle or the window is not valid. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description This account is not watched here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description There is no list for this account yet. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The account has too many followers. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No more accounts or lists can be watched today. Retry-After is there when waiting helps. */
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
            /** @description X did not answer. */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description It is not set up, or X asks to wait. */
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
