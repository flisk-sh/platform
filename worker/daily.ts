// How many new live checks everybody together may start in a day (docs/adr/0025), counted in one Durable Object: a date and a number,
// nothing about who or what. CHECK_LIMIT is for one address; this one holds over all of them.
interface State { storage: { get(key: string): Promise<unknown>; put(key: string, value: unknown): Promise<void> } }
export interface DailyObjects { idFromName(name: string): unknown; get(id: unknown): { fetch(url: string): Promise<Response> } }

export const CHECKS_A_DAY = 5000;

export class DailyChecks {
  private readonly storage: State['storage'];
  constructor(state: State) { this.storage = state.storage; }

  /** Counts one check. Answers {"wait": 0}, or the seconds until 00:00 UTC when the day is used up. */
  async fetch(): Promise<Response> {
    const now = Date.now();
    const day = new Date(now).toISOString().slice(0, 10);
    const kept = (await this.storage.get('today')) as { day: string; n: number } | undefined;
    const n = kept?.day === day ? kept.n : 0;
    if (n >= CHECKS_A_DAY) return Response.json({ wait: Math.ceil((Date.parse(`${day}T00:00:00Z`) + 86_400_000 - now) / 1000) });
    await this.storage.put('today', { day, n: n + 1 });
    if (n + 1 === CHECKS_A_DAY) console.error(`All ${CHECKS_A_DAY} new checks of ${day} are used up; more are refused until 00:00 UTC.`);
    return Response.json({ wait: 0 });
  }
}

/** Seconds to wait, or 0. A counter that fails or is slow lets the check go on: the limit per address still holds. */
export async function dayWait(objects: DailyObjects, patienceMs = 1000): Promise<number> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const res = await Promise.race([
      objects.get(objects.idFromName('checks')).fetch('https://daily/'),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), patienceMs); }),
    ]);
    const { wait } = await res.json() as { wait?: unknown };
    return typeof wait === 'number' ? wait : 0;
  } catch (error) {
    console.error(error);
    return 0;
  } finally {
    clearTimeout(timer);
  }
}
