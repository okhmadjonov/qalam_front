import clsx from "clsx";
import { PenLine } from "lucide-react";

import { APP_NAME } from "@/utils/constants";

import styles from "./Logo.module.scss";

export function Logo({ inverted = false, className }: { inverted?: boolean; className?: string }) {
  return (
    <span className={clsx(styles.logo, inverted && styles.inverted, className)}>
      <span className={styles.mark} aria-hidden="true">
        <PenLine size={18} strokeWidth={2.4} />
      </span>
      <span className={styles.text}>{APP_NAME}</span>
    </span>
  );
}
