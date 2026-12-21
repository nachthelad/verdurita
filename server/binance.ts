import axios from "axios";
import { API_URLS } from "@/constants";
async function fetchBinanceAdPrice(
  tradeType: "SELL" | "BUY",
): Promise<number | null> {
  const response = await axios.post(
    API_URLS.BINANCE_P2P,
    {
      fiat: "ARS",
      page: 1,
      rows: 10,
      tradeType,
      asset: "USDT",
      countries: [],
      additionalKycVerifyFilter: 0,
      classifies: ["mass", "profession", "fiat_trade"],
      filterType: "all",
      followed: false,
      payTypes: [],
      periods: [],
      proMerchantAds: false,
      publisherType: "merchant",
      shieldMerchantAds: false,
      tradedWith: false,
    },
    {
      headers: { "Content-Type": "application/json" },
      timeout: 5000,
    },
  );

  const ads: any[] = response.data?.data ?? [];
  const ad = ads.find((item) => !item.privilegeDesc);
  const price = parseFloat(ad?.adv?.price ?? "0");
  return Number.isFinite(price) && price > 0 ? price : null;
}

export async function fetchBinancePrices(): Promise<{
  compra: number | null;
  venta: number | null;
}> {
  const [compra, venta] = await Promise.all([
    fetchBinanceAdPrice("BUY").catch(() => null),
    fetchBinanceAdPrice("SELL").catch(() => null),
  ]);
  return { compra, venta };
}
