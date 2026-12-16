import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import SegmentedTabs from "..";

function Example() {
  const [value, setValue] = useState("quotes");
  return (
    <SegmentedTabs
      label="Vista principal"
      value={value}
      onChange={setValue}
      options={[
        { label: "Cotizaciones", value: "quotes", id: "quotes-tab", panelId: "quotes-panel" },
        { label: "Calculadora", value: "calculator", id: "calculator-tab", panelId: "calculator-panel" },
      ]}
    />
  );
}

test("selects exactly one tab and exposes panel relationships", () => {
  render(<Example />);
  const quotes = screen.getByRole("tab", { name: "Cotizaciones", selected: true });
  const calculator = screen.getByRole("tab", { name: "Calculadora", selected: false });
  expect(calculator.getAttribute("aria-controls")).toBe("calculator-panel");

  fireEvent.click(calculator);
  expect(screen.getAllByRole("tab", { selected: true })).toEqual([calculator]);

  fireEvent.click(quotes);
  expect(screen.getAllByRole("tab", { selected: true })).toEqual([quotes]);
});
