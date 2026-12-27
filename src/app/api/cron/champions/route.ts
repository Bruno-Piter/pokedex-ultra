/**
 * Called by the cron job in vercel.json on the 1st and the 16th. It asks Vercel
 * for a new deploy, whose build collects the Pokémon Champions data
 * (scripts/champions/refresh.mjs).
 *
 * Needs two environment variables: CRON_SECRET, which Vercel sends with its
 * cron requests, and DEPLOY_HOOK_URL, the address that starts the deploy.
 */
export async function GET(request: Request) {
  const { CRON_SECRET, DEPLOY_HOOK_URL } = process.env;
  if (!CRON_SECRET || request.headers.get("authorization") !== `Bearer ${CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!DEPLOY_HOOK_URL) {
    return new Response("DEPLOY_HOOK_URL is missing", { status: 500 });
  }
  const response = await fetch(DEPLOY_HOOK_URL, { method: "POST" });
  return response.ok
    ? new Response("Deploy requested")
    : new Response(`The deploy hook answered ${response.status}`, { status: 502 });
}
