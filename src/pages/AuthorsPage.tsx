import { UserPen } from "lucide-react";
import { Link } from "react-router";

import { getErrorMessage } from "@/api/errors";
import { PageIntro } from "@/components/Section";
import { Avatar, DebouncedSearch, EmptyState, ErrorState, Pagination, Skeleton } from "@/components/ui";
import { useAuthors } from "@/features/library/hooks";
import { DEFAULT_PAGE_SIZE } from "@/utils/constants";
import { formatNumber, getNameInitials } from "@/utils/format";
import { useListParams } from "@/utils/useListParams";

import styles from "./AuthorsPage.module.scss";

const KEYS = ["search"] as const;
const PAGE_SIZE = DEFAULT_PAGE_SIZE * 2;

export default function AuthorsPage() {
  const { values, page, setParam, setPage } = useListParams(KEYS);
  const { data, isLoading, isError, error, refetch, isPlaceholderData } = useAuthors({
    search: values.search,
    ordering: "-publications_count",
    page,
    page_size: PAGE_SIZE,
  });

  return (
    <div className="container">
      <PageIntro title="Mualliflar" description="Kutubxonamizdagi kitob va maqolalar mualliflari">
        <DebouncedSearch
          value={values.search}
          onCommit={(v) => setParam("search", v)}
          placeholder="Muallif ismi..."
          className={styles.search}
          size="lg"
        />
      </PageIntro>

      {isLoading ? (
        <div className={styles.grid}>
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} height={92} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
      ) : !data || data.results.length === 0 ? (
        <EmptyState icon={<UserPen />} title="Muallif topilmadi" />
      ) : (
        <>
          <ul className={styles.grid} style={{ opacity: isPlaceholderData ? 0.55 : 1 }}>
            {data.results.map((author) => (
              <li key={author.id}>
                <Link to={`/authors/${author.id}`} className={styles.card}>
                  <Avatar initials={getNameInitials(author.full_name)} src={author.photo} size={56} />
                  <div className={styles.text}>
                    <p className={styles.name}>{author.full_name}</p>
                    <p className={styles.count}>{formatNumber(author.publications_count)} ta nashr</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <div className={styles.pagination}>
            <Pagination page={page} pageSize={PAGE_SIZE} count={data.count} onChange={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
