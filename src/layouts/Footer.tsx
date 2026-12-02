import { Link } from "react-router";

import { Logo } from "@/components/Logo";
import { APP_NAME } from "@/utils/constants";

import styles from "./Footer.module.scss";

const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.top}>
          <div className={styles.brand}>
            <Logo inverted />
            <p>Kitoblar, ilmiy maqolalar va jurnallar bitta elektron kutubxonada. O'qing, o'rganing, ilm ulashing.</p>
          </div>

          <nav className={styles.column} aria-label="Bo'limlar">
            <p className={styles.heading}>Bo'limlar</p>
            <Link to="/catalog?type=book">Kitoblar</Link>
            <Link to="/catalog?type=article">Maqolalar</Link>
            <Link to="/catalog?type=journal">Jurnallar</Link>
            <Link to="/authors">Mualliflar</Link>
          </nav>

          <nav className={styles.column} aria-label="Hisob">
            <p className={styles.heading}>Hisob</p>
            <Link to="/login">Kirish</Link>
            <Link to="/register">Ro'yxatdan o'tish</Link>
            <Link to="/me/requests">Mening so'rovlarim</Link>
          </nav>
        </div>

        <div className={styles.bottom}>
          <p>
            © {YEAR} {APP_NAME}. Barcha huquqlar himoyalangan.
          </p>
          <p>Fayllar mualliflik huquqi asosida, faqat ruxsat bilan beriladi.</p>
        </div>
      </div>
    </footer>
  );
}
