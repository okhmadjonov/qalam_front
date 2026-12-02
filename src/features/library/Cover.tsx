import clsx from "clsx";
import { useState } from "react";

import type { PublicationType } from "@/types/api";
import { PUBLICATION_TYPE_LABELS } from "@/utils/constants";
import { getSafeUrl } from "@/utils/url";

import styles from "./Cover.module.scss";

interface CoverProps {
  src: string | null;
  title: string;
  type: PublicationType;
  author?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/** Muqova rasmi. Rasm bo'lmasa, sarlavhadan "kitob muqovasi" chiziladi */
export function Cover({ src, title, type, author, size = "md", className }: CoverProps) {
  const safeSrc = getSafeUrl(src);
  const [failed, setFailed] = useState(false);

  return (
    <div className={clsx(styles.cover, styles[size], className)}>
      {safeSrc && !failed ? (
        <img src={safeSrc} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
      ) : (
        <div className={clsx(styles.placeholder, styles[type])} aria-hidden="true">
          <span className={styles.kind}>{PUBLICATION_TYPE_LABELS[type]}</span>
          <span className={styles.title}>{title}</span>
          {author && <span className={styles.author}>{author}</span>}
        </div>
      )}
      <span className={styles.spine} aria-hidden="true" />
    </div>
  );
}
