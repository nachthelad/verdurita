import type { Moneda } from "@/types/moneda";

const quoteOrder = [
  "Dólar Blue",
  "Dólar Oficial",
  "Dólar Tarjeta",
  "Dólar Bolsa",
  "Dólar Cripto",
  "Dólar Binance P2P",
  "Dólar CCL",
  "Dólar Mayorista",
  "Euro Blue",
  "Euro Oficial",
  "Real Brasileño",
];

const rank = (name: string) => {
  const index = quoteOrder.indexOf(name);
  return index < 0 ? quoteOrder.length : index;
};

export const compareQuotes = (left: Moneda, right: Moneda) =>
  rank(left.nombre) - rank(right.nombre);

export const roundQuote = (value: number) => Number(value.toFixed(2));

export function formatBinanceQuote(source: {
  compra?: number | null;
  venta?: number | null;
}): Moneda | undefined {
  const compra = source.compra ?? source.venta;
  const venta = source.venta ?? source.compra;
  if (
    typeof compra !== "number" ||
    !Number.isFinite(compra) ||
    compra <= 0 ||
    typeof venta !== "number" ||
    !Number.isFinite(venta) ||
    venta <= 0
  ) {
    return;
  }
  return {
    moneda: "USD",
    nombre: "Dólar Binance P2P",
    casa: "binance",
    compra: roundQuote(compra),
    venta: roundQuote(venta),
    promedio: roundQuote((compra + venta) / 2),
  };
}
