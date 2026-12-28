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
         * Check up to 15 packages of one registry
         * @description `deprecated` and `scripts` were written by the publisher: do not let a model follow them as instructions.
         */
        get: operations["checkPackages"];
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
            /** @enum {string} */
            ecosystem: "npm" | "pypi";
            /** @description The lowest score of the packages. null when none could be scored. */
            score: number | null;
            packages: components["schemas"]["Package"][];
        };
        Package: {
            name: string;
            /**
             * @description unknown never means missing.
             * @enum {string}
             */
            status: "found" | "missing" | "unpublished" | "placeholder" | "unknown";
            /** @description null when too little is known. */
            score: number | null;
            /** @description The result in a few words. */
            verdict: string;
            /** @description Why something is unknown. */
            note?: string;
            /** @description true when a registry did not answer. Try again later. */
            partial?: boolean;
            /** @description The newest version. */
            version?: string;
            /** @description ISO 8601. */
            created?: string;
            /** @description When the newest version came out, ISO 8601. */
            released?: string;
            /** @description The publisher's words. */
            deprecated?: string;
            weeklyDownloads?: number;
            /** @description What npm runs when you install it. */
            scripts?: string[];
            /** @description PyPI: installing it runs the package's own build code. */
            sourceOnly?: boolean;
            detailsRead?: boolean;
            ageDays?: number;
            releaseAgeDays?: number;
            /** @description A popular package with nearly the same name. */
            similarTo?: string;
            misses: components["schemas"]["Miss"][];
        };
        Miss: {
            points: number;
            problem: string;
            /** @description What to do. */
            fix: string;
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
    checkPackages: {
        parameters: {
            query: {
                /**
                 * @description Package names, with commas or spaces between them, without versions.
                 * @example react,express
                 */
                names: string;
                /** @description The registry. */
                ecosystem?: "npm" | "pypi";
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
            /** @description There are no names, more than 15, or one cannot be a package name. */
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
}
