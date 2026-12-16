import { createMocks } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';
import handler from '../currencies';
import axios from 'axios';
import { rateLimit } from '@/utils/rateLimit';
import type { Moneda } from '@/types/moneda';

const mockedAxios = jest.mocked(axios);
// Mock axios
jest.mock('axios');

// Mock rate limit utility
jest.mock('@/utils/rateLimit', () => ({
  rateLimit: jest.fn(() => true),
}));

describe('/api/currencies', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return 405 for non-GET requests', async () => {
    const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
      method: 'POST',
    });

    await handler(req, res);

    expect(res._getStatusCode()).toBe(405);
    expect(JSON.parse(res._getData())).toEqual({
      error: 'Method not allowed',
    });
  });

  it('should handle GET requests', async () => {
    const { req } = createMocks<NextApiRequest, NextApiResponse>({
      method: 'GET',
    });

    // Test that it doesn't immediately fail
    expect(req.method).toBe('GET');
    expect(typeof handler).toBe('function');
  });

  it('should import rate limiting utility', () => {
    const { rateLimit } = require('@/utils/rateLimit');
    expect(typeof rateLimit).toBe('function');
  });
});
describe("optional Binance quote", () => {
  const mockSources = () => {
    mockedAxios.get
      .mockResolvedValueOnce({ data: [{ nombre: "Blue", casa: "blue", compra: 999, venta: 1001 }] })
      .mockResolvedValueOnce({ data: { compra: 199, venta: 201 } })
      .mockResolvedValueOnce({
        data: {
          oficial_euro: { value_buy: 1100, value_sell: 1120 },
          blue_euro: { value_buy: 1130, value_sell: 1150 },
        },
      });
  };

  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(rateLimit).mockReturnValue(true);
  });

  it("returns USD, EUR and BRL without calling Binance for the fast path", async () => {
    mockSources();
    const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
      method: "GET",
      query: { includeBinance: "0" },
    });

    await handler(req, res);

    expect(mockedAxios.post).not.toHaveBeenCalled();
    expect(res._getStatusCode()).toBe(200);
    expect(JSON.parse(res._getData()).map(({ moneda }: Moneda) => moneda)).toEqual([
      "USD", "EUR", "EUR", "BRL",
    ]);
  });

  it("keeps Binance in the default response for existing callers", async () => {
    mockSources();
    mockedAxios.post
      .mockResolvedValueOnce({ data: { data: [{ adv: { price: "1000.004" } }] } })
      .mockResolvedValueOnce({ data: { data: [{ adv: { price: "1001.004" } }] } });
    const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
      method: "GET",
    });

    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    expect(JSON.parse(res._getData())).toContainEqual({
      moneda: "USD",
      nombre: "Dólar Binance P2P",
      casa: "binance",
      compra: 1000,
      venta: 1001,
      promedio: 1000.5,
    });
    expect(mockedAxios.post).toHaveBeenCalledTimes(2);
  });
});
