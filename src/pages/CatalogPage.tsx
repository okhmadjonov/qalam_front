import { BookOpen, ListFilter, X } from "lucide-react";
import { useState } from "react";

import { getErrorMessage } from "@/api/errors";
import { PageIntro } from "@/components/Section";
import { Button, DebouncedSearch, Drawer, EmptyState, ErrorState, Pagination, Select } from "@/components/ui";
import { CatalogFilters, type CatalogFilterValues } from "@/features/library/CatalogFilters";
import { useCategories, usePublications } from "@/features/library/hooks";
import { PublicationCard, PublicationCardSkeleton, PublicationGrid } from "@/features/library/PublicationCard";
import type { Language, PublicationType } from "@/types/api";
import { CATALOG_PAGE_SIZE, LANGUAGE_LABELS, PUBLICATION_TYPE_PLURAL } from "@/utils/constants";
import { formatNumber } from "@/utils/format";
import { useListParams } from "@/utils/useListParams";

import styles from "./CatalogPage.module.scss";

const KEYS = ["search", "type", "category", "language", "ordering", "focus"] as const;

const ORDERING_OPTIONS = [
  { value: "-created_at", label: "Yangilari avval" },
  { value: "-downloads_count", label: "Ko'p yuklab olingan" },
  { value: "-views_count", label: "Ko'p ko'rilgan" },
  { value: "title", label: "Nomi bo'yicha (A–Z)" },
  { value: "-published_year", label: "Nashr yili (yangi)" },
  { value: "published_year", label: "Nashr yili (eski)" },
];

export default function CatalogPage() {
  const { values, page, setParam, setPage, reset } = useListParams(KEYS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { data: categories = [] } = useCategories();

  const { data, isLoading, isError, error, isPlaceholderData, refetch } = usePublications({
    search: values.search,
    type: values.type,
    category: values.category,
    language: values.language,
    ordering: values.ordering || "-created_at",
    page,
    page_size: CATALOG_PAGE_SIZE,
  });

  const filterValues: CatalogFilterValues = {
    type: values.type,
    category: values.category,
    language: values.language,
  };

  // Faol filtrlar ("chip" sifatida ko'rsatiladi va bittalab o'chiriladi)
  const activeChips = [
    values.search && { key: "search" as const, label: `«${values.search}»` },
    values.type && { key: "type" as const, label: PUBLICATION_TYPE_PLURAL[values.type as PublicationType] ?? values.type },
    values.category && {
      key: "category" as const,
      label: categories.find((c) => String(c.id) === values.category)?.name ?? "Kategoriya",
    },
    values.language && { key: "language" as const, label: LANGUAGE_LABELS[values.language as Language] ?? values.language },
  ].filter(Boolean) as Array<{ key: (typeof KEYS)[number]; label: string }>;

  const filterCount = activeChips.filter((chip) => chip.key !== "search").length;

  const changePage = (next: number) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="container">
      <PageIntro
        title="Katalog"
        description={
          data
            ? `${formatNumber(data.count)} ta nashr topildi`
            : "Kitoblar, maqolalar va jurnallar"
        }
      />

      <div className={styles.toolbar}>
        <DebouncedSearch
          value={values.search}
          onCommit={(v) => setParam("search", v)}
          placeholder="Sarlavha, muallif yoki nashriyot..."
          className={styles.search}
          autoFocus={values.focus === "1"}
          size="lg"
        />
        <Select
          aria-label="Tartiblash"
          options={ORDERING_OPTIONS}
          value={values.ordering || "-created_at"}
          onChange={(e) => setParam("ordering", e.target.value === "-created_at" ? "" : e.target.value)}
          fieldClassName={styles.ordering}
        />
        <Button variant="secondary" icon={<ListFilter />} className={styles.filterButton} onClick={() => setFiltersOpen(true)}>
          Filtrlar{filterCount > 0 && ` (${filterCount})`}
        </Button>
      </div>

      {activeChips.length > 0 && (
        <div className={styles.chips}>
          {activeChips.map((chip) => (
            <button key={chip.key} type="button" className={styles.chip} onClick={() => setParam(chip.key, "")}>
              {chip.label}
              <X size={14} aria-label="olib tashlash" />
            </button>
          ))}
          <button type="button" className={styles.clearAll} onClick={reset}>
            Hammasini tozalash
          </button>
        </div>
      )}

      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label="Filtrlar">
          <CatalogFilters values={filterValues} categories={categories} onChange={setParam} />
        </aside>

        <div className={styles.results}>
          {isLoading ? (
            <PublicationGrid compact>
              {Array.from({ length: 8 }, (_, i) => (
                <PublicationCardSkeleton key={i} />
              ))}
            </PublicationGrid>
          ) : isError ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
          ) : !data || data.results.length === 0 ? (
            <EmptyState
              icon={<BookOpen />}
              title="Hech narsa topilmadi"
              description="Boshqa so'z bilan qidirib ko'ring yoki filtrlarni olib tashlang."
              action={
                activeChips.length > 0 && (
                  <Button variant="secondary" size="sm" onClick={reset}>
                    Filtrlarni tozalash
                  </Button>
                )
              }
            />
          ) : (
            <>
              <div className={isPlaceholderData ? styles.dimmed : undefined}>
                <PublicationGrid compact>
                  {data.results.map((item) => (
                    <PublicationCard key={item.id} item={item} />
                  ))}
                </PublicationGrid>
              </div>
              <div className={styles.pagination}>
                <Pagination page={page} pageSize={CATALOG_PAGE_SIZE} count={data.count} onChange={changePage} />
              </div>
            </>
          )}
        </div>
      </div>

      <Drawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filtrlar"
        side="bottom"
        footer={
          <>
            <Button variant="secondary" onClick={reset}>
              Tozalash
            </Button>
            <Button onClick={() => setFiltersOpen(false)}>
              Ko'rsatish{data ? ` (${formatNumber(data.count)})` : ""}
            </Button>
          </>
        }
      >
        <CatalogFilters values={filterValues} categories={categories} onChange={setParam} />
      </Drawer>
    </div>
  );
}
