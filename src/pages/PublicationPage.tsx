import { ChevronRight, Download, Eye } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router";

import { getErrorMessage, parseApiError } from "@/api/errors";
import { Section } from "@/components/Section";
import { Badge, ButtonLink, ErrorState, PageLoader } from "@/components/ui";
import { Cover } from "@/features/library/Cover";
import { usePublication, usePublications } from "@/features/library/hooks";
import { PublicationCard, PublicationGrid } from "@/features/library/PublicationCard";
import { DownloadPanel } from "@/features/requests/DownloadPanel";
import { APP_NAME, LANGUAGE_LABELS, PUBLICATION_TYPE_LABELS, PUBLICATION_TYPE_PLURAL } from "@/utils/constants";
import { formatDate, formatFileSize, formatNumber } from "@/utils/format";

import { StatusPage } from "./StatusPage";
import styles from "./PublicationPage.module.scss";

function parseId(raw: string | undefined): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export default function PublicationPage() {
  const id = parseId(useParams().id);
  const { data, isLoading, isError, error, refetch, isPending } = usePublication(id);

  useEffect(() => {
    if (data) document.title = `${data.title} — ${APP_NAME}`;
    return () => {
      document.title = `${APP_NAME} — elektron kutubxona`;
    };
  }, [data]);

  if (id === null || (isError && parseApiError(error).status === 404)) {
    return (
      <StatusPage
        code="404"
        title="Nashr topilmadi"
        description="Bu nashr o'chirilgan yoki hali saytga chiqarilmagan."
        action={<ButtonLink to="/catalog">Katalogga qaytish</ButtonLink>}
      />
    );
  }
  if (isLoading || isPending) return <PageLoader />;
  if (isError || !data) {
    return (
      <div className="container">
        <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
      </div>
    );
  }

  const authorNames = data.authors.map((a) => a.full_name).join(", ");

  const meta: Array<[string, string]> = [
    ["Turi", PUBLICATION_TYPE_LABELS[data.type]],
    ["Til", LANGUAGE_LABELS[data.language]],
    ["Nashriyot", data.publisher || "—"],
    ["Nashr yili", data.published_year ? String(data.published_year) : "—"],
    ["Sahifalar", data.pages ? formatNumber(data.pages) : "—"],
    ["Fayl", `${data.file_format.toUpperCase()} · ${formatFileSize(data.file_size)}`],
    ["Qo'shilgan", formatDate(data.created_at)],
  ];

  return (
    <>
      <div className="container">
        <nav className={styles.breadcrumbs} aria-label="Navigatsiya">
          <Link to="/catalog">Katalog</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link to={`/catalog?type=${data.type}`}>{PUBLICATION_TYPE_PLURAL[data.type]}</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{data.title}</span>
        </nav>

        <div className={styles.layout}>
          <div className={styles.coverColumn}>
            <Cover src={data.cover} title={data.title} type={data.type} author={authorNames} size="lg" />
            <div className={styles.stats}>
              <span>
                <Eye size={15} /> {formatNumber(data.views_count)} ko'rish
              </span>
              <span>
                <Download size={15} /> {formatNumber(data.downloads_count)} yuklab olish
              </span>
            </div>
          </div>

          <div className={styles.info}>
            <div className={styles.badges}>
              <Badge>{PUBLICATION_TYPE_LABELS[data.type]}</Badge>
              {data.category && (
                <Link to={`/catalog?category=${data.category.id}`}>
                  <Badge tone="info">{data.category.name}</Badge>
                </Link>
              )}
            </div>

            <h1 className={styles.title}>{data.title}</h1>

            {data.authors.length > 0 && (
              <p className={styles.authors}>
                {data.authors.map((author, index) => (
                  <span key={author.id}>
                    {index > 0 && ", "}
                    <Link to={`/authors/${author.id}`}>{author.full_name}</Link>
                  </span>
                ))}
              </p>
            )}

            <div className={styles.download}>
              <DownloadPanel publication={data} />
            </div>

            {data.description && (
              <section className={styles.description}>
                <h2>Tavsif</h2>
                {/* matn oddiy text sifatida chiqariladi (HTML emas), shuning uchun XSS xavfi yo'q */}
                <p>{data.description}</p>
              </section>
            )}

            <section className={styles.metaSection}>
              <h2>Ma'lumotlar</h2>
              <dl className={styles.meta}>
                {meta.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>
      </div>

      {data.category && <Related categoryId={data.category.id} excludeId={data.id} />}
    </>
  );
}

function Related({ categoryId, excludeId }: { categoryId: number; excludeId: number }) {
  const { data } = usePublications({ category: categoryId, ordering: "-downloads_count", page_size: 6 });
  const items = (data?.results ?? []).filter((item) => item.id !== excludeId).slice(0, 5);
  if (items.length === 0) return null;

  return (
    <Section title="O'xshash nashrlar" link={{ to: `/catalog?category=${categoryId}`, label: "Hammasi" }}>
      <PublicationGrid>
        {items.map((item) => (
          <PublicationCard key={item.id} item={item} />
        ))}
      </PublicationGrid>
    </Section>
  );
}
