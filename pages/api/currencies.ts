import type { NextApiRequest, NextApiResponse } from "next";
import { rateLimit } from "@/utils/rateLimit";
import { fetchQuotes } from "@/server/quotes";
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  // Only allow GET requests
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Apply rate limiting
  if (!rateLimit(req, res)) {
    return;
  }

  try {
    const quotes = await fetchQuotes(req.query.includeBinance !== "0");
    // Set cache headers
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=300",
    );
    res.status(200).json(quotes);
  } catch (error) {
    console.error("Hubo un error al cargar los datos", error);
    res.status(500).json({ error: "Hubo un error al cargar los datos" });
  }
}
