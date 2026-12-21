import CustomHead from "@/core/components/CustomHead";
import MainContainer from "@/core/components/MainContainer";
import { Analytics } from "@vercel/analytics/react";
import { useCurrencies } from "@/hooks/useCurrencies";
export default function Home() {
  const { currencies, isLoading, refresh, error } = useCurrencies();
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
