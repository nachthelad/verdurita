import { useState, useEffect, useRef, useCallback } from "react";
import {
  Box,
  Typography,
  Paper,
  MenuItem,
  TextField,
  Grid,
  IconButton,
} from "@mui/material";
import SegmentedTabs from "../SegmentedTabs";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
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
import { useTheme } from "@mui/material";

interface InternationalCalculatorProps {
  initialLocalSource?: string;
  initialLocalTarget?: string;
}

const InternationalCalculator = ({
  initialLocalSource = DEFAULT_LOCAL_SOURCE,
  initialLocalTarget = LOCAL_PESO,
}: InternationalCalculatorProps) => {
  const theme = useTheme();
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
        window.scrollBy({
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
    setAmount("");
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
  const currencyFieldStyle = {
    width: "40%",
    minWidth: 0,
    "& .MuiSelect-select.MuiSelect-select.MuiSelect-select": {
      fontSize: { xs: "0.875rem", sm: "1rem" },
      lineHeight: 1.3,
      whiteSpace: "normal",
      overflowWrap: "anywhere",
    },
  } as const;

  return (
    <Paper
      elevation={0}
      sx={{
        padding: keyboardOpen ? 2 : { xs: 2.5, md: 4 },
        maxWidth: 600,
        width: "100%",
        margin: "auto",
        borderRadius: 4,
        background: "background.paper",
        border: "1px solid",
        borderColor: "divider",
        mb: keyboardInset > 0 ? `${keyboardInset + 24}px` : undefined,
      }}
    >
      {/* Toggle Mode */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          mb: keyboardOpen ? 1.5 : 4,
        }}
      >
        <SegmentedTabs
          label="Mercado de la calculadora"
          value={mode}
          onChange={handleModeChange}
          options={[
            { label: "Mercado Local", value: "local" },
            { label: "Internacional", value: "international" },
          ]}
        />
      </Box>

      <Grid container spacing={keyboardOpen ? 1.5 : 3} alignItems="center">
        {/* Row 1: Amount Input (Hero) */}
        <Grid item xs={12}>
          <TextField
            fullWidth
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onFocus={() => {
              amountFocused.current = true;
              keepResultVisible();
            }}
            onBlur={() => {
              amountFocused.current = false;
              setKeyboardInset(0);
            }}
            placeholder="0"
            variant="standard"
            InputProps={{
              disableUnderline: true,
              style: {
                fontSize: keyboardOpen ? "3rem" : "4rem",
                fontWeight: 700,
                textAlign: "center",
                color: theme.palette.primary.main,
              },
            }}
            inputProps={{
              style: { textAlign: "center" }, // Ensure placeholder is centered too
              inputMode: "decimal",
              "aria-label": "Monto a convertir",
            }}
          />
          <Typography align="center" variant="subtitle2" color="text.secondary">
            Ingrese monto
          </Typography>
        </Grid>

        {/* Row 2: Selectors */}
        <Grid item xs={12} sx={{ mt: keyboardOpen ? 0 : 2 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "background.default",
              p: 2,
              borderRadius: 3,
            }}
          >
            {/* Source */}
            <TextField
              select
              variant="standard"
              value={mode === "local" ? localSource : intlSource}
              onChange={(e) =>
                mode === "local"
                  ? setLocalSource(e.target.value)
                  : setIntlSource(e.target.value)
              }
              InputProps={{
                disableUnderline: true,
                style: { fontWeight: 600 },
              }}
              sx={currencyFieldStyle}
              inputProps={{ "aria-label": "Moneda de origen" }}
            >
              {mode === "local"
                ? localOptions.map((name) => (
                    <MenuItem key={name} value={name}>
                      {name}
                    </MenuItem>
                  ))
                : INTERNATIONAL_CURRENCIES.map((c) => (
                    <MenuItem key={c.code} value={c.code}>
                      {c.code}
                    </MenuItem>
                  ))}
            </TextField>

            <IconButton
              aria-label="Intercambiar monedas"
              onClick={handleSwap}
              sx={{ background: "background.paper", boxShadow: 1 }}
            >
              <SwapHorizIcon color="primary" />
            </IconButton>

            {/* Target */}
            <TextField
              select
              variant="standard"
              value={mode === "local" ? localTarget : intlTarget}
              onChange={(e) =>
                mode === "local"
                  ? setLocalTarget(e.target.value)
                  : setIntlTarget(e.target.value)
              }
              InputProps={{
                disableUnderline: true,
                style: { fontWeight: 600, textAlign: "right" },
              }}
              sx={currencyFieldStyle}
              inputProps={{
                "aria-label": "Moneda de destino",
                style: { textAlign: "right" },
              }}
            >
              {mode === "local"
                ? localOptions.map((name) => (
                    <MenuItem key={name} value={name}>
                      {name}
                    </MenuItem>
                  ))
                : INTERNATIONAL_CURRENCIES.map((c) => (
                    <MenuItem key={c.code} value={c.code}>
                      {c.code}
                    </MenuItem>
                  ))}
            </TextField>
          </Box>
        </Grid>

        {/* Row 3: Result */}
        <Grid
          item
          xs={12}
          ref={resultRef}
          sx={{ textAlign: "center", mt: keyboardOpen ? 1 : 4 }}
        >
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Es igual a
          </Typography>
          <Typography
            variant="h2"
            sx={{ fontWeight: 800, color: theme.palette.secondary.main }} // Use secondary/accent for result
          >
            {displayedResult !== null ? formatCurrency(displayedResult) : "---"}
          </Typography>
          {status && (
            <Typography role="status" variant="body2" color="text.secondary">
              {status}
            </Typography>
          )}
          {mode === "local" && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mt: 1 }}
            >
              Base: Promedio Informal
            </Typography>
          )}
        </Grid>
      </Grid>
    </Paper>
  );
};

export default InternationalCalculator;
