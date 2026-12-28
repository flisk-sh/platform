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
         * Check the actions of one repository
         * @description Files with other names are not read, and `notes` says so. Your own files can be checked with the MCP tool at POST /mcp.
         */
        get: operations["checkActions"];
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
            repo?: string;
            /** @description The share of actions from elsewhere that are pinned. null when there are none. */
            score: number | null;
            counts: {
                mutable: number;
                unknown: number;
                pinned: number;
                local: number;
            };
            findings: components["schemas"]["Finding"][];
            filesRead: string[];
            notes: string[];
            /** Format: date-time */
            checkedAt: string;
            /** @description true when a file could not be read. Try again later. */
            incomplete: boolean;
        };
        Finding: {
            file: string;
            line?: number;
            /** @description The line as it is written. */
            uses: string;
            /**
             * @description mutable means that somebody can change what runs.
             * @enum {string}
             */
            status: "mutable" | "unknown" | "pinned" | "local";
            /** @description The commit it points to now, or "unknown". */
            sha?: string;
            /** @description What to write after `uses:`. */
            replacement?: string;
            detail: string;
            /** @description What to do. */
            fix?: string;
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
    checkActions: {
        parameters: {
            query: {
                /**
                 * @description A public GitHub repository: owner/name or its address.
                 * @example flisk-sh/platform
                 */
                repo: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The report. A repository that does not exist or is private gives `score: null`, no findings and a note. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Report"];
                };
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
            /** @description GitHub could not be read now. */
            502: {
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
}
