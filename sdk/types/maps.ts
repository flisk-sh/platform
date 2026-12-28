// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export interface paths {
    "/api/route": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Directions between two points */
        get: operations["getRoute"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/weather": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The weather of one day */
        get: operations["getWeather"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/dayout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Ideas for a day out near a place */
        get: operations["planDayOut"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * What people reported on the roads now
         * @description A report can only be sent from the map.
         */
        get: operations["listReports"];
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
        Step: {
            /** @description What to do, one sentence. */
            text: string;
            /** @description Metres until the next step. */
            distance: number;
            /** @description The kind of turn, as OSRM names it. */
            type: string;
            /** @description left, right, straight and so on. May be empty. */
            mod: string;
            lon: number;
            lat: number;
            /** @description The exit of a roundabout. */
            exit?: number;
            ferry?: boolean;
        };
        Way: {
            /** @description Metres. */
            distance: number;
            /** @description Seconds. */
            duration: number;
            geometry: {
                /** @enum {string} */
                type: "LineString";
                /** @description Pairs of lon, lat. */
                coordinates: number[][];
            };
            steps: components["schemas"]["Step"][];
            /** @description How many steps were left out of a very long trip. */
            stepsCut?: number;
        };
        Route: {
            /** @description Metres. */
            distance: number;
            /** @description Seconds. */
            duration: number;
            geometry: {
                /** @enum {string} */
                type: "LineString";
                /** @description Pairs of lon, lat. */
                coordinates: number[][];
            };
            steps: components["schemas"]["Step"][];
            /** @description How many steps were left out of a very long trip. */
            stepsCut?: number;
            /** @description Other ways. */
            alts?: components["schemas"]["Way"][];
        };
        Place: {
            name: string;
            kind: string;
            /** @description From the place you asked about. */
            km: number;
            /** @description indoor, outdoor or both. */
            setting: string;
            min_age: number;
            facts: string[];
            /** @description Why it does not fit, or a remark. */
            why?: string;
            town?: string;
            /** @description Opening hours as OpenStreetMap writes them. */
            hours?: string;
            note?: string;
            web?: string;
            lat: number;
            lon: number;
            map_url: string;
        };
        DayOut: {
            near: {
                name: string;
                lat: number;
                lon: number;
            };
            date: string;
            weather: {
                /** @enum {string} */
                weather: "sun" | "cloud" | "rain" | "unknown";
                /** @description true when you gave the weather. */
                picked?: boolean;
                rain?: number;
                tmax?: number;
            };
            group: {
                adults: number;
                kids: number[];
            };
            km: number;
            want: string[];
            indoor: boolean;
            /**
             * @description The second one means that only a few places by hand are known there.
             * @enum {string}
             */
            coverage: "built" | "hand-checked only";
            /** @description How many places fit. `places` may be shorter. */
            count: number;
            places: components["schemas"]["Place"][];
            left_out: components["schemas"]["Place"][];
            map_url: string;
            source: string;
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
    getRoute: {
        parameters: {
            query: {
                /**
                 * @description The start as lon,lat.
                 * @example 14.5058,46.0511
                 */
                from: string;
                /**
                 * @description The end as lon,lat.
                 * @example 14.5144,46.0569
                 */
                to: string;
                /** @description How you travel. */
                profile?: "car" | "bike" | "foot";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The best way, and for a trip under 300 km up to two others. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Route"];
                };
            };
            /** @description from or to is not lon,lat. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description There is no way between these points, or the service for routes did not answer. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The limit of the day is reached, for this address or for everybody. */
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
    getWeather: {
        parameters: {
            query: {
                /**
                 * @description Latitude.
                 * @example 46.05
                 */
                lat: number;
                /**
                 * @description Longitude.
                 * @example 14.5
                 */
                lon: number;
                /**
                 * @description YYYY-MM-DD.
                 * @example 2027-01-02
                 */
                date: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description unknown when the day is more than about two weeks ahead or the forecast did not answer. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        date: string;
                        /** @enum {string} */
                        weather: "sun" | "cloud" | "rain" | "unknown";
                        /** @description The chance of rain in percent. */
                        rain?: number;
                        /** @description The highest temperature in °C. */
                        tmax?: number;
                    };
                };
            };
            /** @description A value is missing or not valid. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The limit of the day is reached, for this address or for everybody. */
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
    planDayOut: {
        parameters: {
            query: {
                /**
                 * @description The name of a place, or lat,lon.
                 * @example Utrecht
                 */
                near: string;
                /** @description YYYY-MM-DD. Without it, today. */
                date?: string;
                /** @description 0 to 20. */
                adults?: number;
                /** @description The ages of the children, such as 3,7. */
                kids?: string;
                /** @description How far to go. */
                km?: number;
                /** @description Interests with commas between them, such as swimming,rides. A wrong one is answered with the list. */
                want?: string;
                /** @description Leave it out to use the forecast. */
                weather?: "sun" | "cloud" | "rain";
                /** @description 1 for indoor places only. */
                indoor?: string;
                /** @description 1 to 30. */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Places that fit the group and the weather, and what was left out and why. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DayOut"];
                };
            };
            /** @description The place was not found, or a value is not valid. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The limit of the day is reached, for this address or for everybody. */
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
    listReports: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The reports that still count. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        reports: {
                            id: string;
                            /** @enum {string} */
                            kind: "closed" | "blocked" | "works" | "accident";
                            lat: number;
                            lon: number;
                            /** @description When it was last seen, in milliseconds since 1970. */
                            at: number;
                            /** @description How many people reported it. */
                            n: number;
                        }[];
                        /** @description The name of each kind for people. */
                        kinds: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description The reports cannot be read now. */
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
