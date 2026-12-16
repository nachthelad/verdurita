import CustomHead from "@/core/components/CustomHead";
import MainContainer from "@/core/components/MainContainer";
import Layout from "@/core/components/Layout";
import { useState, useCallback, useMemo } from "react";
import { useCurrencies } from "@/hooks/useCurrencies";

export default function Home() {
  const { currencies, isLoading, refresh } = useCurrencies();
  const [filter, setFilter] = useState("");
  const resultadosFiltrados = useMemo(
    () =>
      filter
        ? currencies.filter(({ nombre }) =>
            nombre.toLowerCase().includes(filter),
          )
        : currencies,
    [currencies, filter],
  );

  const handleFilter = useCallback(
    (value?: string | null) => {
      setFilter(value?.toLowerCase() ?? "");
      if (!value) void refresh();
    },
    [refresh],
  );

  return (
    <Layout onFilter={handleFilter} refreshData={refresh}>
      <CustomHead />
      <MainContainer
        filterApplied={Boolean(filter)}
        loadingData={isLoading}
        resultadosFiltrados={resultadosFiltrados}
        onFilter={handleFilter}
        refreshData={refresh}
      />
    </Layout>
  );
}
