import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { SWRConfig } from "swr";
import axios from "axios";
import { useCurrencies } from "../useCurrencies";

jest.mock("axios");

const get = jest.mocked(axios.get);
const blue = { moneda: "USD", nombre: "Dólar Blue", casa: "blue", venta: 1001 };
const wrapper = ({ children }: { children: ReactNode }) => (
  <SWRConfig value={{ provider: () => new Map() }}>{children}</SWRConfig>
);

beforeEach(() => get.mockReset());

it("exposes the main quotes before a slow Binance response and adds Binance later", async () => {
  let finishBinance!: (value: { data: { venta: number } }) => void;
  const binance = new Promise<{ data: { venta: number } }>((resolve) => {
    finishBinance = resolve;
  });
  get.mockImplementation((url) =>
    url === "/api/binance-rate" ? binance : Promise.resolve({ data: [blue] }),
  );

  const { result } = renderHook(useCurrencies, { wrapper });

  await waitFor(() => expect(result.current.isLoading).toBe(false));
  expect(result.current.currencies).toEqual([blue]);
  expect(get).toHaveBeenCalledWith("/api/currencies?includeBinance=0");

  await act(async () => finishBinance({ data: { venta: 1100 } }));
  await waitFor(() => expect(result.current.currencies).toHaveLength(2));
  expect(result.current.currencies[1]).toMatchObject({
    nombre: "Dólar Binance P2P",
    compra: 1100,
    venta: 1100,
    promedio: 1100,
  });
});

it("keeps the main quotes visible if Binance fails", async () => {
  get.mockImplementation((url) =>
    url === "/api/binance-rate"
      ? Promise.reject(new Error("Provider unavailable"))
      : Promise.resolve({ data: [blue] }),
  );
  const { result } = renderHook(useCurrencies, { wrapper });

  await waitFor(() => expect(result.current.isLoading).toBe(false));
  expect(result.current.error).toBeUndefined();
  expect(result.current.currencies).toEqual([blue]);
});
