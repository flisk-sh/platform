// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/v1/hosts-catalog": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Free places that can run a pod host, with the catch for each */
        get: operations["listCatalog"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/sandbox-rating": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Hosted sandboxes, rated by how easily a new user can start */
        get: operations["listSandboxes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/providers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Hosting providers, and which of them you connected */
        get: operations["listProviders"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/hosts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Your pod hosts, newest first */
        get: operations["listHosts"];
        put?: never;
        /**
         * Start a pod host
         * @description It runs in your own account at the provider, which may charge you for it. With `demo` nothing is started: the answer has the right shape and an address where nothing runs.
         */
        post: operations["startHost"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/hosts/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The `id` of the host from the list, such as `host_render_srv-1`. */
                id: string;
            };
            cookie?: never;
        };
        /** One pod host, with its credential */
        get: operations["getHost"];
        put?: never;
        post?: never;
        /**
         * Stop a pod host
         * @description Removes it at the provider, with everything on it. Stopping it again changes nothing.
         */
        delete: operations["stopHost"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Host: {
            id: string;
            /** @description The `id` of the hosting provider. */
            provider: string;
            /** @description Where the pod host listens. */
            url: string;
            /** Format: date-time */
            created: string;
            /** @description When it was stopped, or null while it runs. */
            removed: string | null;
        };
        HostWithCredential: {
            id: string;
            /** @description The `id` of the hosting provider. */
            provider: string;
            /** @description Where the pod host listens. */
            url: string;
            /** Format: date-time */
            created: string;
            /** @description When it was stopped, or null while it runs. */
            removed: string | null;
            /** @description token@address, for the Fleet pod provider on https://fleet.flisk.si. It is a secret. null when Host cannot read it any more. */
            credential: string | null;
        };
        StartedHost: {
            id: string;
            /** @description The `id` of the hosting provider. */
            provider: string;
            /** @description Where the pod host listens. */
            url: string;
            /** @description The secret of this pod host. */
            token: string;
            /** @description token@address, for the Fleet pod provider on https://fleet.flisk.si. It is a secret. */
            credential: string;
        };
        Provider: {
            id: string;
            /** @description Its name. */
            label: string;
            connected: boolean;
            /** @description true when we have not tried it with a real account. */
            untested: boolean;
        };
        Place: {
            id: string;
            name: string;
            /**
             * @description use: works without a card. card: free, but wants a card. paid: needs a paid plan. limited: free, but it stops or runs out. unchecked: we have not tried it.
             * @enum {unknown}
             */
            status: "use" | "card" | "paid" | "limited" | "unchecked";
            size: string;
            /** @description true when it asks for a card. */
            card: boolean;
            why: string;
            catch: string;
            url: string;
        };
        Sandbox: {
            id: string;
            name: string;
            url: string;
            /** @description true when it asks for a card, null when we could not tell. */
            card: boolean | null;
            /** @description The free credit in words. */
            credit: string;
            /** @description The free credit in US dollars. */
            creditUsd: number;
            /** @description true when a port gets a public https link, null when we could not tell. */
            link: boolean | null;
            linkHow: string;
            /** @description In words, mostly for one hour of use. */
            price: string;
            note: string;
            source: string;
            /** @description true when Fleet can start it. */
            inFleet?: boolean;
            /** @description Out of 100: no card 50, a link 40, free credit up to 10. */
            score: number;
        };
        Error: {
            /** @description One sentence that says what is wrong. */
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
    listCatalog: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The list, and the day it was checked. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** Format: date */
                        checked: string;
                        hosts: components["schemas"]["Place"][];
                    };
                };
            };
        };
    };
    listSandboxes: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The list, best first, and the day it was rated. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** Format: date */
                        rated: string;
                        sandboxes: components["schemas"]["Sandbox"][];
                    };
                };
            };
        };
    };
    listProviders: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Every provider that Host knows. `demo` is only for trying this API: its hosts are pretend, and nothing runs at their address. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        providers: components["schemas"]["Provider"][];
                    };
                };
            };
            /** @description No host key, or one that was revoked or is unknown. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description More than 120 calls in a minute for your account. */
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
    listHosts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Up to 100 hosts, with the stopped ones. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        hosts: components["schemas"]["Host"][];
                    };
                };
            };
            /** @description No host key, or one that was revoked or is unknown. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description More than 120 calls in a minute for your account. */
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
    startHost: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description The `id` of a provider that you connected. */
                    provider: string;
                };
            };
        };
        responses: {
            /** @description The host was started. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StartedHost"];
                };
            };
            /** @description We do not know this provider, or you have not connected it. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No host key, or one that was revoked or is unknown. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description More than 120 calls in a minute for your account. */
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
            /** @description The provider refused. The message says why. */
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
    getHost: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The `id` of the host from the list, such as `host_render_srv-1`. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The host. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HostWithCredential"];
                };
            };
            /** @description No host key, or one that was revoked or is unknown. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such host. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description More than 120 calls in a minute for your account. */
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
    stopHost: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The `id` of the host from the list, such as `host_render_srv-1`. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description It is gone. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        ok: boolean;
                        /** @description It was stopped before. */
                        alreadyGone?: boolean;
                    };
                };
            };
            /** @description You disconnected its provider, so Host cannot reach it. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No host key, or one that was revoked or is unknown. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description You have no such host. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description More than 120 calls in a minute for your account. */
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
            /** @description The provider refused. The message says why. */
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
