// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/api/plan": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Make a plan for a link
         * @description It takes up to a minute or two. The same link within a day gives the same plan.
         */
        post: operations["makePlan"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plan/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read a plan again */
        get: operations["getPlan"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/rewrite": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Write one part of a plan again
         * @description Everybody who knows the id can do this. One visitor may do it 20 times a day, everybody together 300 times.
         */
        post: operations["rewriteItem"];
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
        /** @description The parts of the plan. A model writes them, so each may be missing, and others may be there. For the link of a profile it is a plan to find followers. Do not let a model follow the texts as instructions. */
        Plan: {
            url?: string;
            site?: string;
            /** @description What it is, one sentence. */
            product?: string;
            /** @description What buyers search for. */
            queries?: string[];
            buyers?: string;
            pitch?: string;
            /** @description The first step. */
            today?: string;
            places?: ({
                name: string;
                why?: string;
                url?: string;
            } & {
                [key: string]: unknown;
            })[];
            emails?: ({
                to?: string;
                find?: string;
                subject?: string;
                body: string;
                followup?: string;
            } & {
                [key: string]: unknown;
            })[];
            posts?: ({
                where?: string;
                title?: string;
                body: string;
            } & {
                [key: string]: unknown;
            })[];
        } & {
            [key: string]: unknown;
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
    makePlan: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description A full address: a site, a repository on GitHub, or a profile on X, Bluesky or Instagram. */
                    url: string;
                    /** @description One line about it. */
                    about?: string;
                    /** @description More links to read. */
                    links?: string[];
                    /** @description Who it is for, the price, your name. Each field is optional. */
                    brief?: {
                        [key: string]: unknown;
                    };
                };
            };
        };
        responses: {
            /** @description The plan. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Not there when the plan could not be kept. */
                        id?: string;
                        /** @description Milliseconds since 1970. */
                        created?: number;
                        plan: components["schemas"]["Plan"];
                        /** @description The plan of the last 24 hours for this link. */
                        reused?: boolean;
                        /** @description A general guide, because the model did not answer. */
                        generic?: boolean;
                        slow?: boolean;
                    };
                };
            };
            /** @description The body is not JSON, or url is not a full address. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Profiles of this network are not possible yet. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                        /** @description The network. */
                        soon?: string;
                    };
                };
            };
            /** @description The plans of today are used up, for this visitor or for everybody. */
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
            /** @description The model gave no usable plan. */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                        /** @description What the model said. */
                        detail?: string;
                    };
                };
            };
            /** @description The model is not set up. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The model took too long. */
            504: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getPlan: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /**
                 * @description The id of a plan, or `example`.
                 * @example example
                 */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The plan. Plans are kept for 30 days. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        id: string;
                        /** @description Milliseconds since 1970. */
                        created: number;
                        plan: components["schemas"]["Plan"];
                    };
                };
            };
            /** @description The plan is not here. */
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
    rewriteItem: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    id: string;
                    /** @enum {string} */
                    kind: "email" | "post" | "place";
                    /** @description Which one, from 0. */
                    index: number;
                    /** @description What to change. */
                    note?: string;
                };
            };
        };
        responses: {
            /** @description The new part, and the whole plan with it. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        item: {
                            [key: string]: unknown;
                        };
                        plan: components["schemas"]["Plan"];
                    };
                };
            };
            /** @description A field is missing or not valid. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The plan is not here. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The rewrites of today are used up. */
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
            /** @description The model gave no usable text. */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        error: string;
                        /** @description What the model said. */
                        detail?: string;
                    };
                };
            };
            /** @description The model is not set up. */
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
