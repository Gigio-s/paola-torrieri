// Rilancia la pubblicazione alle 00:01 del 28 dicembre (ora italiana = 23:01 UTC del 27).
export default async () => {
  const url = process.env.BUILD_HOOK_URL;
  if (!url) return new Response("BUILD_HOOK_URL mancante", { status: 500 });
  await fetch(url, { method: "POST" });
  return new Response("ok");
};
export const config = { schedule: "1 23 27 12 *" };
