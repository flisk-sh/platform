// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/api/tools": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Search the catalog */
        get: operations["searchTools"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/tools/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** One listing */
        get: operations["getTool"];
        put?: never;
        post?: never;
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
        /** How many calls agents made with the MCP tools */
        get: operations["countToolCalls"];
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
        Listing: {
            /** @enum {string} */
            kind: "app" | "tool" | "skill";
            id: string;
            name: string;
            tagline: string;
            description: string;
            group: string;
            category: string;
            url: string;
            /** @description owner/name on GitHub. */
            repo?: string;
            stars?: number;
            license?: string;
            author?: string;
            /** @description Listed by Flisk itself. */
            official?: boolean;
            mcp?: {
                /** @enum {string} */
                transport: "http" | "stdio";
                url?: string;
                /** @description What to run for a local server. */
                command?: string;
                tools?: string[];
                /** @description Its name in the official MCP Registry. */
                registry?: string;
            };
            family?: string;
            /** @enum {string} */
            ring?: "adopt" | "trial" | "assess" | "hold";
            pushed?: string;
            /** @description The day of the newest release. */
            release?: string;
            version?: string | null;
            /** @description The page behind the ring. */
            evidence?: string;
            created?: string;
            archived?: boolean;
            /** @description A usual command. The page of the tool decides. */
            install?: string;
            /** @description The checks for easy to use that it passes. */
            dx?: string[];
            /** @description The checks for big, real systems that it passes. */
            parity?: string[];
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
    searchTools: {
        parameters: {
            query?: {
                /**
                 * @description What to look for. A small typo is fine.
                 * @example docker
                 */
                q?: string;
                /** @description The kind of listing. */
                kind?: "app" | "tool" | "skill";
                /** @description The name of a group, as `group` gives it. */
                group?: string;
                /** @description The name of a category, as `category` gives it. */
                category?: string;
                /** @description Only tools of the DevEx Roadmap in this ring. */
                ring?: "adopt" | "trial" | "assess" | "hold";
                /** @description Only tools that pass these checks of the roadmap, with commas between them, such as offline,one-command. */
                check?: string;
                /** @description 1 for listings with an MCP server. */
                mcp?: "1";
                /** @description Without it, the best match first. */
                sort?: "stars" | "easy";
                /** @description 24 listings each. */
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page of listings. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["Listing"][];
                        total: number;
                        page: number;
                        pages: number;
                    };
                };
            };
            /** @description More than 120 calls a minute from one address. */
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
    getTool: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /**
                 * @description The `id` of a listing.
                 * @example docker-compose
                 */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The listing. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Listing"];
                };
            };
            /** @description There is no such listing. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description More than 120 calls a minute from one address. */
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
}
