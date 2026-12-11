import instance from "@/libs/axios/instance";
import endpoint from "@/service/endpoint.constant";
import { ApiResponse, saveFcmToken } from "@/types/api";

const apiServices = {
  getKegiatanDaerah: (tanggal?: string) =>
    instance.get(`${endpoint.KEGIATAN}/daerah`, {
      params: { tanggal },
    }),

  getKegiatanDesa: (tanggal?: string) =>
    instance.get(`${endpoint.KEGIATAN}/desa`, {
      params: { tanggal },
    }),

  getKegiatanKelompok: (tanggal?: string) =>
    instance.get(`${endpoint.KEGIATAN}/kelompok`, {
      params: { tanggal },
    }),

  scanBarcode: (kegiatanId: string) =>
    instance.post<ApiResponse>(`${endpoint.ABSEN}/scan`, { kegiatanId }),

  // Desa
  getDesa: (params?: string) => instance.get(`${endpoint.DESA}?${params}`),
  getKelompok: (params?: string) =>
    instance.get(`${endpoint.KELOMPOK}?${params}`),

  // kegiatab
  getKegiatan: (params?: string) =>
    instance.get(`${endpoint.KEGIATAN}${params ? `?${params}` : ""}`),

  getGenerus: (params?: string) =>
    instance.get(`${endpoint.GENERUS}-mumi?${params}`),

  saveFcmToken: (data: saveFcmToken) =>
    instance.post(`/save-token`, data),
};

export default apiServices;
