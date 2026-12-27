/** Small fetch helper shared by the Champions data scripts. */
const USER_AGENT = "champions-data-builder";
const MAX_RETRIES = 5;

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Fetches a URL, retrying network errors, 429s and 5xx responses. */
export async function request(url, { method = "GET", retries = MAX_RETRIES } = {}) {
  let lastError;
  for (let attempt = 0; attempt < retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        method,
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(45_000),
      });
      if (response.status !== 429 && response.status < 500) return response;
      lastError = new Error(`${response.status} ${url}`);
      const retryAfter = Number(response.headers.get("retry-after"));
      await sleep(retryAfter > 0 ? retryAfter * 1000 + 500 : 700 * 2 ** attempt);
    } catch (error) {
      lastError = error;
      await sleep(700 * 2 ** attempt);
    }
  }
  throw lastError;
}

export async function fetchText(url) {
  const response = await request(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
}

export async function fetchJson(url) {
  return JSON.parse(await fetchText(url));
}

/** Runs `worker` over `items` with a fixed number of parallel workers. */
export async function mapPool(items, worker, concurrency = 12) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, run));
  return results;
}
