import type { GetServerSideProps } from "next";
import { Analytics } from "@vercel/analytics/react";
import CustomHead from "@/core/components/CustomHead";
import GuideLinks from "@/core/components/MainContainer/GuideLinks";
import s from "@/core/components/MainContainer/home.module.css";
import { SITE_CONFIG } from "@/constants";
import { guides } from "@/constants/guides";
import { snapshot, type Snapshot } from "@/server/quotes";
import { useThemeMode } from "@/contexts/ThemeContext";

type Props = Snapshot & { guide: (typeof guides)[number] };
export const getServerSideProps: GetServerSideProps<Props> = async ({
  params,
  res,
}) => {
  const guide = guides.find((g) => g.slug === params?.slug);
  if (!guide) return { notFound: true };
  const data = await snapshot(res);
  if (
    !data.initialQuotes.some(
      (q) => q.nombre === guide.names[0] && q.venta && q.compra,
    )
  ) {
    res.statusCode = 503;
    res.setHeader("Retry-After", "60");
    res.setHeader("Cache-Control", "no-store");
  }
  return { props: { guide, ...data } };
};

const pesos = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
});
const date = new Intl.DateTimeFormat("es-AR", {
  timeZone: "America/Argentina/Buenos_Aires",
  dateStyle: "short",
  timeStyle: "short",
  hourCycle: "h23",
});
export default function Guide({ guide, initialQuotes, consulted }: Props) {
  const { mode } = useThemeMode();
  const rows = guide.names.map((name) =>
    initialQuotes.find((q) => q.nombre === name),
  );
  const main = rows[0];
  const official = rows[1]?.venta;
  const gap =
    guide.slug === "dolar-blue-hoy" && main?.venta && official
      ? main.venta / official - 1
      : null;
  return (
    <div className={s.page} data-mode={mode}>
      <CustomHead
        title={guide.title + " | Compra y venta en pesos | Verdurita"}
        description={guide.description}
        url={SITE_CONFIG.URL + guide.slug}
      />
      <header className={s.header}>
        <div className={s.bar}>
          <a className={s.back} href="/">
            ← Verdurita
          </a>
          <a className={s.calc} href="/">
            Todas las cotizaciones
          </a>
        </div>
      </header>
      <main className={s.guide}>
        <h1>{guide.title}</h1>
        {main?.venta && main.compra && consulted ? (
          <>
            <p>
              Precio de 1 {guide.unit} en pesos argentinos. Consulta del{" "}
              <time dateTime={consulted}>
                {date.format(new Date(consulted))}
              </time>{" "}
              (hora argentina). <a href={"/" + guide.slug}>Actualizar</a>
            </p>
            <table>
              <thead>
                <tr>
                  <th>Cotización</th>
                  <th>Compra</th>
                  <th>Venta</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(
                  (q) =>
                    q && (
                      <tr key={q.nombre}>
                        <th scope="row">{q.nombre}</th>
                        <td>{q.compra ? pesos.format(q.compra) : "—"}</td>
                        <td>{q.venta ? pesos.format(q.venta) : "—"}</td>
                      </tr>
                    ),
                )}
              </tbody>
            </table>
            {gap !== null && (
              <p>
                <strong>
                  Brecha entre blue y oficial de{" "}
                  {gap.toLocaleString("es-AR", {
                    style: "percent",
                    maximumFractionDigits: 2,
                  })}
                  .
                </strong>
              </p>
            )}
            <h2>
              De {guide.unit} a pesos con la cotización de {main.nombre}
            </h2>
            <p>
              Si vendés {guide.unit}, recibís pesos al valor de compra. Si
              comprás {guide.unit}, pagás el valor de venta.
            </p>
            <table>
              <thead>
                <tr>
                  <th>{guide.unit}</th>
                  <th>Recibís</th>
                  <th>Pagás</th>
                </tr>
              </thead>
              <tbody>
                {[10, 50, 100, 500, 1000].map((n) => (
                  <tr key={n}>
                    <th scope="row">{n.toLocaleString("es-AR")}</th>
                    <td>{pesos.format(n * main.compra!)}</td>
                    <td>{pesos.format(n * main.venta!)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <p>
            No pudimos obtener la cotización.{" "}
            <a href={"/" + guide.slug}>Reintentar</a>
          </p>
        )}
        <h2>{guide.question}</h2>
        <p>{guide.explanation}</p>
        <p>
          Fuente:{" "}
          {guide.unit === "EUR" ? (
            <a href="https://bluelytics.com.ar/">Bluelytics</a>
          ) : (
            <a href="https://dolarapi.com/">DolarApi</a>
          )}
          . Los valores son orientativos y no incluyen comisiones adicionales.
        </p>
        <GuideLinks current={guide.slug} />
      </main>
      <Analytics />
    </div>
  );
}
