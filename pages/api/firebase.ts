import type { NextApiRequest, NextApiResponse } from "next";

const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY || "";
const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "";
const FIREBASE_APP_ID = process.env.FIREBASE_APP_ID || "";
const PARAM_KEY = process.env.FIREBASE_PARAM_KEY || "";

const REMOTE_CONFIG_URL = `https://firebaseremoteconfig.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/namespaces/firebase:fetch?key=${FIREBASE_API_KEY}`;

async function fetchRemoteConfigValue(paramKey: string): Promise<string> {
  const response = await fetch(REMOTE_CONFIG_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ appId: FIREBASE_APP_ID, appInstanceId: "server" }),
  });

  if (!response.ok) {
    throw new Error(`Remote Config fetch failed: ${response.status}`);
  }

  const json = await response.json();
  const entries = (json.entries ?? {}) as Record<string, string>;
  return entries[paramKey] ?? "";
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const country =
    typeof req.query.country === "string"
      ? req.query.country.toLowerCase()
      : "default";

  try {
    const value = await fetchRemoteConfigValue(PARAM_KEY);

    let data: unknown;
    try {
      const parsed = JSON.parse(value);
      data = Array.isArray(parsed)
        ? (parsed.find(
            (item: { region?: string }) =>
              item.region?.toLowerCase() === country,
          ) ?? null)
        : parsed;
    } catch {
      data = value;
    }

    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=60");
    return res.status(200).json({ data });
  } catch {
    return res.status(500).json({ error: "Failed to fetch remote config" });
  }
}
