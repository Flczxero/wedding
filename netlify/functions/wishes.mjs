import { getStore } from "@netlify/blobs";

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers });
}

function cleanText(value, maxLength) {
  return String(value || "")
    .replace(/\s+/gu, " ")
    .trim()
    .slice(0, maxLength);
}

async function listWishes(store) {
  const { blobs } = await store.list({ prefix: "wish-" });
  const wishes = await Promise.all(
    blobs.map(async ({ key }) => {
      try {
        return await store.get(key, { type: "json", consistency: "strong" });
      } catch {
        return null;
      }
    }),
  );

  return wishes
    .filter(Boolean)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .slice(-80);
}

export default async (request) => {
  const store = getStore({ name: "wedding-wishes", consistency: "strong" });

  if (request.method === "GET") {
    return json({ wishes: await listWishes(store) });
  }

  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const name = cleanText(payload.name, 60);
  const wish = cleanText(payload.wish, 220);

  if (!name || !wish) {
    return json({ error: "Name and wish are required" }, 400);
  }

  const entry = {
    id: crypto.randomUUID(),
    name,
    wish,
    createdAt: new Date().toISOString(),
  };

  await store.set(`wish-${entry.createdAt}-${entry.id}.json`, JSON.stringify(entry));

  return json({ wish: entry }, 201);
};
