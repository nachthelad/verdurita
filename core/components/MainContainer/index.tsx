import Image from "next/image";
import useSWR from "swr";
import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogTitle, IconButton, useMediaQuery } from "@mui/material";
import Close from "@mui/icons-material/Close";
import Tune from "@mui/icons-material/Tune";
import LightMode from "@mui/icons-material/LightMode";
import DarkMode from "@mui/icons-material/DarkMode";
import QuoteOrganizer from "../QuoteOrganizer";
import InternationalCalculator from "../InternationalCalculator";
import Footer from "../Footer";
import RefreshPrompt from "../RefreshPrompt";
import { useThemeMode } from "@/contexts/ThemeContext";
import { useQuoteLayout } from "@/hooks/useQuoteLayout";
import { DEFAULT_LOCAL_SOURCE } from "@/utils/currencyConversion";
import { History, argentinaDay, series } from "@/utils/quoteHistory";
import { Moneda } from "@/types/moneda";
import Trend from "./Trend";
import GuideLinks from "./GuideLinks";
import s from "./home.module.css";

const price = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const favoriteKey = "verdurita.favorites";
export default function MainContainer({
  resultadosFiltrados,
  loadingData,
  refreshData,
  error,
}: {
  resultadosFiltrados: Moneda[];
  loadingData: boolean;
  refreshData: () => void;
  error: boolean;
}) {
  const isMobile = useMediaQuery("(max-width:700px)");
  const { mode, toggleTheme } = useThemeMode();
  const [source, setSource] = useState<string | null>(null);
  const [filter, setFilter] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([DEFAULT_LOCAL_SOURCE]);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(favoriteKey) ?? "null");
      if (Array.isArray(saved))
        setFavorites(saved.filter((x) => typeof x === "string"));
    } catch {
      /* Use defaults when storage is unavailable. */
    }
  }, []);
  function toggle(name: string) {
    const next = favorites.includes(name)
      ? favorites.filter((n) => n !== name)
      : [...favorites, name];
    setFavorites(next);
    try {
      localStorage.setItem(favoriteKey, JSON.stringify(next));
    } catch {
      /* Keep in memory. */
    }
  }
  const { data: history } = useSWR<History>(
    "/api/history",
    async (url) => (await axios.get(url)).data,
    { refreshInterval: 900000, errorRetryCount: 1 },
  );
  const today = argentinaDay();
  const [organizerOpen, setOrganizerOpen] = useState(false);
  const quoteNames = useMemo(
    () => resultadosFiltrados.map((moneda) => moneda.nombre),
    [resultadosFiltrados],
  );
  const { visible, hidden, reorder, hide, show, reset } =
    useQuoteLayout(quoteNames);
  const visibleQuotes = useMemo(() => {
    const byName = new Map(
      resultadosFiltrados.map((moneda) => [moneda.nombre, moneda]),
    );
    return visible
      .map((name) => byName.get(name))
      .filter((moneda): moneda is Moneda => !!moneda);
  }, [resultadosFiltrados, visible]);

  const quotes = visibleQuotes.filter(
    (q) =>
      [
        true,
        q.moneda === "USD",
        q.moneda !== "USD",
        favorites.includes(q.nombre),
      ][filter],
  );
  return (
    <div className={s.page} data-mode={mode}>
      <header className={s.header}>
        <div className={s.bar}>
          <h1>
            <Image
              src="/verdurita.svg"
              alt=""
              width={42}
              height={42}
              priority
            />
            verdurita
            <span className={s.context}>
              {" "}
              — Dólar, euro y real hoy en Argentina
            </span>
          </h1>
          <button
            className={s.calc}
            onClick={() => setSource(DEFAULT_LOCAL_SOURCE)}
          >
            Calculadora
          </button>
        </div>
      </header>
      <main className={s.main}>
        <RefreshPrompt refreshData={refreshData} isLoading={loadingData} />
        <div className={s.toolbar}>
          <div className={s.filters}>
            {["Todas", "Dólares", "Otras", "★ Favoritas"].map((f, i) => (
              <button
                key={f}
                aria-pressed={filter === i}
                onClick={() => setFilter(i)}
              >
                {f}
              </button>
            ))}
          </div>
          <div className={s.tools}>
            <IconButton
              aria-label="Organizar cotizaciones"
              onClick={() => setOrganizerOpen(true)}
              color="inherit"
            >
              <Tune />
            </IconButton>
            <IconButton
              aria-label="Cambiar tema"
              color="inherit"
              onClick={toggleTheme}
            >
              {mode === "dark" ? <LightMode /> : <DarkMode />}
            </IconButton>
          </div>
        </div>
        {error && (
          <p role="alert">
            No se pudieron actualizar las cotizaciones.{" "}
            <button onClick={refreshData}>Reintentar</button>
          </p>
        )}
        <div className={s.grid}>
          {quotes.map((q) => {
            const active = favorites.includes(q.nombre);
            const points =
              q.moneda === "USD" && !error
                ? series(history?.[q.casa], q.venta, 365, today)
                : [];
            return (
              <article key={q.nombre} className={s.card} data-active={active}>
                <button
                  className={s.body}
                  onClick={() => setSource(q.nombre)}
                  aria-label={"Calcular con " + q.nombre}
                >
                  <span className={s.name}>{q.nombre}</span>
                  <span className={s.prices}>
                    {(["compra", "venta"] as const).map((k) => {
                      const value = q[k],
                        [integer, decimal] =
                          value && value > 0
                            ? price.format(value).split(",")
                            : [];
                      return (
                        <span key={k}>
                          <small>{k === "compra" ? "Compra" : "Venta"}</small>
                          <b>
                            {integer ? (
                              <>
                                ${integer}
                                <i>,{decimal}</i>
                              </>
                            ) : (
                              "—"
                            )}
                          </b>
                        </span>
                      );
                    })}
                  </span>
                </button>
                <button
                  className={s.star}
                  aria-label={"Favorita " + q.nombre}
                  aria-pressed={active}
                  onClick={() => toggle(q.nombre)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2 15 8.5 22 9.3 17 14.3 18.4 21.5 12 18 5.6 21.5 7 14.3 2 9.3 9 8.5Z" />
                  </svg>
                </button>
                {points.length > 0 && <Trend points={points} name={q.nombre} />}
              </article>
            );
          })}
        </div>
        {!quotes.length && (
          <p>
            {filter === 3
              ? "Marcá la estrella de una cotización visible para verla acá."
              : "No hay cotizaciones visibles. Podés mostrarlas desde Organizar cotizaciones."}
          </p>
        )}
        <GuideLinks />
        <details>
          <summary>¿Cómo leer las cotizaciones?</summary>
          <p>
            Los precios están en pesos argentinos por unidad. Si vendés moneda
            extranjera, mirá la compra. Si querés comprar, mirá la venta. Tocá
            una tarjeta para calcular otro monto.
          </p>
          <p>
            La variación diaria compara la venta actual con el último día
            disponible. El gráfico muestra la última semana. Tocá el gráfico
            para cambiar de período.
          </p>
          <p>
            Fuentes: DolarApi para dólar y real, Bluelytics para euro, Binance
            P2P para USDT y ArgentinaDatos para el historial. Los precios son
            orientativos.
          </p>
        </details>
        <QuoteOrganizer
          open={organizerOpen}
          isMobile={isMobile}
          visible={visible}
          hidden={hidden}
          onClose={() => setOrganizerOpen(false)}
          onReorder={reorder}
          onHide={hide}
          onShow={show}
          onReset={reset}
        />
        <Dialog
          open={!!source}
          onClose={() => setSource(null)}
          aria-labelledby="calculator-title"
          PaperProps={{
            sx: {
              width: 470,
              m: 1.5,
              maxWidth: "96%",
              borderRadius: "24px",
              p: 2.5,
            },
          }}
        >
          <DialogTitle
            id="calculator-title"
            sx={{
              p: 0,
              mb: 1,
              font: "italic 900 26px Arial",
              letterSpacing: "-1px",
            }}
          >
            Calculadora
            <IconButton
              aria-label="Cerrar"
              sx={{ float: "right" }}
              onClick={() => setSource(null)}
            >
              <Close />
            </IconButton>
          </DialogTitle>
          {source && <InternationalCalculator initialLocalSource={source} />}
        </Dialog>
      </main>
      <Footer />
    </div>
  );
}
