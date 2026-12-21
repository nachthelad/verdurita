import type { NextApiRequest, NextApiResponse } from "next";
import { fetchBinancePrices } from "@/server/binance";
import { rateLimit } from "@/utils/rateLimit";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!rateLimit(req, res)) {
    return;
  }

  try {
    const prices = await fetchBinancePrices();
    if (!prices.compra && !prices.venta) {
      return res.status(502).json({ error: "No data" });
    }

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=600",
    );
    res.status(200).json({ ...prices, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("Error fetching Binance P2P rate", error);
    res.status(502).json({ error: "Failed" });
  }
}
