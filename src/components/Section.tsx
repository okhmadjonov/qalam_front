import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

import styles from "./Section.module.scss";

interface SectionProps {
  title: string;
  description?: string;
  link?: { to: string; label: string };
  children: ReactNode;
  className?: string;
}

export function Section({ title, description, link, children, className }: SectionProps) {
  return (
    <section className={clsx(styles.section, className)}>
      <div className="container">
        <header className={styles.header}>
          <div>
            <h2>{title}</h2>
            {description && <p className={styles.description}>{description}</p>}
          </div>
          {link && (
            <Link to={link.to} className={styles.link}>
              {link.label}
              <ArrowRight size={16} />
            </Link>
          )}
        </header>
        {children}
      </div>
    </section>
  );
}

/** Sahifa boshidagi sarlavha bloki (katalog, mualliflar va boshqa sahifalar uchun) */
export function PageIntro({ eyebrow, title, description, children }: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className={styles.intro}>
      {eyebrow && <div className={styles.eyebrow}>{eyebrow}</div>}
      <h1>{title}</h1>
      {description && <p className={styles.introText}>{description}</p>}
      {children}
    </div>
  );
}
