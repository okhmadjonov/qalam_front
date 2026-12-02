import type {
  Author,
  Category,
  Paginated,
  PublicationDetail,
  PublicationListItem,
  QueryParams,
} from "@/types/api";
import { parseContentDispositionFilename, saveBlob } from "@/utils/file";

import { api } from "./client";
import { normalizeBlobError } from "./errors";
import { cleanParams } from "./params";

export const publicationsApi = {
  list: (params: QueryParams = {}) =>
    api
      .get<Paginated<PublicationListItem>>("/publications/", { params: cleanParams(params) })
      .then((r) => r.data),

  get: (id: number) => api.get<PublicationDetail>(`/publications/${id}/`).then((r) => r.data),

  /** Faqat ruxsat berilgan user uchun ishlaydi: fayl blob qilib olinadi va saqlanadi */
  download: async (id: number, fallbackName: string) => {
    try {
      const response = await api.get<Blob>(`/publications/${id}/download/`, {
        responseType: "blob",
        timeout: 0,
      });
      const header = response.headers["content-disposition"] as string | undefined;
      saveBlob(response.data, parseContentDispositionFilename(header) ?? fallbackName);
    } catch (error) {
      throw await normalizeBlobError(error);
    }
  },
};

export const authorsApi = {
  list: (params: QueryParams = {}) =>
    api.get<Paginated<Author>>("/authors/", { params: cleanParams(params) }).then((r) => r.data),

  get: (id: number) => api.get<Author>(`/authors/${id}/`).then((r) => r.data),
};

export const categoriesApi = {
  list: () => api.get<Category[]>("/categories/").then((r) => r.data),
};
