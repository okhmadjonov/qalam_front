import { BookOpen, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";

import { getErrorMessage, parseApiError } from "@/api/errors";
import { Avatar, ButtonLink, EmptyState, ErrorState, PageLoader, Pagination } from "@/components/ui";
import { useAuthor, usePublications } from "@/features/library/hooks";
import { PublicationCard, PublicationCardSkeleton, PublicationGrid } from "@/features/library/PublicationCard";
import { formatNumber, getNameInitials } from "@/utils/format";

import styles from "./AuthorPage.module.scss";
import { StatusPage } from "./StatusPage";

const PAGE_SIZE = 15;

export default function AuthorPage() {
  const rawId = Number(useParams().id);
  const id = Number.isInteger(rawId) && rawId > 0 ? rawId : null;
  const [page, setPage] = useState(1);

  const author = useAuthor(id);
  const publications = usePublications(
    { authors: id ?? 0, ordering: "-created_at", page, page_size: PAGE_SIZE },
    id !== null,
  );

  if (id === null || (author.isError && parseApiError(author.error).status === 404)) {
    return (
      <StatusPage
        code="404"
        title="Muallif topilmadi"
        description="Bu muallif mavjud emas yoki o'chirilgan."
        action={<ButtonLink to="/authors">Mualliflarga qaytish</ButtonLink>}
      />
    );
  }
  if (author.isLoading) return <PageLoader />;
  if (author.isError || !author.data) {
    return (
      <div className="container">
        <ErrorState message={getErrorMessage(author.error)} onRetry={() => void author.refetch()} />
      </div>
    );
  }

  const data = author.data;

  return (
    <div className="container">
      <nav className={styles.breadcrumbs} aria-label="Navigatsiya">
        <Link to="/authors">Mualliflar</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">{data.full_name}</span>
      </nav>

      <header className={styles.hero}>
        <Avatar initials={getNameInitials(data.full_name)} src={data.photo} size={112} />
        <div className={styles.heroText}>
          <h1>{data.full_name}</h1>
          <p className={styles.count}>{formatNumber(data.publications_count)} ta nashr</p>
          {data.bio && <p className={styles.bio}>{data.bio}</p>}
        </div>
      </header>

      <section className={styles.works}>
        <h2>Nashrlari</h2>
        {publications.isLoading ? (
          <PublicationGrid>
            {Array.from({ length: 5 }, (_, i) => (
              <PublicationCardSkeleton key={i} />
            ))}
          </PublicationGrid>
        ) : publications.isError ? (
          <ErrorState message={getErrorMessage(publications.error)} onRetry={() => void publications.refetch()} />
        ) : !publications.data || publications.data.results.length === 0 ? (
          <EmptyState icon={<BookOpen />} title="Hali nashrlar yo'q" />
        ) : (
          <>
            <PublicationGrid>
              {publications.data.results.map((item) => (
                <PublicationCard key={item.id} item={item} />
              ))}
            </PublicationGrid>
            <div className={styles.pagination}>
              <Pagination page={page} pageSize={PAGE_SIZE} count={publications.data.count} onChange={setPage} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}
