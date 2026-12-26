// Rilancia la pubblicazione alle 00:01 del 5 gennaio (ora italiana = 23:01 UTC del 4).
export default async () => {
  const url = process.env.BUILD_HOOK_URL;
  if (!url) return new Response("BUILD_HOOK_URL mancante", { status: 500 });
  await fetch(url, { method: "POST" });
  return new Response("ok");
};
export const config = { schedule: "1 23 4 1 *" };
