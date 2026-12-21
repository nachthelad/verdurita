import type { NextApiRequest, NextApiResponse } from "next";
import { recentHistory, argentinaDay, History } from "@/utils/quoteHistory";
let cache: { day: string; history: History; expires: number } | undefined;
export default async function history(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") return res.status(405).end();
  const day = argentinaDay();
  try {
    if (!cache || cache.day !== day || cache.expires < Date.now()) {
      const response = await fetch(
        "https://api.argentinadatos.com/v1/cotizaciones/dolares",
        { signal: AbortSignal.timeout(9000) },
      );
      if (!response.ok) throw new Error("History unavailable");
      const history = recentHistory(await response.json(), day);
      cache = { day, history, expires: Date.now() + 900000 };
    }
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=900, stale-while-revalidate=300",
    );
    return res.json(cache.history);
  } catch {
    return res.status(503).json({});
  }
}
