import apiServices from "@/service/api.service";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

export type TingkatFilter = "ALL" | "DAERAH" | "DESA" | "KELOMPOK";

const useJelajah = () => {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [tingkat, setTingkat] = useState<TingkatFilter>("ALL");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleChangeTingkat = (next: TingkatFilter) => {
    setTingkat(next);
    setPage(1);
  };

  const getKegiatan = async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      hasDokumentasi: "true",
    });
    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    }
    if (tingkat !== "ALL") {
      params.set("tingkat", tingkat);
    }
    const res = await apiServices.getKegiatan(params.toString());
    return res.data;
  };

  const {
    data: dataKegiatan,
    isLoading: isLoadingKegiatan,
    isRefetching: isRefetchingKegiatan,
    refetch: refetchKegiatan,
  } = useQuery({
    queryKey: ["KegiatanJelajah", page, limit, debouncedSearch, tingkat],
    queryFn: getKegiatan,
  });

  return {
    dataKegiatan,
    isLoadingKegiatan,
    isRefetchingKegiatan,
    refetchKegiatan,
    page,
    setPage,
    limit,
    searchInput,
    setSearchInput,
    tingkat,
    handleChangeTingkat,
  };
};

export default useJelajah;
