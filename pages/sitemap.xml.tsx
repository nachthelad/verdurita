import type { GetServerSideProps } from "next";
import { SITE_CONFIG } from "@/constants";
import { guides } from "@/constants/guides";

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const paths = ["", ...guides.map((g) => g.slug)];
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=86400");
  res.end(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `<url><loc>${SITE_CONFIG.URL}${path}</loc></url>`).join("\n")}
</urlset>`);
  return { props: {} };
};
export default function Sitemap() {
  return null;
}
