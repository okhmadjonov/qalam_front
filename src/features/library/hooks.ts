import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authorsApi, categoriesApi, publicationsApi } from "@/api/library.api";
import { queryKeys } from "@/api/queryKeys";
import { useAuth } from "@/features/auth/useAuth";
import type { QueryParams } from "@/types/api";

/** Saytda faqat nashr qilinganlar ko'rinadi (staff kirsa ham yashirinlari chiqmaydi) */
export function usePublications(params: QueryParams, enabled = true) {
  const finalParams = { ...params, is_published: true };
  return useQuery({
    queryKey: queryKeys.publications.list(finalParams),
    queryFn: () => publicationsApi.list(finalParams),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/**
 * Detail'dagi `download_status` userga bog'liq, shuning uchun kalitga user id qo'shiladi
 * va sessiya aniqlangunga qadar so'rov yuborilmaydi.
 */
export function usePublication(id: number | null) {
  const { status, user } = useAuth();
  return useQuery({
    queryKey: [...queryKeys.publications.detail(id ?? 0), user?.id ?? "guest"],
    queryFn: () => publicationsApi.get(id as number),
    enabled: id !== null && status !== "loading",
    staleTime: 0,
  });
}

export function useAuthors(params: QueryParams) {
  return useQuery({
    queryKey: queryKeys.authors.list(params),
    queryFn: () => authorsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useAuthor(id: number | null) {
  return useQuery({
    queryKey: queryKeys.authors.detail(id ?? 0),
    queryFn: () => authorsApi.get(id as number),
    enabled: id !== null,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: categoriesApi.list,
    staleTime: 10 * 60_000,
  });
}

export function useDownloadPublication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) => publicationsApi.download(id, name),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.publications.all });
    },
  });
}
