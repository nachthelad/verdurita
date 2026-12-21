import CustomHead from "@/core/components/CustomHead";
import MainContainer from "@/core/components/MainContainer";
import { Analytics } from "@vercel/analytics/react";
import { useCurrencies } from "@/hooks/useCurrencies";
import type { GetServerSideProps } from "next";
import { snapshot, type Snapshot } from "@/server/quotes";

export const getServerSideProps: GetServerSideProps<Snapshot> = async ({
  res,
}) => ({
  props: await snapshot(res),
});

export default function Home({ initialQuotes }: Snapshot) {
  const { currencies, isLoading, refresh, error } =
    useCurrencies(initialQuotes);
  return (
    <>
      <CustomHead />
      <MainContainer
        resultadosFiltrados={currencies}
        loadingData={isLoading}
        refreshData={refresh}
        error={!!error}
      />
      <Analytics />
    </>
  );
}
