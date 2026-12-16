import { isLocalApi, isLocalHomeNavigation } from "../policy";

const context = (
  path: string,
  sameOrigin = true,
  mode: RequestMode = "navigate",
) => ({
  sameOrigin,
  request: { mode },
  url: new URL(path, "https://verdurita.test"),
});

it.each(["/api/currencies?includeBinance=0", "/api/binance-rate", "/api/international-rates?base=USD"])(
  "never sends a rate endpoint to the offline shell cache: %s",
  (url) => {
    expect(isLocalApi(context(url))).toBe(true);
    expect(isLocalHomeNavigation(context(url))).toBe(false);
  },
);

it("only caches same-origin visits to the homepage", () => {
  expect(isLocalHomeNavigation(context("/"))).toBe(true);
  expect(isLocalHomeNavigation(context("/", false))).toBe(false);
  expect(isLocalHomeNavigation(context("/", true, "cors"))).toBe(false);
  expect(isLocalHomeNavigation(context("/not-the-homepage"))).toBe(false);
});
