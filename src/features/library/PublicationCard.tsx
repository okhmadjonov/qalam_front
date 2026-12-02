import type { ReactNode } from "react";
import { Link } from "react-router";

import { Skeleton } from "@/components/ui";
import type { PublicationListItem } from "@/types/api";
import { PUBLICATION_TYPE_LABELS } from "@/utils/constants";

import { Cover } from "./Cover";
import styles from "./PublicationCard.module.scss";

export function PublicationCard({ item }: { item: PublicationListItem }) {
  const authors = item.authors.map((a) => a.full_name).join(", ");

  return (
    <article className={styles.card}>
      <Link to={`/publications/${item.id}`} className={styles.link} aria-label={item.title}>
        <Cover src={item.cover} title={item.title} type={item.type} author={authors} className={styles.cover} />
      </Link>
      <div className={styles.body}>
        <p className={styles.meta}>
          <span>{PUBLICATION_TYPE_LABELS[item.type]}</span>
          {item.published_year && <span>{item.published_year}</span>}
          {item.file_format && <span>{item.file_format.toUpperCase()}</span>}
        </p>
        <h3 className={styles.title}>
          <Link to={`/publications/${item.id}`}>{item.title}</Link>
        </h3>
        <p className={styles.authors}>{authors || "Muallif ko'rsatilmagan"}</p>
      </div>
    </article>
  );
}

export function PublicationCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <Skeleton className={styles.skeletonCover} height={0} />
      <div className={styles.body}>
        <Skeleton width="40%" height={12} />
        <Skeleton width="90%" height={16} />
        <Skeleton width="60%" height={12} />
      </div>
    </div>
  );
}

/** Kartochkalar to'ri: ekran kengligiga qarab 2 dan 5 tagacha ustun */
export function PublicationGrid({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  return <div className={compact ? `${styles.grid} ${styles.compact}` : styles.grid}>{children}</div>;
}
