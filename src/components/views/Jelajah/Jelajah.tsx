"use client";

import Image from "next/image";
import { CalendarDays, Camera, MapPin, Search } from "lucide-react";
import useJelajah, { TingkatFilter } from "./useJelajah";
import { IKegiatan } from "@/types/Kegiatan";
import { Input, Pagination, Skeleton, useDisclosure } from "@heroui/react";
import { useState } from "react";
import JelajahModal from "./JelajahModal";
import AdBanner from "@/components/ui/AdSense/AdBanner";

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const TINGKAT_OPTIONS: { key: TingkatFilter; label: string }[] = [
  { key: "ALL", label: "Semua" },
  { key: "DAERAH", label: "Daerah" },
  { key: "DESA", label: "Desa" },
  { key: "KELOMPOK", label: "Kelompok" },
];

const getLokasiLabel = (item: IKegiatan) => {
  if (item.tingkat === "KELOMPOK") return item.kelompok?.name || "Kelompok";
  if (item.tingkat === "DESA") return item.desa?.name || "Desa";
  return item.daerah?.name || "Daerah";
};

const Jelajah = () => {
  const {
    dataKegiatan,
    isLoadingKegiatan,
    page,
    setPage,
    searchInput,
    setSearchInput,
    tingkat,
    handleChangeTingkat,
  } = useJelajah();

  const [selectedKegiatan, setSelectedKegiatan] = useState<IKegiatan | null>(
    null,
  );
  const jelajahModal = useDisclosure();

  const kegiatanList: IKegiatan[] = Array.isArray(dataKegiatan?.data)
    ? dataKegiatan.data
    : [];
  const pagination = dataKegiatan?.pagination;
  const totalPages = pagination?.totalPages ?? 1;
  const totalData = pagination?.total ?? kegiatanList.length;

  const SkeletonCard = () => (
    <div className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <Skeleton className="w-full h-32 sm:h-40 rounded-none" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-4 w-3/4 rounded-lg" />
        <Skeleton className="h-3 w-1/2 rounded-lg" />
        <Skeleton className="h-3 w-1/3 rounded-lg" />
      </div>
    </div>
  );

  const renderCard = (item: IKegiatan) => {
    const imageUrl = item.dokumentasi?.[0]?.url;
    const lokasi = getLokasiLabel(item);

    return (
      <div
        key={item.id}
        onClick={() => {
          setSelectedKegiatan(item);
          jelajahModal.onOpen();
        }}
        className="group flex flex-col bg-white cursor-pointer dark:bg-gray-900 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-200 dark:border-gray-700"
      >
        <div className="relative w-full h-32 sm:h-40 overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
          {imageUrl ? (
            <>
              <Image
                src={`${process.env.NEXT_PUBLIC_IMAGE}${imageUrl}`}
                alt={item.name ?? ""}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-2 right-2 bg-black/60 backdrop-blur text-white text-[11px] px-2 py-0.5 rounded-full flex items-center gap-1">
                <Camera size={11} />
                Foto
              </div>
            </>
          ) : (
            <div className="text-xs text-gray-400 text-center px-2">
              Belum ada dokumentasi
            </div>
          )}

          <span className="absolute bottom-2 left-2 rounded-full bg-blue-600/90 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
            {item.tingkat}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-3">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-white line-clamp-2">
            {item.name}
          </h3>

          <div className="mt-2.5 space-y-1 text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1 truncate">
              <MapPin size={12} className="shrink-0 text-emerald-600" />
              <span className="truncate">{lokasi}</span>
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays size={12} className="shrink-0 text-gray-400" />
              <span>{formatDate(item.startDate)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 dark:bg-black/10 p-4 pb-24">
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">
            Jelajah Dokumentasi Kegiatan
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Menampilkan {kegiatanList.length} dari {totalData} kegiatan di daerah Anda
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          isClearable
          size="sm"
          variant="bordered"
          placeholder="Cari nama kegiatan..."
          value={searchInput}
          onValueChange={setSearchInput}
          onClear={() => setSearchInput("")}
          startContent={<Search className="h-4 w-4 text-gray-400" />}
          className="w-full sm:max-w-xs bg-white dark:bg-gray-900 rounded-xl"
        />

        <div className="flex flex-wrap items-center gap-1.5">
          {TINGKAT_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => handleChangeTingkat(opt.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${tingkat === opt.key
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100 dark:bg-gray-900 dark:text-gray-300 dark:border-gray-700"
                }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {isLoadingKegiatan ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : kegiatanList.length === 0 ? (
        <div className="text-center text-gray-400 py-16">
          Belum ada dokumentasi kegiatan yang sesuai
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {kegiatanList.map(renderCard)}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <Pagination
                isCompact
                showControls
                color="success"
                page={page}
                total={totalPages}
                onChange={setPage}
              />
            </div>
          )}
        </>
      )}

      <div className="w-full min-h-25 mt-8">
        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="4840458474"
        />
      </div>
      <JelajahModal {...jelajahModal} data={selectedKegiatan} />
    </div>
  );
};

export default Jelajah;
