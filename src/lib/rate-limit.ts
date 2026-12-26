/**
 * A sliding-window limit: per address per hour, and for everyone per day.
 *
 * The site is public and the model key is personal. The counter lives in process
 * memory, and a serverless host runs several copies, so this guards against abuse
 * rather than enforcing an exact quota.
 */

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const MAX_ADDRESSES = 2000;

export function createRateLimiter({
  perHour,
  perDay,
  now = Date.now,
}: {
  perHour: number;
  perDay: number;
  now?: () => number;
}): (address: string) => boolean {
  const byAddress = new Map<string, number[]>();
  let all: number[] = [];

  /** True when the call is allowed; an allowed call is counted. */
  return (address) => {
    const t = now();
    all = all.filter((x) => t - x < DAY_MS);
    const mine = (byAddress.get(address) ?? []).filter((x) => t - x < HOUR_MS);
    if (all.length >= perDay || mine.length >= perHour) return false;

    mine.push(t);
    all.push(t);
    // delete + set moves the address to the end, so the oldest are evicted first.
    byAddress.delete(address);
    byAddress.set(address, mine);
    const oldest = byAddress.keys().next().value;
    if (byAddress.size > MAX_ADDRESSES && oldest !== undefined) byAddress.delete(oldest);
    return true;
  };
}
