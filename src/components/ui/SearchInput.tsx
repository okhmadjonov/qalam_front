import clsx from "clsx";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useDebouncedValue } from "@/utils/useDebouncedValue";

import styles from "./SearchInput.module.scss";

interface DebouncedSearchProps {
  /** URL'dagi joriy qiymat */
  value: string;
  /** Foydalanuvchi yozishni to'xtatgandan keyin chaqiriladi */
  onCommit: (value: string) => void;
  placeholder?: string;
  className?: string;
  delay?: number;
  autoFocus?: boolean;
  size?: "md" | "lg";
}

/** Har bir harfda emas, yozish to'xtagandan keyin qidiradi */
export function DebouncedSearch({ value, onCommit, delay = 400, ...rest }: DebouncedSearchProps) {
  const [text, setText] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  const debounced = useDebouncedValue(text, delay);

  // URL tashqaridan o'zgarsa (masalan, "Tozalash" bosilsa), input matnini ham yangilaymiz
  if (value !== prevValue) {
    setPrevValue(value);
    if (value !== text.trim()) setText(value);
  }
  const latest = useRef({ value, onCommit });

  useEffect(() => {
    latest.current = { value, onCommit };
  });

  useEffect(() => {
    const trimmed = debounced.trim();
    if (trimmed !== latest.current.value) latest.current.onCommit(trimmed);
  }, [debounced]);

  return <SearchInput value={text} onChange={setText} {...rest} />;
}

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  size?: "md" | "lg";
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Qidirish...",
  className,
  autoFocus,
  size = "md",
}: SearchInputProps) {
  return (
    <div className={clsx(styles.wrap, size === "lg" && styles.lg, className)}>
      <Search className={styles.icon} size={size === "lg" ? 18 : 16} aria-hidden="true" />
      <input
        type="search"
        className={styles.input}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        maxLength={100}
        autoFocus={autoFocus}
      />
      {value && (
        <button type="button" className={styles.clear} onClick={() => onChange("")} aria-label="Tozalash">
          <X size={14} />
        </button>
      )}
    </div>
  );
}
