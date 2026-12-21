import axios from "axios";

import {
  compareQuotes,
  formatBinanceQuote,
  roundQuote,
} from "@/utils/currencyQuotes";

import { API_URLS } from "@/constants";
import { fetchBinancePrices } from "./binance";

const {
  DOLAR: API_DOLAR_URL,
  REAL: API_REAL_URL,
  EURO: API_EURO_URL,
} = API_URLS;

export async function fetchQuotes(includeBinance = false) {
  const [responseDolar, responseReal, responseEuro, binancePrice] =
    await Promise.all([
      axios.get(API_DOLAR_URL, { timeout: 3500 }),
      axios.get(API_REAL_URL, { timeout: 3500 }),
      axios.get(API_EURO_URL, { timeout: 3500 }),
      !includeBinance
        ? Promise.resolve(null)
        : fetchBinancePrices().catch(() => null),
    ]);

  // Procesamiento de datos con validación
  const datosDolar = responseDolar.data
    .filter(
      (d: any) =>
        d &&
        typeof d === "object" &&
        d.nombre &&
        typeof d.compra === "number" &&
        typeof d.venta === "number",
    )
    .map((d: any) => {
      let cleanName = String(d.nombre).replace(/[<>\"'&]/g, "");
      if (cleanName === "Contado con liquidación") {
        cleanName = "CCL";
      }
      return {
        moneda: "USD",
        nombre: `Dólar ${cleanName}`,
        casa: String(d.casa || "").replace(/[<>\"'&]/g, ""),
        compra: Number(d.compra) || 0,
        venta: Number(d.venta) || 0,
        promedio: (Number(d.compra) + Number(d.venta)) / 2 || 0,
      };
    });
  const datosReal = (
    Array.isArray(responseReal.data) ? responseReal.data : [responseReal.data]
  )
    .filter(
      (d: any) =>
        d &&
        typeof d === "object" &&
        typeof d.compra === "number" &&
        typeof d.venta === "number",
    )
    .map((d: any) => ({
      moneda: "BRL",
      nombre: "Real Brasileño",
      casa: String(d.casa || "").replace(/[<>\"'&]/g, ""),
      compra: Number(d.compra) || 0,
      venta: Number(d.venta) || 0,
      promedio: (Number(d.compra) + Number(d.venta)) / 2 || 0,
    }));

  // Validate Euro data before processing
  const euroData = responseEuro.data;
  if (!euroData?.oficial_euro || !euroData?.blue_euro) {
    throw new Error("Invalid Euro data received");
  }

  const datosEuroOficial = {
    moneda: "EUR",
    compra: Number(euroData.oficial_euro.value_buy) || 0,
    venta: Number(euroData.oficial_euro.value_sell) || 0,
    promedio:
      ((Number(euroData.oficial_euro.value_buy) || 0) +
        (Number(euroData.oficial_euro.value_sell) || 0)) /
      2,
    casa: "Euro",
    nombre: "Euro Oficial",
  };
  const datosEuroBlue = {
    moneda: "EUR",
    compra: Number(euroData.blue_euro.value_buy) || 0,
    venta: Number(euroData.blue_euro.value_sell) || 0,
    promedio:
      ((Number(euroData.blue_euro.value_buy) || 0) +
        (Number(euroData.blue_euro.value_sell) || 0)) /
      2,
    casa: "Euro",
    nombre: "Euro Blue",
  };

  const datosBinance = binancePrice
    ? formatBinanceQuote(binancePrice)
    : undefined;

  const datosProcesados = [
    ...datosDolar,
    ...datosReal,
    datosEuroOficial,
    datosEuroBlue,
  ]
    .filter(
      (moneda) =>
        moneda &&
        typeof moneda.compra === "number" &&
        typeof moneda.venta === "number",
    )
    .map((moneda) => ({
      ...moneda,
      promedio: roundQuote((moneda.compra + moneda.venta) / 2),
      compra: roundQuote(moneda.compra),
      venta: roundQuote(moneda.venta),
    }));

  const quotes = datosBinance
    ? [...datosProcesados, datosBinance]
    : datosProcesados;
  quotes.sort(compareQuotes);

  return quotes;
}

import type { ServerResponse } from "http";
import type { Moneda } from "@/types/moneda";

export type Snapshot = { initialQuotes: Moneda[]; consulted: string | null };

export async function snapshot(res: ServerResponse): Promise<Snapshot> {
  try {
    const initialQuotes = await fetchQuotes();
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=60",
    );
    return { initialQuotes, consulted: new Date().toISOString() };
  } catch {
    res.setHeader("Cache-Control", "private, no-store");
    return { initialQuotes: [], consulted: null };
  }
}
