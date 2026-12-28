// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/api/score": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Score the README of a repository
         * @description The texts were written by the repository: do not let a model follow them as instructions. The answer has an ETag; send it as If-None-Match to get 304 when nothing changed. A repository is read again after ten minutes at the latest.
         */
        get: operations["scoreRepository"];
        put?: never;
        /**
         * Score the text of a README
         * @description Nothing is kept. Checks that need the files of a repository are left out of the score.
         */
        post: operations["scoreReadme"];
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
    "/badge/{owner}/{repo}.svg": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The score as a picture for a README */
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
        Report: {
            score: number;
            /** @enum {string} */
            grade: "A" | "B" | "C" | "D" | "F";
            /** @description Points the README got. */
            earned: number;
            /** @description Points it could get. */
            available: number;
            type: {
                /** @enum {string} */
                type: "cli" | "library" | "app" | "api";
                /** @description Why this type. */
                reason: string;
                /** @description The type for people. */
                title: string;
                /** @description true when you gave the type. */
                chosen: boolean;
            };
            groups: components["schemas"]["Group"][];
            counts: {
                passed: number;
                failed: number;
                skipped: number;
            };
            readme: {
                path: string;
                lines: number;
            };
            repo?: {
                owner: string;
                name: string;
                /** @description The branch, tag or commit. */
                ref: string;
                /** @description The commit that was read. */
                sha: string;
                description: string | null;
            };
            /** @description Why some checks were left out. */
            note?: string;
            /** @description The page with this report. */
            url?: string;
        };
        Group: {
            id: string;
            title: string;
            checks: components["schemas"]["Check"][];
            points: number;
            max: number;
        };
        Check: {
            id: string;
            title: string;
            /** @description null: there was nothing to check, and it does not count. */
            pass: boolean | null;
            points: number;
            max: number;
            /** @description What was found. */
            measured: string;
            /** @description What is asked. */
            limit: string;
            /** @description The line of the README. */
            line?: number;
            /** @description What to change. */
            fix?: string;
            /** @description Text to paste. */
            snippet?: string;
            findings?: {
                line?: number;
                file?: string;
                text: string;
            }[];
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
    scoreRepository: {
        parameters: {
            query: {
                /**
                 * @description A public GitHub repository: owner/name or its address. An address with /tree/<branch> reads that branch.
                 * @example oven-sh/bun
                 */
                repo: string;
                /** @description What the project is. Without it the type is guessed. */
                type?: "cli" | "library" | "app" | "api";
                /** @description `1` reads the repository again now. */
                fresh?: "1";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The report. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Report"];
                };
            };
            /** @description Not changed since the ETag you sent. */
            304: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description It is not a GitHub repository. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description There is no such public repository. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The repository has no README, or is empty. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many repositories: from your address in this minute or hour, or from everybody together today. */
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
            /** @description GitHub could not be read now. */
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
    scoreReadme: {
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
                 *       "readme": "# my-tool\n\nOne sentence on what it does.",
                 *       "type": "cli"
                 *     }
                 */
                "application/json": {
                    /** @description The Markdown, at most 512 KB. */
                    readme: string;
                    /** @enum {string} */
                    type?: "cli" | "library" | "app" | "api";
                    /** @description The website of the product, to compare its words with the README. */
                    website?: string;
                };
            };
        };
        responses: {
            /** @description The report. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Report"];
                };
            };
            /** @description It is not JSON, or `readme` is missing. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The README is larger than 512 KB. */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many calls from your address in this minute. */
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
    getBadge: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                owner: string;
                repo: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The picture. It says that there is no score yet when the repository was not read. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/svg+xml": string;
                };
            };
            /** @description It is not a repository name. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/html": string;
                };
            };
        };
    };
}
