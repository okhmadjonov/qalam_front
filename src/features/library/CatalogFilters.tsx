import clsx from "clsx";

import type { Category } from "@/types/api";
import { LANGUAGE_LABELS, PUBLICATION_TYPE_PLURAL } from "@/utils/constants";
import { formatNumber } from "@/utils/format";

import styles from "./CatalogFilters.module.scss";

export interface CatalogFilterValues {
  type: string;
  category: string;
  language: string;
}

interface CatalogFiltersProps {
  values: CatalogFilterValues;
  categories: Category[];
  onChange: (key: keyof CatalogFilterValues, value: string) => void;
}

const TYPE_OPTIONS = [
  { value: "", label: "Hammasi" },
  ...Object.entries(PUBLICATION_TYPE_PLURAL).map(([value, label]) => ({ value, label })),
];

const LANGUAGE_OPTIONS = [
  { value: "", label: "Barchasi" },
  ...Object.entries(LANGUAGE_LABELS).map(([value, label]) => ({ value, label })),
];

export function CatalogFilters({ values, categories, onChange }: CatalogFiltersProps) {
  return (
    <div className={styles.filters}>
      <fieldset className={styles.group}>
        <legend className={styles.legend}>Turi</legend>
        <div className={styles.list}>
          {TYPE_OPTIONS.map((option) => (
            <button
              key={option.value || "all"}
              type="button"
              aria-pressed={values.type === option.value}
              className={clsx(styles.option, values.type === option.value && styles.selected)}
              onClick={() => onChange("type", option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      {categories.length > 0 && (
        <fieldset className={styles.group}>
          <legend className={styles.legend}>Kategoriya</legend>
          <div className={clsx(styles.list, styles.scroll)}>
            <button
              type="button"
              aria-pressed={values.category === ""}
              className={clsx(styles.option, values.category === "" && styles.selected)}
              onClick={() => onChange("category", "")}
            >
              Barcha kategoriyalar
            </button>
            {categories.map((category) => {
              const active = values.category === String(category.id);
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={active}
                  className={clsx(styles.option, active && styles.selected)}
                  onClick={() => onChange("category", active ? "" : String(category.id))}
                >
                  <span className={styles.optionLabel}>{category.name}</span>
                  <span className={styles.count}>{formatNumber(category.publications_count)}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Til</legend>
        <div className={styles.chips}>
          {LANGUAGE_OPTIONS.map((option) => (
            <button
              key={option.value || "all"}
              type="button"
              aria-pressed={values.language === option.value}
              className={clsx(styles.chip, values.language === option.value && styles.chipSelected)}
              onClick={() => onChange("language", option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
