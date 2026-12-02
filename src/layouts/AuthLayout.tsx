import { BookOpen, Download, Send } from "lucide-react";
import { Link, Outlet } from "react-router";

import { Logo } from "@/components/Logo";

import styles from "./AuthLayout.module.scss";

const STEPS = [
  { icon: BookOpen, text: "Katalogdan kerakli kitob yoki maqolani toping" },
  { icon: Send, text: "Yuklab olish uchun so'rov yuboring" },
  { icon: Download, text: "Ruxsat berilgach, faylni yuklab oling" },
];

export function AuthLayout() {
  return (
    <div className={styles.page}>
      <aside className={styles.panel}>
        <Link to="/" aria-label="Bosh sahifa">
          <Logo inverted />
        </Link>
        <div className={styles.quote}>
          <p className={styles.quoteText}>“Kitob — bilim xazinasining kaliti.”</p>
          <ul className={styles.steps}>
            {STEPS.map(({ icon: Icon, text }) => (
              <li key={text}>
                <span className={styles.stepIcon}>
                  <Icon size={16} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className={styles.panelFooter}>Ro'yxatdan o'tish bepul</p>
      </aside>

      <main className={styles.main}>
        <Link to="/" className={styles.mobileLogo} aria-label="Bosh sahifa">
          <Logo />
        </Link>
        <div className={styles.formWrap}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
