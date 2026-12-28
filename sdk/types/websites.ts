// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/sites.json": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every site in the list */
        get: operations["listSites"];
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
        Site: {
            id: string;
            title: string;
            url: string;
            /** @description The picture the site gives for sharing. */
            preview?: string;
            /** @description true when it is also on games.flisk.si. */
            games?: boolean;
            /** @description An id from `kinds`. */
            kind: string;
            /** @description true for a website, false for a game, a scene or a tool. */
            website: boolean;
            /** @description Ids from `models`. */
            made_with: string[];
            author: string;
            /** @description The post on X. */
            post: string;
            posted: string;
            /** @description Views of the post. */
            views: number | null;
            likes: number | null;
            what: string;
            /** @description An id from `sources`. */
            source: string;
            /** @description Works on a phone. Not there when we could not tell. */
            mobile?: boolean;
            /** @description true when a person checked it. */
            mobile_by_hand?: boolean;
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
    listSites: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The list, with the names behind the ids. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        models: {
                            id: string;
                            name: string;
                            maker: string;
                            released: string;
                            page: string;
                        }[];
                        kinds: {
                            id: string;
                            name: string;
                            /** @description The page of this kind. */
                            path?: string;
                            title?: string;
                            about?: string;
                        }[];
                        sources: {
                            id: string;
                            name: string;
                            url: string;
                            licence: string;
                            /** @description The day the views and likes were read. */
                            counts_read: string;
                            listed: string;
                        }[];
                        sites: components["schemas"]["Site"][];
                    };
                };
            };
        };
    };
}
