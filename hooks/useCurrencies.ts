import { useCallback, useMemo } from "react";
import useSWR from "swr";
import axios from "axios";
import { Moneda } from "@/types/moneda";
import { defaultResults } from "@/constants/defaultResults";
import { compareQuotes, formatBinanceQuote } from "@/utils/currencyQuotes";

const fetchQuotes = async (url: string): Promise<Moneda[]> => {
  const { data } = await axios.get<unknown>(url);
  if (!Array.isArray(data)) throw new Error("Invalid quotes response");
  return data;
};

const fetchBinance = async (url: string): Promise<Moneda> => {
  const { data } = await axios.get(url);
  const quote = data ? formatBinanceQuote(data) : undefined;
  if (!quote) throw new Error("Invalid Binance quote");
  return quote;
};

const swrOptions = {
  refreshInterval: 30000,
  revalidateOnFocus: true,
  revalidateOnReconnect: true,
  dedupingInterval: 5000,
  errorRetryCount: 3,
};

const fallbackQuotes = defaultResults.filter(({ casa }) => casa !== "binance");

export function useCurrencies(initialQuotes?: Moneda[]) {
  const { data, error, isLoading, mutate } = useSWR<Moneda[]>(
    "/api/currencies?includeBinance=0",
    fetchQuotes,
    {
      ...swrOptions,
      fallbackData: initialQuotes?.length ? initialQuotes : fallbackQuotes,
    },
  );
  const { data: binance, mutate: mutateBinance } = useSWR(
    "/api/binance-rate",
    fetchBinance,
    swrOptions,
  );

  const currencies = useMemo(() => {
    const base = data ?? fallbackQuotes;
    return binance ? [...base, binance].sort(compareQuotes) : base;
  }, [data, binance]);

  const refresh = useCallback(
    () => Promise.allSettled([mutate(), mutateBinance()]),
    [mutate, mutateBinance],
  );

  return { currencies, isLoading, error, refresh };
}
