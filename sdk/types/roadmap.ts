// Made by "bun run sdk" from the description in sdk/api/. Do not edit it.
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Tool: {
            id: string;
            name: string;
            /** @description The sign in the Lab. */
            sym: string;
            /** @description An entry of `cats` of its family. */
            cat: string;
            tagline: string;
            url: string;
            /** @description owner/name on GitHub. */
            repo?: string;
            /** @description A key of `rubric.licenses`. */
            license: string;
            /** @enum {string} */
            ring: "adopt" | "trial" | "assess" | "hold";
            /** @description The page behind the ring. */
            evidence: string;
            /** @description The ids of the checks for easy to use that it passes. */
            dx?: string[];
            /** @description The ids of the checks for big, real systems that it passes. */
            parity?: string[];
            note?: string;
            reference?: boolean;
        };
        Role: {
            id: string;
            name: string;
            group: string;
            what: string;
            day: string[];
            /** @description Ids of tools. */
            core: string[];
            /** @description Ids of tools. */
            daily: string[];
            /** @description Ids of tools. */
            nice: string[];
            /** @description Ids of tools. */
            key: string[];
            /** @description Ids of courses on learn.flisk.si, the one to start with first. */
            learn?: string[];
        };
        Skill: {
            id: string;
            name: string;
            /** @description owner/name on GitHub. */
            source: string;
            path: string;
            cat: string;
            what: string;
            license: string;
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
    getRoadmap: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description All data. The file is about 1 MB. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        families: {
                            id: string;
                            name: string;
                            color: string;
                            blurb: string;
                            cats: string[];
                        }[];
                        rubric: {
                            dx: {
                                title: string;
                                short: string;
                                low: string;
                                high: string;
                                explain: string;
                                criteria: {
                                    id: string;
                                    label: string;
                                    help: string;
                                }[];
                            };
                            parity: {
                                title: string;
                                short: string;
                                low: string;
                                high: string;
                                explain: string;
                                criteria: {
                                    id: string;
                                    label: string;
                                    help: string;
                                }[];
                            };
                            rings: {
                                id: string;
                                label: string;
                                help: string;
                            }[];
                            licenses: {
                                [key: string]: string;
                            };
                        };
                        /** @description The tools by the id of their family. */
                        tools: {
                            [key: string]: components["schemas"]["Tool"][];
                        };
                        /** @description The levels from beginner to platform architect, and the tracks through them. */
                        journeys: {
                            [key: string]: unknown;
                        } | null;
                        views: {
                            id: string;
                            name: string;
                            title: string;
                            blurb: string;
                            subtabs: string;
                        }[];
                        /** @description Which tools have a page on cmd.flisk.si. */
                        cmd: {
                            [key: string]: unknown;
                        } | null;
                        /** @description What GitHub said about each tool, by its id. */
                        github: {
                            [key: string]: {
                                stars: number;
                                archived: boolean;
                                pushed: string;
                                release: string | null;
                                version: string | null;
                            };
                        } | null;
                        github_fetched: string | null;
                        roles: {
                            groups: {
                                id: string;
                                name: string;
                                blurb: string;
                            }[];
                            /** @description Courses a role can point to: https://learn.flisk.si/courses/{id}. */
                            courses: {
                                id: string;
                                title: string;
                            }[];
                            roles: components["schemas"]["Role"][];
                        } | null;
                        /** @description What job ads ask for, per role and place. `counted` is our own count, `published` holds other people's, each with its page. */
                        market: {
                            counted: {
                                counted: string;
                                ads: number;
                                employers: number;
                                roles: {
                                    [key: string]: {
                                        [key: string]: {
                                            ads: number;
                                            employers: number;
                                            /** @description Skill to percent. */
                                            skills: {
                                                [key: string]: number;
                                            };
                                        };
                                    };
                                };
                                /** @description Role to the skill that picks its ads, for specialties that few titles name. */
                                names: {
                                    [key: string]: string;
                                };
                            };
                            published: {
                                places: {
                                    id: string;
                                    name: string;
                                }[];
                                least: number;
                                roles: {
                                    [key: string]: {
                                        [key: string]: {
                                            by: string;
                                            url: string;
                                            read: string;
                                            n: number;
                                            /** @enum {unknown} */
                                            unit: "ads" | "employers";
                                            about?: string;
                                            /** @description Skill to percent. */
                                            skills: {
                                                [key: string]: number;
                                            };
                                        };
                                    };
                                };
                                /** @description Role to which ads were counted, for specialties that few titles name. */
                                about: {
                                    [key: string]: string;
                                };
                            };
                            /** @description How a role card draws a skill from the ads: its color family, its logo file, or the catalogue tool that is the same thing. */
                            skills: {
                                [key: string]: {
                                    fam?: string;
                                    logo?: string;
                                    tool?: string;
                                };
                            };
                        };
                        skill_categories: {
                            id: string;
                            name: string;
                            blurb: string;
                        }[];
                        skills: components["schemas"]["Skill"][];
                        /** @description How the skills were tested, and the answers. */
                        skill_evals: {
                            [key: string]: unknown;
                        } | null;
                        /** @description Files in /assets/logos/. */
                        logos: string[];
                    };
                };
            };
        };
    };
}
