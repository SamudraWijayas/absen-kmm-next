import Image from "next/image";
import { BookOpen } from "lucide-react";
import { Button, Divider, Skeleton } from "@heroui/react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { menuItems } from "./Home.constants";
import Link from "next/link";
import useProfile from "@/hooks/useProfile";
import useHome from "./useHome";
import { IKegiatan } from "@/types/Kegiatan";
import { useEffect, useState } from "react";
import Datepicker from "@/components/ui/Datepicker/Datepicker";
import SetPassword from "./SetPaaword/SetPassword";
import { useSession } from "next-auth/react";
import LandingPageFooter from "@/components/layouts/LandingPageLayout/LandingPageFooter";
import AdBanner from "@/components/ui/AdSense/AdBanner";

const banner = [
  {
    id: "1",
    title: "M2BL",
    image: "/images/pengurus/m2bl.jpg",
  },
  {
    id: "2",
    title: "Keputrian",
    image: "/images/pengurus/kp.jpg",
  },
  {
    id: "3",
    title: "FMI",
    image: "/images/pengurus/fmi.jpeg",
  },
  {
    id: "4",
    title: "Pionir",
    image: "/images/pengurus/pionir.jpeg",
  },
];

const Homes = () => {
  const today = new Date().toISOString().split("T")[0];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showDatepicker, setShowDatepicker] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date(today));
  const formattedISODate = new Intl.DateTimeFormat("sv-SE").format(
    selectedDate,
  );
  const { dataProfile, refetchProfile } = useProfile();
  const {
    dataKegiatanDaerah,
    isLoadingKegiatanDaerah,
    refetchKegiatanDaerah,
    dataKegiatanDesa,
    isLoadingKegiatanDesa,
    refetchKegiatanDesa,
    dataKegiatanKelompok,
    isLoadingKegiatanKelompok,
    refetchKegiatanKelompok,
  } = useHome(formattedISODate);
  const session = useSession();
  const isLoadingSession = session.status === "loading";
  const isAuthenticated = session.status === "authenticated";

  const kegiatanDaerah = dataKegiatanDaerah?.data ?? [];
  const kegiatanDesa = dataKegiatanDesa?.data ?? [];
  const kegiatanKelompok = dataKegiatanKelompok?.data ?? [];

  const isLoadingKegiatan =
    isLoadingKegiatanDaerah ||
    isLoadingKegiatanDesa ||
    isLoadingKegiatanKelompok;

  const allKegiatan = Array.from(
    new Map(
      [
        ...(kegiatanDaerah ?? []),
        ...(kegiatanDesa ?? []),
        ...(kegiatanKelompok ?? []),
      ].map((item: IKegiatan) => [item.id, item]),
    ).values(),
  );

  const formattedTanggal = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(selectedDate);

  const handleTanggalChange = (date: Date | Date[]) => {
    if (date instanceof Date) {
      setSelectedDate(date);
      refetchKegiatanDaerah();
      refetchKegiatanDesa();
      refetchKegiatanKelompok();
    } else if (Array.isArray(date) && date.length > 0) {
      setSelectedDate(date[0]);
      refetchKegiatanDaerah();
      refetchKegiatanDesa();
      refetchKegiatanKelompok();
    }
    setShowDatepicker(false);
  };

  useEffect(() => {
    if (dataProfile && dataProfile.hasPassword === false) {
      setTimeout(() => {
        setIsModalOpen(true);
      }, 0);
    }
  }, [dataProfile]);

  return (
    <div className="w-full flex flex-col relative ">
      {/* HEADER */}
      <header className="relative h-54 rounded-b-[2.5rem] overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0 bg-blue-800">
          <div className="absolute inset-0 bg-[url('/bg.png')] mix-blend-multiply bg-cover bg-top bg-no-repeat"></div>
        </div>

        {/* Konten di tengah */}
        {isLoadingSession ? (
          <div className="relative flex justify-start items-center gap-2 z-10 text-white pt-5 px-5">
            <Skeleton className="w-18 h-18 rounded-full" />

            <div className="flex flex-col gap-2">
              <Skeleton className="w-28 h-3 rounded-lg" />
              <Skeleton className="w-36 h-5 rounded-lg" />
            </div>
          </div>
        ) : isAuthenticated ? (
          <div className="relative flex justify-start items-center gap-2 z-10 text-white pt-5 px-5">
            <Image
              src={
                dataProfile?.foto
                  ? `${dataProfile.foto}`
                  : "/profil.jpg"
              }
              alt="Profile"
              width={200}
              height={200}
              className="w-18 h-18 object-cover rounded-full"
            />
            <div>
              <p className="text-sm opacity-90">Selamat datang,</p>
              <Skeleton isLoaded={!!dataProfile?.nama} className="rounded-xl">
                <h1 className="text-lg font-semibold leading-tight">
                  {dataProfile?.nama}
                </h1>
              </Skeleton>
            </div>
          </div>
        ) : (
          <Link
            href="/auth/login"
            className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:opacity-90 transition"
          >
            Login
          </Link>
        )}
      </header>

      {/* Kartu SIAPkerja ID */}
      <section className="mx-4 -mt-26 bg-white dark:bg-gray-900 shadow-md rounded-2xl p-4 relative z-20">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <div className="flex flex-col">
              <span className="text-sm text-black dark:text-white">
                Jadwal Hari Ini
              </span>
              <span className="font-semibold text-md">{formattedTanggal}</span>
            </div>
          </div>
          <div className="z-99 flex items-center gap-2">
            <Button
              variant="flat"
              color="primary"
              size="sm"
              className="font-medium"
              onPress={() => setShowDatepicker(!showDatepicker)}
            >
              Pilih Tanggal
            </Button>
          </div>
        </div>
        <Divider className="my-2 h-px bg-gray-200 dark:bg-gray-600" />

        {showDatepicker && (
          <div className="my-2">
            <Datepicker
              selectedDate={selectedDate}
              onChange={handleTanggalChange}
            />
          </div>
        )}
        <div className="space-y-2">
          {isLoadingKegiatan && (
            <>
              {[1].map((i) => (
                <Skeleton
                  key={i}
                  className="h-10 rounded-xl bg-gray-200 dark:bg-gray-700"
                />
              ))}
            </>
          )}

          {/* DATA ADA */}
          {!isLoadingKegiatan && allKegiatan.length > 0 && (
            <>
              {allKegiatan.map((item: IKegiatan) => (
                <div
                  key={item.id}
                  className="bg-gray-50 dark:bg-gray-600 rounded-xl p-2 text-sm font-medium flex items-center justify-between hover:bg-gray-100 transition"
                >
                  <p className="text-gray-700 dark:text-white">{item.name}</p>
                </div>
              ))}
            </>
          )}

          {/* DATA KOSONG */}
          {!isLoadingKegiatan && allKegiatan.length === 0 && (
            <div className="text-center py-4 text-sm text-gray-500 dark:text-gray-400">
              Tidak ada kegiatan hari ini
            </div>
          )}
        </div>
      </section>
      <div className="flex justify-center mt-4 px-4">
        <div className="relative bg-linear-to-r from-blue-800 to-sky-600 text-white rounded-2xl px-5 py-4 flex items-center justify-between shadow-lg w-full h-30">
          <div className="w-80">
            <div className="flex items-center gap-2 text-xs opacity-90 mb-1">
              <BookOpen size={14} />
              <span>Generusbdl</span>
            </div>
            <h2 className="text-sm font-semibold leading-tight">
              Mengaji bukan sekedar datang tapi juga memahami dan mengamalkan
            </h2>
          </div>
          <div className="absolute right-0 bottom-0 w-26">
            <Image
              src="/Group.png"
              alt="Qur'an Illustration"
              width={200}
              height={200}
              className="drop-shadow-lg translate-x-2"
            />
          </div>
        </div>
      </div>
      {/* MENU UTAMA */}
      <div className="mt-4 px-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl space-y-5 p-4">
          <div className="leading-tight space-y-1">
            <h1 className="text-lg font-semibold">Generus Activity</h1>
            <p className="text-[12px] text-gray-500">
              Gunakan menu ini untuk melihat aktivitas yang sedang berlangsung
              di Daerah, Desa dan Kelompok Anda
            </p>
          </div>

          <nav className="grid grid-cols-4 gap-2  text-center text-sm">
            {menuItems.map((item) => (
              <Link key={item.name} href={item.href}>
                <div className="flex flex-col items-center">
                  <div
                    className={`rounded-xl w-10 h-10 flex items-center justify-center mb-1 ${item.bg}`}
                  >
                    <span className="text-lg">{item.icon}</span>
                  </div>
                  <p className="text-xs text-gray-700 font-medium">
                    {item.name}
                  </p>
                </div>
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="mb-6 mt-6 px-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl space-y-5">
          <h1 className="text-lg font-semibold">Pengurus KMM</h1>
          <div className="h-[50vw] sm:h-[30vw] lg:h-[20vw]">
            <Swiper
              pagination={{
                // dynamicBullets: true,
                clickable: true,
              }}
              spaceBetween={30}
              loop
              modules={[Autoplay, Pagination]}
              className="h-full w-full "
              autoplay={{
                delay: 2500,
                disableOnInteraction: false,
              }}
            >
              {banner?.map((banner) => (
                <SwiperSlide key={banner.id}>
                  <Image
                    src={banner.image}
                    alt={banner.title}
                    fill
                    className="object-cover object-center rounded-2xl"
                    sizes="100vw"
                    priority
                  />
                  {/* <Image
                      src={banner.image}
                      alt={`${banner.title}`}
                      className="h-full w-full rounded-none lg:rounded-2xl object-cover"
                      width={1920}
                      height={800}
                    /> */}
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </div>
      <SetPassword
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onOpenChange={() => setIsModalOpen(!isModalOpen)} // toggle saja
        refetch={refetchProfile}
      />
      <div className="w-full min-h-25">
        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="4840458474"
        />
      </div>
      <footer className=" dark:from-gray-900 dark:to-black text-gray-800 dark:text-gray-200 border-t border-gray-200 dark:border-gray-700 px-6 pb-6">
        {/* Versi Aplikasi */}
        <div className="text-center mb-3 text-sm text-gray-500 dark:text-gray-400">
          <span className="font-semibold">v1.0.0</span>
        </div>

        <div className="text-center text-sm">
          &copy; 2025 <span className="font-semibold">Generusbdl</span>.
          Developed by{" "}
          <a
            href="https://samudrawjya.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-blue-600 hover:text-blue-500 hover:underline transition-colors"
          >
            Sam
          </a>
        </div>
      </footer>
    </div>
  );
};

export default Homes;
