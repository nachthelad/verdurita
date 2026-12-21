import { fireEvent, render, screen } from "@testing-library/react";
import type { Moneda } from "@/types/moneda";
import InternationalCalculator from "../index";

let mockCurrencies: Moneda[];
let mockIsLoading: boolean;

jest.mock("@/hooks/useCurrencies", () => ({
  useCurrencies: () => ({
    currencies: mockCurrencies,
    isLoading: mockIsLoading,
  }),
}));

jest.mock("@/hooks/useInternationalRates", () => ({
  useInternationalRates: () => ({ rates: {} }),
  INTERNATIONAL_CURRENCIES: [],
}));

beforeEach(() => {
  mockCurrencies = [];
  mockIsLoading = true;
});

const blue = { nombre: "Dólar Blue", casa: "blue", moneda: "USD", promedio: 1700 };
const euro = { nombre: "Euro Blue", casa: "Euro", moneda: "EUR", promedio: 2000 };
const selectors = () => screen.getAllByRole("combobox");
const typeAmount = (amount: string) =>
  fireEvent.change(screen.getByRole("textbox", { name: "Monto a convertir" }), {
    target: { value: amount },
  });

it("opens with Dólar Blue and pesos before rates arrive, then uses the real rate", () => {
  const { rerender } = render(<InternationalCalculator />);
  expect(selectors()[0]).toHaveTextContent("Dólar Blue");
  expect(selectors()[1]).toHaveTextContent("Peso Argentino");
  typeAmount("100");
  expect(screen.getByRole("status")).toHaveTextContent("Cargando cotización");
  expect(screen.queryByText("0,00")).not.toBeInTheDocument();

  mockCurrencies = [blue, euro];
  mockIsLoading = false;
  rerender(<InternationalCalculator />);
  expect(screen.getByText("170.000,00")).toBeInTheDocument();

  fireEvent.mouseDown(selectors()[0]);
  fireEvent.click(screen.getByRole("option", { name: "Euro Blue" }));
  expect(selectors()[0]).toHaveTextContent("Euro Blue");
  expect(screen.getByText("200.000,00")).toBeInTheDocument();
});

it("honors the source selected from a quote card", () => {
  mockCurrencies = [blue, euro];
  mockIsLoading = false;
  render(<InternationalCalculator initialLocalSource="Euro Blue" />);
  expect(selectors()[0]).toHaveTextContent("Euro Blue");
  expect(selectors()[1]).toHaveTextContent("Peso Argentino");
  typeAmount("10");
  expect(screen.getByText("20.000,00")).toBeInTheDocument();
});
it("compares the same amount and lets the user pick a target",()=>{
mockCurrencies=[blue,euro]
mockIsLoading=false
render(<InternationalCalculator/>)
typeAmount("100")
fireEvent.click(screen.getByRole("button",{name:"Comparar con todas las monedas"}))
fireEvent.click(screen.getByRole("button",{name:/Euro Blue.*85,00/}))
expect(selectors()[1]).toHaveTextContent("Euro Blue")
expect(screen.getByText("85,00")).toBeInTheDocument()
})
