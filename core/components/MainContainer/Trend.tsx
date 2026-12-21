import { useState } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton } from "@mui/material";
import Close from "@mui/icons-material/Close";
import { HistoryPoint } from "@/utils/quoteHistory";
import styles from "./home.module.css";
function Chart({
  points,
  large = false,
}: {
  points: HistoryPoint[];
  large?: boolean;
}) {
  const values = points.map((p) => p.venta),
    min = Math.min(...values),
    max = Math.max(...values);
  const first = Date.parse(points[0].fecha),
    span = Date.parse(points[points.length - 1].fecha) - first;
  const width = large ? 400 : 110,
    height = large ? 155 : 32;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      width={large ? "100%" : width}
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
        points={points
          .map((p) =>
            [
              ((Date.parse(p.fecha) - first) / span) * width,
              max === min
                ? height / 2
                : 3 + ((max - p.venta) / (max - min)) * (height - 6),
            ].join(","),
          )
          .join(" ")}
      />
    </svg>
  );
}
export default function Trend({
  points,
  name,
}: {
  points: HistoryPoint[];
  name: string;
}) {
  const [open, setOpen] = useState(false),
    [period, setPeriod] = useState(7);
  const last = points[points.length - 1];
  const subset = (n: number) =>
    points.filter(
      (p) => Date.parse(last.fecha) - Date.parse(p.fecha) < n * 86400000,
    );
  const week = subset(7);
  if (week.length < 3) return null;
  const previous = week[week.length - 2];
  const variation = last.venta / previous.venta - 1;
  const selected = subset(period);
  const label = variation.toLocaleString("es-AR", {
    style: "percent",
    signDisplay: "exceptZero",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const date = (p: HistoryPoint) => p.fecha.split("-").reverse().join("/");
  return (
    <>
      <button
        className={styles.trend}
        data-down={variation < 0}
        onClick={() => setOpen(true)}
        aria-label={`Historial de ${name}. Venta ${label} respecto al ${date(previous)}. Ver más`}
      >
        <span>
          {variation > 0 ? "↗" : variation < 0 ? "↘" : "→"} {label} diario
        </span>
        <span className={styles.trendPreview} aria-hidden="true">
          <Chart points={week} />
          <span>Ver más</span>
        </span>
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="xs"
        aria-labelledby="trend-title"
      >
        <DialogTitle id="trend-title">
          {name}
          <IconButton
            sx={{ float: "right" }}
            aria-label="Cerrar"
            onClick={() => setOpen(false)}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          Venta en pesos · {label} desde el {date(previous)}
          <div className={styles.filters}>
            {[7, 30, 90, 365].map((d) => (
              <button
                key={d}
                aria-pressed={period === d}
                onClick={() => setPeriod(d)}
              >
                {d} d
              </button>
            ))}
          </div>
          <Chart points={selected} large />
          <p>
            {[selected[0], last].map((p) => (
              <span key={p.fecha} style={{ display: "block" }}>
                {date(p)} · $ {p.venta.toLocaleString("es-AR")}
              </span>
            ))}
          </p>
          <small>
            Historial de ArgentinaDatos y venta actual de Verdurita.
          </small>
        </DialogContent>
      </Dialog>
    </>
  );
}
