import type { DownloadRequest, Paginated, QueryParams } from "@/types/api";

import { api } from "./client";
import { cleanParams } from "./params";

/** Oddiy user uchun backend faqat O'Z so'rovlarini qaytaradi */
export const downloadRequestsApi = {
  list: (params: QueryParams = {}) =>
    api
      .get<Paginated<DownloadRequest>>("/download-requests/", { params: cleanParams(params) })
      .then((r) => r.data),

  create: (publication: number, message: string) =>
    api.post<DownloadRequest>("/download-requests/", { publication, message }).then((r) => r.data),

  /** Faqat "kutilmoqda" holatidagi so'rovni bekor qilish mumkin */
  cancel: (id: number) => api.delete(`/download-requests/${id}/`).then(() => undefined),
};
