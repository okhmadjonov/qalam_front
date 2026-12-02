import { ArrowRight, BookOpen, Download, FileText, Newspaper, Search, Send, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import { getErrorMessage } from "@/api/errors";
import { PageIntro, Section } from "@/components/Section";
import { ButtonLink, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { useAuth } from "@/features/auth/useAuth";
import { Cover } from "@/features/library/Cover";
import { useCategories, usePublications } from "@/features/library/hooks";
import { PublicationCard, PublicationCardSkeleton, PublicationGrid } from "@/features/library/PublicationCard";
import { formatNumber } from "@/utils/format";

import styles from "./HomePage.module.scss";

const TYPE_LINKS = [
  { type: "book", label: "Kitoblar", icon: BookOpen },
  { type: "article", label: "Maqolalar", icon: FileText },
  { type: "journal", label: "Jurnallar", icon: Newspaper },
] as const;

const STEPS = [
  { icon: UserPlus, title: "Ro'yxatdan o'ting", text: "Bepul hisob oching. Bir daqiqadan kam vaqt oladi." },
  { icon: Send, title: "So'rov yuboring", text: "Kerakli kitob yoki maqola sahifasida yuklab olishga so'rov qoldiring." },
  { icon: Download, title: "Yuklab oling", text: "Administrator ruxsat bergach, fayl sizga ochiladi." },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState("");

  const latest = usePublications({ ordering: "-created_at", page_size: 10 });
  const popular = usePublications({ ordering: "-downloads_count", page_size: 5 });
  const articles = usePublications({ type: "article", ordering: "-created_at", page_size: 4 });
  const { data: categories = [] } = useCategories();

  const heroCovers = latest.data?.results.slice(0, 3) ?? [];
  const visibleCategories = categories.filter((c) => (c.publications_count ?? 0) > 0);

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    const value = query.trim();
    navigate(value ? `/catalog?search=${encodeURIComponent(value)}` : "/catalog");
  };

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroText}>
            <PageIntro
              eyebrow={<span className={styles.pill}>Elektron kutubxona</span>}
              title={
                <>
                  Bilim bir <em>sahifadan</em> boshlanadi
                </>
              }
              description="Kitoblar, ilmiy maqolalar va jurnallarni toping, o'qing va ruxsat bilan yuklab oling."
            >
              <form className={styles.search} onSubmit={onSearch} role="search">
                <Search size={20} className={styles.searchIcon} aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Kitob, maqola yoki muallif nomi..."
                  aria-label="Qidirish"
                  maxLength={100}
                />
                <button type="submit">Qidirish</button>
              </form>

              <div className={styles.typeLinks}>
                {TYPE_LINKS.map(({ type, label, icon: Icon }) => (
                  <Link key={type} to={`/catalog?type=${type}`} className={styles.typeLink}>
                    <Icon size={16} />
                    {label}
                  </Link>
                ))}
              </div>
            </PageIntro>
          </div>

          <div className={styles.collage} aria-hidden="true">
            {latest.isLoading
              ? [0, 1, 2].map((i) => <Skeleton key={i} className={styles[`collage${i}`]} height={0} />)
              : heroCovers.map((item, i) => (
                  <Cover
                    key={item.id}
                    src={item.cover}
                    title={item.title}
                    type={item.type}
                    author={item.authors[0]?.full_name}
                    size="lg"
                    className={styles[`collage${i}`]}
                  />
                ))}
          </div>
        </div>
      </section>

      {/* ---------- Kategoriyalar ---------- */}
      {visibleCategories.length > 0 && (
        <div className="container">
          <div className={styles.categories} aria-label="Kategoriyalar">
            {visibleCategories.map((category) => (
              <Link key={category.id} to={`/catalog?category=${category.id}`} className={styles.category}>
                {category.name}
                <span>{formatNumber(category.publications_count)}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ---------- Yangi qo'shilganlar ---------- */}
      <Section
        title="Yangi qo'shilganlar"
        description="Kutubxonaga so'nggi kelgan nashrlar"
        link={{ to: "/catalog", label: "Hammasi" }}
      >
        <PublicationList query={latest} skeletons={10} empty="Hali nashrlar qo'shilmagan" />
      </Section>

      {/* ---------- Ommabop ---------- */}
      <Section
        title="Ko'p o'qilayotganlar"
        description="Eng ko'p yuklab olingan nashrlar"
        link={{ to: "/catalog?ordering=-downloads_count", label: "Hammasi" }}
      >
        <PublicationList query={popular} skeletons={5} empty="Hali ma'lumot yo'q" />
      </Section>

      {/* ---------- Qanday ishlaydi ---------- */}
      <section className={styles.stepsSection}>
        <div className="container">
          <div className={styles.stepsCard}>
            <div className={styles.stepsHead}>
              <h2>Qanday ishlaydi?</h2>
              <p>Mualliflik huquqini hurmat qilamiz: fayllar faqat ruxsat bilan beriladi.</p>
            </div>
            <ol className={styles.steps}>
              {STEPS.map(({ icon: Icon, title, text }, index) => (
                <li key={title} className={styles.step}>
                  <span className={styles.stepNumber}>0{index + 1}</span>
                  <Icon className={styles.stepIcon} />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            {!user && (
              <ButtonLink to="/register" variant="secondary" size="lg" iconRight={<ArrowRight />} className={styles.stepsCta}>
                Bepul ro'yxatdan o'tish
              </ButtonLink>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Maqolalar ---------- */}
      {(articles.data?.results.length ?? 0) > 0 && (
        <Section
          title="So'nggi maqolalar"
          description="Ilmiy va ommabop maqolalar"
          link={{ to: "/catalog?type=article", label: "Barcha maqolalar" }}
        >
          <ul className={styles.articles}>
            {articles.data?.results.map((item) => (
              <li key={item.id}>
                <Link to={`/publications/${item.id}`} className={styles.article}>
                  <Cover src={item.cover} title={item.title} type={item.type} size="sm" className={styles.articleCover} />
                  <div className={styles.articleText}>
                    <h3>{item.title}</h3>
                    <p>
                      {[item.authors.map((a) => a.full_name).join(", "), item.published_year]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <ArrowRight size={18} className={styles.articleArrow} />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}

function PublicationList({
  query,
  skeletons,
  empty,
}: {
  query: ReturnType<typeof usePublications>;
  skeletons: number;
  empty: string;
}) {
  if (query.isLoading) {
    return (
      <PublicationGrid>
        {Array.from({ length: skeletons }, (_, i) => (
          <PublicationCardSkeleton key={i} />
        ))}
      </PublicationGrid>
    );
  }
  if (query.isError) {
    return <ErrorState message={getErrorMessage(query.error)} onRetry={() => void query.refetch()} />;
  }
  if (!query.data || query.data.results.length === 0) {
    return <EmptyState title={empty} icon={<BookOpen />} />;
  }
  return (
    <PublicationGrid>
      {query.data.results.map((item) => (
        <PublicationCard key={item.id} item={item} />
      ))}
    </PublicationGrid>
  );
}
