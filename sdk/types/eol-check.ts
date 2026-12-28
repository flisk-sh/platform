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
         * Check the versions one repository declares
         * @description It reads what files declare, not what runs. Your own files can be checked with the MCP tool at POST /mcp.
         */
        get: operations["checkVersions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/eol": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The support dates of one product */
        get: operations["getSupportDates"];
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
            /** @description null when nothing could be judged. */
            score: number | null;
            counts: {
                eol: number;
                ending: number;
                supported: number;
                unknown: number;
            };
            findings: components["schemas"]["Finding"][];
            filesRead: string[];
            notes: string[];
            /** @description How old the oldest dates used are. */
            dataDate: string | null;
            /** Format: date */
            checkedOn: string;
            /** @description true when something could not be read. Try again later. */
            incomplete: boolean;
        };
        Finding: {
            file: string;
            line?: number;
            /** @description The version as it is written. */
            declared: string;
            product?: string;
            version?: string;
            /** @enum {string} */
            status: "eol" | "ending" | "supported" | "unknown";
            detail: string;
            /** @description What to do. */
            fix?: string;
        };
        Dates: {
            product: string;
            /** @description The name for people. */
            label: string;
            dataDate: string;
            releases: components["schemas"]["Release"][];
            /** @description How many older releases are not listed. */
            omitted: number;
        };
        Release: {
            name: string;
            /** @enum {string} */
            status: "eol" | "ending" | "supported" | "unknown";
            releaseDate?: string;
            /** @description The day support ends. */
            eolFrom?: string;
            /** @description The day paid support ends. */
            eoesFrom?: string;
            lts: boolean;
            /** @description The newest version of this release. */
            latest?: string;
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
    checkVersions: {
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
    getSupportDates: {
        parameters: {
            query: {
                /**
                 * @description The name that endoflife.date uses.
                 * @example nodejs
                 */
                product: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Up to 30 releases, newest first. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Dates"];
                };
            };
            /** @description It is not a product name. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description endoflife.date has no product with that name. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many questions from your address in this hour. */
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
            /** @description endoflife.date did not answer. */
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
