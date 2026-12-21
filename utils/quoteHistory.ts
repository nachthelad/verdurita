export type HistoryPoint = { fecha: string; venta: number };
export type History = Record<string, HistoryPoint[]>;
export function recentHistory(
  rows: (HistoryPoint & { casa: string })[],
  today: string,
): History {
  const cutoff = new Date(today);
  cutoff.setUTCDate(cutoff.getUTCDate() - 365);
  const first = cutoff.toISOString().slice(0, 10);
  const groups = new Map<string, Map<string, number>>();
  for (const { fecha, venta, casa } of rows) {
    if (
      !/^\d{4}-\d\d-\d\d$/.test(fecha) ||
      fecha < first ||
      fecha >= today ||
      !Number.isFinite(venta) ||
      venta <= 0 ||
      !casa
    )
      continue;
    if (!groups.has(casa)) groups.set(casa, new Map());
    groups.get(casa)!.set(fecha, venta);
  }
  return Object.fromEntries(
    Array.from(groups, ([key, days]) => [
      key,
      Array.from(days, ([fecha, venta]) => ({ fecha, venta })).sort((a, b) =>
        a.fecha.localeCompare(b.fecha),
      ),
    ]),
  );
}
export const argentinaDay = () =>
  new Date().toLocaleDateString("sv-SE", {
    timeZone: "America/Argentina/Buenos_Aires",
  });
export function series(
  days: HistoryPoint[] | undefined,
  price: number | undefined,
  period: number,
  today: string,
) {
  if (!days?.length || !price || price <= 0) return [];
  const end = Date.parse(today);
  const points = days.filter(
    (p) =>
      Date.parse(p.fecha) >= end - (period - 1) * 86400000 && p.fecha < today,
  );
  if (
    points.length < 2 ||
    end - Date.parse(points[points.length - 1].fecha) > 4 * 86400000
  )
    return [];
  return [...points, { fecha: today, venta: price }];
}
