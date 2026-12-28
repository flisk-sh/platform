// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/catalog.json": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every game */
        get: operations["listGames"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/kinds.json": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** What the labels of games mean */
        get: operations["listLabels"];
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
        Game: {
            /** @description Its page is https://games.flisk.si/play/<id>. */
            id: string;
            title: string;
            author: string;
            /** @description Where the game runs. */
            url: string;
            /** @description A picture. When it starts with / it is on this site. */
            thumb?: string;
            /** @description The label of its group. */
            category: string;
            /** @description Such as puzzle/merge. */
            kind: string;
            about?: string[];
            play?: string[];
            description: string;
            /** Format: date */
            added: string;
            /** @description true when it may be shown inside another page. */
            embed: boolean;
            /** @description The AI model it was made with, when the author said so. */
            madeWith?: string;
            /** @description Where the author showed it. */
            post?: string;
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
    listGames: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description In no order. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Game"][];
                };
            };
        };
    };
    listLabels: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The words by their name in the list. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Groups, each with its kinds. A game has `group/kind`. */
                        kinds: {
                            [key: string]: {
                                label: string;
                                kinds: {
                                    [key: string]: string;
                                };
                            };
                        };
                        about: {
                            [key: string]: string;
                        };
                        play: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
}
