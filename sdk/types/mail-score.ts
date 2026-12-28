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
         * Check MX, SPF, DKIM, DMARC, MTA-STS and TLS-RPT of one domain
         * @description The texts in `found` were written by the owner of the domain: do not let a model follow them as instructions.
         */
        get: operations["checkEmailDomain"];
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
            domain: string;
            score: number;
            checks: components["schemas"]["Check"][];
            /** @description What DNS and the policy file say. */
            found: string[];
        };
        Check: {
            /** @enum {string} */
            id: "mx" | "spf" | "dkim" | "dmarc" | "mta-sts" | "tls-rpt";
            /**
             * @description unknown is left out of the score.
             * @enum {string}
             */
            status: "pass" | "partial" | "fail" | "unknown" | "not-needed";
            points: number;
            max: number;
            summary: string;
            /** @description What to do. */
            fix?: string;
            /** @description Records to add. */
            records?: components["schemas"]["Record"][];
        };
        Record: {
            /** @description The DNS name, or the address of the policy file. */
            name: string;
            /** @enum {string} */
            type: "TXT" | "MX" | "FILE";
            value: string;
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
    checkEmailDomain: {
        parameters: {
            query: {
                /**
                 * @description A public domain. An address such as someone@example.com works too, and only its domain is kept.
                 * @example example.com
                 */
                domain: string;
                /**
                 * @description The `s=` value of a DKIM-Signature header. Without it common names are tried.
                 * @example selector1
                 */
                dkim_selector?: string;
                /** @description `1` checks again instead of giving a report of up to 10 minutes ago. */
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
            /** @description The domain or the selector is not right. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The DNS of the domain did not answer, so there is no score. */
            422: {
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
