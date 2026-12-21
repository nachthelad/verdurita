import { theme } from "@/theme/theme";
import Head from "next/head";
import Script from "next/script";
import { ADSENSE_CONFIG, SITE_CONFIG } from "@/constants";

type CustomHeadProps = {
  title?: string;
  description?: string;
  imageUrl?: string;
  url?: string;
};

const CustomHead: React.FC<CustomHeadProps> = ({
  title = "Dólar hoy en Argentina: blue, oficial, MEP, euro y real | Verdurita",
  description = "Compará la compra y venta del dólar blue, oficial, tarjeta, MEP y cripto en pesos argentinos. Consultá el euro y el real, mirá gráficos y calculá conversiones.",
  imageUrl = SITE_CONFIG.URL + "icon-512x512.png",
  url = SITE_CONFIG.URL,
}) => (
  <>
    <Head>
      <title>{title}</title>
      <meta charSet="UTF-8" />
      <meta name="description" content={description} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="canonical" href={url} />
      <meta name="robots" content="index,follow,max-image-preview:large" />
      <meta name="twitter:card" content="summary" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": url === SITE_CONFIG.URL ? "WebSite" : "WebPage",
            name: url === SITE_CONFIG.URL ? "Verdurita" : title,
            url,
            description,
            inLanguage: "es-AR",
          }).replace(/</g, "\\u003c"),
        }}
      />
      <meta name="geo.region" content="AR" />
      <meta name="geo.placename" content="Argentina" />
      <meta name="language" content="ES" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="verdurita" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content="es_AR" />
      <link rel="icon" href="/favicon.ico" />
      <link rel="manifest" href="/manifest.json" />
      <link rel="apple-touch-icon" href="/icon-512x512.png" />
      <meta name="theme-color" content={theme.palette.primary.main} />
    </Head>
    <Script
      async
      src={`${ADSENSE_CONFIG.SCRIPT_URL}?client=${ADSENSE_CONFIG.CLIENT_ID}`}
      crossOrigin="anonymous"
    ></Script>
  </>
);

export default CustomHead;
