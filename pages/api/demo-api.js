import { sleep } from "@/utils";

export default async function DemoController(req, res) {
  const query = req.query;
  const limit = +query.limit;
  const offset = +query.offset;

  if (req.method === "GET") {
    const rows = new Array(limit)
      .fill(0)
      .map((e, i) => `Async loaded row #${i + offset * limit}`);

    await sleep(5000);
    return res.status(200).json({ rows, nextOffset: offset + 1 });
  }
}
