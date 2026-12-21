import { useState, useEffect, useRef, useCallback } from "react";
import { Box, Typography, TextField, IconButton, Button } from "@mui/material";
import CurrencySelect from "./CurrencySelect";
import SegmentedTabs from "../SegmentedTabs";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import { useCurrencies } from "@/hooks/useCurrencies";
import {
  useInternationalRates,
  INTERNATIONAL_CURRENCIES,
} from "@/hooks/useInternationalRates";
import {
  convertLocalPivot,
  convertInternational,
  findLocalCurrency,
  DEFAULT_LOCAL_SOURCE,
  LOCAL_PESO,
} from "@/utils/currencyConversion";
import { format } from "numerable";
import { es } from "numerable/locale";
import { hapticFeedback } from "@/utils/haptics";

interface InternationalCalculatorProps {
  initialLocalSource?: string;
  initialLocalTarget?: string;
}

const InternationalCalculator = ({
  initialLocalSource = DEFAULT_LOCAL_SOURCE,
  initialLocalTarget = LOCAL_PESO,
}: InternationalCalculatorProps) => {
  const [mode, setMode] = useState<"local" | "international">("local");
  const {
    currencies: localCurrencies,
    isLoading: localLoading,
    error: localError,
  } = useCurrencies();

  // Local State
  const [localSource, setLocalSource] = useState(initialLocalSource);
  const [localTarget, setLocalTarget] = useState(initialLocalTarget);

  useEffect(() => {
    if (initialLocalSource) setLocalSource(initialLocalSource);
    if (initialLocalTarget) setLocalTarget(initialLocalTarget);
  }, [initialLocalSource, initialLocalTarget]);

  // International State
  const [intlSource, setIntlSource] = useState("USD");
  const [intlTarget, setIntlTarget] = useState("EUR");

  // Shared State
  const [amount, setAmount] = useState<string>("");
  const [keyboardInset, setKeyboardInset] = useState(0);
  const amountFocused = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const unobstructedViewport = useRef({ width: 0, height: 0 });
  const keyboardOpen = keyboardInset > 100;

  const keepResultVisible = useCallback(() => {
    if (!amountFocused.current) return;

    const viewport = window.visualViewport;
    const visibleBottom = viewport
      ? viewport.offsetTop + viewport.height
      : window.innerHeight;
    const inset = Math.max(
      0,
      window.innerHeight - visibleBottom,
      unobstructedViewport.current.height - visibleBottom,
    );
    setKeyboardInset(inset > 100 ? inset : 0);

    requestAnimationFrame(() => {
      if (!amountFocused.current) return;
      const resultBottom = resultRef.current?.getBoundingClientRect().bottom;
      if (resultBottom && resultBottom + 16 > visibleBottom) {
        const container =
          resultRef.current?.closest(".MuiDialog-paper") ?? window;
        container.scrollBy({
          top: resultBottom + 16 - visibleBottom,
          behavior: "auto",
        });
      }
    });
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport;
    unobstructedViewport.current = {
      width: window.innerWidth,
      height: window.innerHeight,
    };
    const handleWindowResize = () => {
      if (
        !amountFocused.current ||
        unobstructedViewport.current.width !== window.innerWidth
      ) {
        unobstructedViewport.current = {
          width: window.innerWidth,
          height: window.innerHeight,
        };
      }
      keepResultVisible();
    };
    viewport?.addEventListener("resize", keepResultVisible);
    viewport?.addEventListener("scroll", keepResultVisible);
    window.addEventListener("resize", handleWindowResize);

    return () => {
      viewport?.removeEventListener("resize", keepResultVisible);
      viewport?.removeEventListener("scroll", keepResultVisible);
      window.removeEventListener("resize", handleWindowResize);
    };
  }, [keepResultVisible]);

  // Fetch International Rates
  const {
    rates: intlRates,
    isLoading: intlLoading,
    error: intlError,
  } = useInternationalRates(intlSource);

  const numAmount = parseFloat(amount.replace(",", "."));
  const hasAmount = Number.isFinite(numAmount) && numAmount !== 0;
  const intlRate = intlRates[intlTarget];
  const hasIntlRate =
    typeof intlRate === "number" && Number.isFinite(intlRate) && intlRate > 0;
  const intlResult = !hasAmount
    ? null
    : intlSource === intlTarget
      ? numAmount
      : !intlError && !intlLoading && hasIntlRate
        ? convertInternational(numAmount, intlRate)
        : null;
  const localRate = (name: string) =>
    name === LOCAL_PESO
      ? 1
      : findLocalCurrency(name, localCurrencies)?.promedio;
  const sourceRate = localRate(localSource);
  const targetRate = localRate(localTarget);
  const validRate = (rate: number | undefined): rate is number =>
    typeof rate === "number" && Number.isFinite(rate) && rate > 0;
  const localResult = !hasAmount
    ? null
    : localSource === localTarget
      ? numAmount
      : validRate(sourceRate) && validRate(targetRate)
        ? convertLocalPivot(numAmount, sourceRate, targetRate)
        : null;
  const localStatus =
    hasAmount && localResult === null
      ? localLoading
        ? "Cargando cotización..."
        : localError
          ? "No se pudo cargar la cotización. Reintentá más tarde."
          : "Cotización no disponible para este par."
      : null;
  const displayedResult = mode === "international" ? intlResult : localResult;

  useEffect(() => {
    if (amountFocused.current) keepResultVisible();
  }, [amount, displayedResult, keepResultVisible]);
  const intlStatus =
    mode === "international" &&
    hasAmount &&
    intlSource !== intlTarget &&
    intlResult === null
      ? intlError
        ? "No se pudo cargar la cotización. Reintentá más tarde."
        : intlLoading
          ? "Cargando cotización..."
          : "Cotización no disponible para este par."
      : null;

  const formatCurrency = (val: number, symbol: string = "") => {
    return format(val, "0,0.00", { locale: es }) + " " + symbol;
  };

  const handleSwap = () => {
    hapticFeedback.medium();
    if (mode === "local") {
      setLocalSource(localTarget);
      setLocalTarget(localSource);
    } else {
      setIntlSource(intlTarget);
      setIntlTarget(intlSource);
    }
  };

  const handleModeChange = (newValue: "local" | "international") => {
    setMode(newValue);
  };

  const localOptions = [
    ...new Set([
      LOCAL_PESO,
      ...localCurrencies.map(({ nombre }) => nombre),
      localSource,
      localTarget,
    ]),
  ];
  const status = mode === "local" ? localStatus : intlStatus;
  const local = mode === "local";
  const options = local
    ? localOptions.map((value) => ({ value, label: value }))
    : INTERNATIONAL_CURRENCIES.map(({ code, name }) => ({
        value: code,
        label: name ? code + " · " + name : code,
      }));
  const source = local ? localSource : intlSource,
    target = local ? localTarget : intlTarget;
  const changeTarget = local ? setLocalTarget : setIntlTarget;
  function compare(value: string) {
    if (!hasAmount) return null;
    if (local) {
      const rate = localRate(value);
      return validRate(sourceRate) && validRate(rate)
        ? convertLocalPivot(numAmount, sourceRate, rate)
        : null;
    }
    return !intlError && !intlLoading && validRate(intlRates[value])
      ? convertInternational(numAmount, intlRates[value])
      : null;
  }
  const [expanded, setExpanded] = useState(false);
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr)",
        gap: keyboardOpen ? 0.5 : 1.2,
      }}
    >
      <SegmentedTabs
        label="Mercado de la calculadora"
        value={mode}
        onChange={handleModeChange}
        options={[
          { label: "Local", value: "local" },
          { label: "Internacional", value: "international" },
        ]}
      />
      <Box>
        <Typography variant="body2">Monto</Typography>
        <TextField
          fullWidth
          size="small"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0"
          inputProps={{
            inputMode: "decimal",
            "aria-label": "Monto a convertir",
          }}
          onFocus={() => {
            amountFocused.current = true;
            keepResultVisible();
          }}
          onBlur={() => {
            amountFocused.current = false;
            setKeyboardInset(0);
          }}
        />
      </Box>
      <Box>
        <Typography variant="body2">De</Typography>
        <CurrencySelect
          label="Moneda de origen"
          value={source}
          onChange={local ? setLocalSource : setIntlSource}
          options={options}
        />
      </Box>
      <Box>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Typography variant="body2">A</Typography>
          <IconButton
            size="small"
            aria-label="Intercambiar monedas"
            onClick={handleSwap}
            sx={{
              background: "#ffcb39",
              color: "#003d31",
              px: 1.5,
              mb: 0.4,
              borderRadius: "24px 6px",
              "&:hover": { background: "#ffdc71" },
            }}
          >
            <SwapVertIcon />
          </IconButton>
        </Box>
        <CurrencySelect
          label="Moneda de destino"
          value={target}
          onChange={changeTarget}
          options={options}
        />
      </Box>
      <Box
        ref={resultRef}
        aria-live="polite"
        sx={{
          background: "#ffedac",
          color: "#003d31",
          p: 1.5,
          borderRadius: "22px 6px",
          overflowWrap: "anywhere",
        }}
      >
        <Typography variant="caption">Es igual a</Typography>
        <Box sx={{ font: "bold 24px Arial" }}>
          <span>
            {displayedResult !== null ? formatCurrency(displayedResult) : "—"}
          </span>{" "}
          {target === LOCAL_PESO ? "ARS" : target}
        </Box>
        {status && (
          <Typography role="status" variant="body2">
            {status}
          </Typography>
        )}
      </Box>
      {local && (
        <Typography variant="caption">
          Promedio entre compra y venta.
        </Typography>
      )}
      <Button aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? "Ocultar comparación" : "Comparar con todas las monedas"}
      </Button>
      {expanded &&
        options
          .filter((o) => o.value !== source)
          .map(({ value, label }) => {
            const result = compare(value);
            return (
              <Button
                key={value}
                sx={{
                  justifyContent: "space-between",
                  gap: 1,
                  textAlign: "left",
                  borderRadius: 1,
                  overflowWrap: "anywhere",
                }}
                onClick={() => {
                  changeTarget(value);
                  setExpanded(false);
                  resultRef.current?.scrollIntoView?.({ block: "nearest" });
                }}
              >
                {label}
                <b>{result === null ? "—" : formatCurrency(result)}</b>
              </Button>
            );
          })}
    </Box>
  );
};
export default InternationalCalculator;
