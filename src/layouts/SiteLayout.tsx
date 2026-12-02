import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router";

import { PageLoader } from "@/components/ui";

import { Footer } from "./Footer";
import { Header } from "./Header";
import styles from "./SiteLayout.module.scss";

export function SiteLayout() {
  const { pathname } = useLocation();

  // sahifa almashganda yuqoriga qaytamiz (filtr o'zgarganda emas)
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className={styles.layout}>
      <a href="#main-content" className={styles.skipLink}>
        Asosiy qismga o'tish
      </a>
      <Header />
      <main id="main-content" className={styles.main} tabIndex={-1}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
