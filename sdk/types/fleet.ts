// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Liveness check
         * @description Answers 200 when the Worker is up. Reads no database and needs no key, so it stays up when D1 is slow.
         */
        get: operations["getHealth"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/prices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List provider prices
         * @description The provider price table fleet routes by: each provider label, the header for its key, its price per hour for the default size, the cpu and ram it really gives (smaller is true when that is less) and its state. Public: needs no key, and allows cross-origin reads.
         */
        get: operations["listPrices"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/link": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Ask a person for access
         * @description For an agent without a key. Returns a link that one person approves with a click, and a device_code to collect the grant with. Nothing is stored until somebody approves.
         */
        post: operations["askForAccess"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/link/token": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Collect the approved grant
         * @description Ask every 10 seconds. Answers 400 with code authorization_pending, slow_down, access_denied or expired_token, or 200 with grant_token once.
         */
        post: operations["collectAccess"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/grant": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * What is left of a grant
         * @description With the grant token (flg_). Limits, money used today and open pods.
         */
        get: operations["getGrant"];
        put?: never;
        post?: never;
        /**
         * End a grant
         * @description With the grant token (flg_). Ends every key made from it and stops its pods.
         */
        delete: operations["endGrant"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/agent-keys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Make a key for work
         * @description With the grant token (flg_). Returns a key (fla_) once. All keys of a grant share its budget, and a key makes no other key.
         */
        post: operations["createAgentKey"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/agent-keys/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * End a key
         * @description With the grant token, or with the key itself.
         */
        delete: operations["endAgentKey"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/pods": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List your pods
         * @description Your pods, newest first, with provider, size, price and status. Works with a read-only fleet key. E2B ids in the list lack the access token, so keep the id POST /v1/pods returned to run commands there.
         */
        get: operations["listPods"];
        put?: never;
        /**
         * Start a pod
         * @description Starts a pod on the cheapest provider you sent a key for, and moves to the next provider when one fails. Send provider to use only that one, or order to set your own order. Send the answer id to the run, files, public and stop calls.
         */
        post: operations["createPod"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/pods/{id}/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read a pod's usage history
         * @description One row per pod call fleet logged (start, run, write, read, stop): time, tool, command or file path, exit code, status and duration.
         */
        get: operations["getPodHistory"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/pods/{id}/run": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Run a command
         * @description Runs one shell command in the pod and waits for it, up to 10 minutes. Send the same provider key you started the pod with. A pod the provider already stopped answers 410.
         */
        post: operations["runInPod"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/pods/{id}/files": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read a file
         * @description Reads a file from the pod. Returns text, or base64 when the file is not UTF-8. At most 256 KB. Works with a read-only fleet key.
         */
        get: operations["readPodFile"];
        /**
         * Write a file
         * @description Writes a file in the pod and makes its folders. Text by default; send binary as base64. At most 256 KB a call. Works on every provider, because fleet does it with one shell command.
         */
        put: operations["writePodFile"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/pods/{id}/public": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Give a pod port a public URL
         * @description Gives one port of a pod a URL anyone can open. Only some providers can do it; the others answer 501. Send startup to have the app run again each time the provider wakes the pod.
         */
        post: operations["makePodPublic"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/pods/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Stop a pod
         * @description Stops the pod. Always stop pods you no longer need: the provider bills while it runs. Stopping a pod that is already gone is a success, so retries are safe.
         */
        delete: operations["stopPod"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/mcp": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * MCP over HTTP
         * @description An MCP server (JSON-RPC, one request per POST) with the tools pod_create, pod_run, pod_write_file, pod_read_file, pod_list, pod_stop and provider_add. A notification (no id) answers 202 with no body.
         */
        post: operations["mcp"];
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
        Error: {
            /** @description A human-readable message. Always present on an error. */
            error: string;
            /** @description A machine-readable code on 404 answers, e.g. not_found. */
            code?: string;
            /** @description What to try next, e.g. where the route list lives. */
            hint?: string;
            /** @description Providers fleet tried before the one that failed, each with its error. */
            failed?: {
                provider?: string;
                error?: string;
            }[];
        };
        Size: {
            cpu: number;
            ram: number;
        };
        CreatePodRequest: {
            /**
             * @description vCPUs.
             * @default 2
             */
            cpu?: number;
            /**
             * @description GB of memory.
             * @default 4
             */
            ram?: number;
            /** @description Use only this provider: a name from GET /v1/prices, e.g. daytona. */
            provider?: string;
            /** @description Providers to try in this order. */
            order?: string[];
            /**
             * @description windows starts a Windows pod (Daytona only, up to 4 vCPU and 16 GB). Its commands are PowerShell, and it costs more than Linux.
             * @default linux
             * @enum {string}
             */
            os?: "linux" | "windows";
            /** @description Ask for a pod that can later give a port a public URL and outlive the call. */
            public?: boolean;
        };
        Pod: {
            id: string;
            provider: string;
            cpu: number;
            ram: number;
            pricePerHour: number | null;
            failed: {
                provider?: string;
                error?: string;
            }[];
        };
        PodSummary: {
            id: string;
            provider: string;
            cpu: number;
            ram: number;
            pricePerHour: number | null;
            /** Format: date-time */
            started: string;
            /** Format: date-time */
            stopped: string | null;
            /**
             * Format: date-time
             * @description When fleet noticed that the provider had ended the pod by itself.
             */
            gone?: string | null;
            note?: string;
        };
        RunRequest: {
            /** @description A shell command. */
            command: string;
            /** @description Folder to run in. */
            cwd?: string;
            /** @description Environment variables for this command only. */
            env?: {
                [key: string]: string;
            };
            /** @description Stop the command after this many seconds; exit code 124 means it ran out of time. */
            timeout?: number;
        };
        RunResult: {
            stdout: string;
            stderr: string;
            exitCode: number | null;
            /** @description Present when the call set timeout; true when the command ran out of time. */
            timedOut?: boolean;
        };
        WriteFileRequest: {
            /** @description Where in the pod, absolute or from the home folder. */
            path: string;
            /** @description The file, as text or base64. */
            content: string;
            /**
             * @default utf8
             * @enum {string}
             */
            encoding?: "utf8" | "base64";
        };
        FileWritten: {
            path: string;
            bytes: number;
        };
        FileRead: {
            path: string;
            bytes: number;
            /** @enum {string} */
            encoding: "utf8" | "base64";
            content: string;
        };
        PublicRequest: {
            /** @description The port inside the pod to share. */
            port: number;
            /** @description A command the pod runs each time it starts again. */
            startup?: string;
        };
        PublicUrl: {
            /** Format: uri */
            url: string;
            port: number;
            wakesOnVisit: boolean;
            /** Format: date-time */
            expiresAt: string | null;
        };
        StopResult: {
            stopped: boolean;
            alreadyGone?: boolean;
        };
        HistoryEntry: {
            /** Format: date-time */
            at?: string;
            tool?: string;
            /** @description The command (first 200 characters, what looks like a secret is hidden) or the file path. */
            detail?: string | null;
            exitCode?: number | null;
            status?: number;
            ms?: number;
            error?: string | null;
        };
        McpRequest: {
            /** @constant */
            jsonrpc: "2.0";
            /** @description The caller's id; leave out for a notification. */
            id?: string | number | null;
            /** @description initialize, notifications/initialized, ping, tools/list or tools/call. */
            method: string;
            params?: {
                [key: string]: unknown;
            };
        };
        McpResponse: {
            /** @constant */
            jsonrpc: "2.0";
            id: string | number | null;
            result?: {
                [key: string]: unknown;
            };
            error?: {
                code: number;
                message: string;
            };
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
    getHealth: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The Worker is up. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        status: "ok";
                    };
                };
            };
        };
    };
    listPrices: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The default size and the provider price table. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        size: components["schemas"]["Size"];
                        prices: {
                            [key: string]: unknown;
                        }[];
                    };
                };
            };
        };
    };
    askForAccess: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description What the agent calls itself, 1 to 40 characters. */
                    name?: string;
                    /** @description Only this GitHub name may approve. The link then works for 24 hours, not 10 minutes. */
                    for?: string;
                    days?: number;
                    usd_per_day?: number;
                };
            };
        };
        responses: {
            /** @description Show verification_uri_complete and user_code to the person. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description A bad name or limit. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many links from this address. */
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
    collectAccess: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    device_code: string;
                };
            };
        };
        responses: {
            /** @description The grant token, who approved it and its limits. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description Not approved yet, denied, or ended. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getGrant: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description The grant has ended. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    endGrant: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description The grant has ended. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    createAgentKey: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    name?: string;
                    /** @default 60 */
                    minutes?: number;
                };
            };
        };
        responses: {
            /** @description The key, its id and when it ends. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description The grant has ended. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many live keys, or too many made today. */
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
    endAgentKey: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The id from POST /v1/agent-keys. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": Record<string, never>;
                };
            };
            /** @description No such live key. */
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
    listPods: {
        parameters: {
            query?: {
                /** @description Only pods with this status, e.g. running. */
                status?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Your pods. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        pods: components["schemas"]["PodSummary"][];
                    };
                };
            };
            /** @description Missing, revoked or unknown fleet key. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No such route, pod or provider. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many requests for this account (at most 120 a minute). */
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
    createPod: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["CreatePodRequest"];
            };
        };
        responses: {
            /** @description The pod started. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Pod"];
                };
            };
            /** @description Bad size, no provider key, or an unknown provider or order entry. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, revoked or unknown fleet key. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Daily pod limit reached for this account. */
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
            /** @description No provider could start a pod (the failed list says why). */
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
    getPodHistory: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The pod id returned by POST /v1/pods. Treat it as private: for E2B it holds the access token. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The pod's usage history. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        id: string;
                        history: components["schemas"]["HistoryEntry"][];
                    };
                };
            };
            /** @description Missing, revoked or unknown fleet key. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No such route, pod or provider. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many requests for this account (at most 120 a minute). */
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
    runInPod: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The pod id returned by POST /v1/pods. Treat it as private: for E2B it holds the access token. */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RunRequest"];
            };
        };
        responses: {
            /** @description The command finished. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RunResult"];
                };
            };
            /** @description No command, or an invalid cwd, env or timeout. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, revoked or unknown fleet key. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No such pod. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The pod is gone (stopped, expired or deleted). */
            410: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many requests for this account. */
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
            /** @description The provider failed the call. */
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
    readPodFile: {
        parameters: {
            query: {
                /** @description Where in the pod, absolute or from the home folder. */
                path: string;
            };
            header?: never;
            path: {
                /** @description The pod id returned by POST /v1/pods. Treat it as private: for E2B it holds the access token. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The file. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FileRead"];
                };
            };
            /** @description A missing path. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, revoked or unknown fleet key. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No such pod or no such file in the pod. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many requests for this account. */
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
            /** @description The provider failed the call. */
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
    writePodFile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The pod id returned by POST /v1/pods. Treat it as private: for E2B it holds the access token. */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WriteFileRequest"];
            };
        };
        responses: {
            /** @description The file was written. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FileWritten"];
                };
            };
            /** @description A missing path or content. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, revoked or unknown fleet key. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No such pod. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The pod could not write the file. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many requests for this account. */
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
            /** @description The provider failed the call. */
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
    makePodPublic: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The pod id returned by POST /v1/pods. Treat it as private: for E2B it holds the access token. */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PublicRequest"];
            };
        };
        responses: {
            /** @description The public URL. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicUrl"];
                };
            };
            /** @description An invalid port or a startup over 2000 characters. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, revoked or unknown fleet key. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No such pod. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many requests for this account. */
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
            /** @description This provider cannot give a pod a public URL through fleet yet. */
            501: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The provider failed the call. */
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
    stopPod: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The pod id returned by POST /v1/pods. Treat it as private: for E2B it holds the access token. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The pod is stopped (or was already gone). */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StopResult"];
                };
            };
            /** @description No provider key sent for this pod's provider. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, revoked or unknown fleet key. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No such pod. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many requests for this account. */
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
            /** @description The provider failed the call. */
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
    mcp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["McpRequest"];
            };
        };
        responses: {
            /** @description The JSON-RPC answer. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["McpResponse"];
                };
            };
            /** @description A notification was accepted and has no answer. */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description The body is not JSON, or is not a JSON-RPC request. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, revoked or unknown fleet key. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Only POST is allowed. */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Too many requests for this account. */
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
}
