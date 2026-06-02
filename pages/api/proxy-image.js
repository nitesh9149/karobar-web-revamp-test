const ALLOWED_HOSTS = new Set([
  "karobarproduction.s3.amazonaws.com",
  "karobar-test.s3.amazonaws.com",
  "kwentapro.s3.ap-east-1.amazonaws.com",
  "mybisnis.s3.ap-southeast-3.amazonaws.com",
  "sokobook.s3.af-south-1.amazonaws.com",
  "media.revamp-beta.karobarapp.com",
  "revamp-beta.karobarapp.com",
  "revamp-migration.karobarapp.com",
]);

async function ProxyImageHandler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const { url } = req.query;
  if (typeof url !== "string" || !url) {
    return res.status(400).json({ message: "Missing url" });
  }

  let target;
  try {
    target = new URL(url);
  } catch {
    return res.status(400).json({ message: "Invalid url" });
  }

  if (target.protocol !== "https:" || !ALLOWED_HOSTS.has(target.hostname)) {
    return res.status(400).json({ message: "Host not allowed" });
  }

  try {
    const upstream = await fetch(target.toString(), { method: "GET" });
    if (!upstream.ok || !upstream.body) {
      return res
        .status(upstream.status || 502)
        .json({ message: "Upstream fetch failed" });
    }

    const contentType =
      upstream.headers.get("content-type") || "application/octet-stream";
    if (!contentType.startsWith("image/")) {
      return res.status(415).json({ message: "Not an image" });
    }

    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300");

    const buffer = Buffer.from(await upstream.arrayBuffer());
    return res.status(200).send(buffer);
  } catch {
    return res.status(502).json({ message: "Proxy fetch error" });
  }
}

export default ProxyImageHandler;
