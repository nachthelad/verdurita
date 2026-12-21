import { guides } from "@/constants/guides";
import s from "./home.module.css";

export default function GuideLinks({ current }: { current?: string }) {
  return (
    <nav className={s.guides} aria-label="Cotizaciones por moneda">
      <h2>Conversiones a pesos argentinos</h2>
      {guides
        .filter((g) => g.slug !== current)
        .map((g) => (
          <a key={g.slug} href={"/" + g.slug}>
            {g.title}
          </a>
        ))}
    </nav>
  );
}
