import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { downloadRequestsApi } from "@/api/downloadRequests.api";
import { queryKeys } from "@/api/queryKeys";
import type { QueryParams } from "@/types/api";

export function useMyRequests(params: QueryParams, enabled = true) {
  return useQuery({
    queryKey: queryKeys.myRequests.list(params),
    queryFn: () => downloadRequestsApi.list(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** Shu nashr bo'yicha userning eng oxirgi so'rovi (rad etilgan bo'lsa izohini ko'rsatish uchun) */
export function useLatestRequest(publicationId: number, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.myRequests.list({ publication: publicationId, latest: 1 }),
    queryFn: () =>
      downloadRequestsApi
        .list({ publication: publicationId, ordering: "-created_at", page_size: 1 })
        .then((data) => data.results[0] ?? null),
    enabled,
  });
}

function useInvalidate() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.myRequests.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.publications.all });
  };
}

export function useCreateRequest() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ publication, message }: { publication: number; message: string }) =>
      downloadRequestsApi.create(publication, message),
    onSuccess: invalidate,
  });
}

export function useCancelRequest() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: number) => downloadRequestsApi.cancel(id),
    onSuccess: invalidate,
  });
}
