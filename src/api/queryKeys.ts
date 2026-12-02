import type { QueryParams } from "@/types/api";

export const queryKeys = {
  publications: {
    all: ["publications"] as const,
    list: (params: QueryParams) => ["publications", "list", params] as const,
    detail: (id: number) => ["publications", "detail", id] as const,
  },
  authors: {
    all: ["authors"] as const,
    list: (params: QueryParams) => ["authors", "list", params] as const,
    detail: (id: number) => ["authors", "detail", id] as const,
  },
  categories: ["categories"] as const,
  myRequests: {
    all: ["my-requests"] as const,
    list: (params: QueryParams) => ["my-requests", "list", params] as const,
  },
};
