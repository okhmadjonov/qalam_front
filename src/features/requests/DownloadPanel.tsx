import clsx from "clsx";
import { CircleCheck, CircleX, Clock, Download, Lock, Send, ShieldCheck } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";

import { getErrorMessage } from "@/api/errors";
import { Button, ButtonLink, ConfirmDialog, useToast } from "@/components/ui";
import { useDownloadPublication } from "@/features/library/hooks";
import type { PublicationDetail } from "@/types/api";
import { formatDateTime, formatFileSize } from "@/utils/format";

import styles from "./DownloadPanel.module.scss";
import { useCancelRequest, useLatestRequest } from "./hooks";
import { RequestModal } from "./RequestModal";

interface PanelProps {
  tone: "neutral" | "success" | "warning" | "danger";
  icon: ReactNode;
  title: string;
  text?: ReactNode;
  children?: ReactNode;
}

function Panel({ tone, icon, title, text, children }: PanelProps) {
  return (
    <div className={clsx(styles.panel, styles[tone])}>
      <div className={styles.head}>
        <span className={styles.icon}>{icon}</span>
        <div>
          <p className={styles.title}>{title}</p>
          {text && <p className={styles.text}>{text}</p>}
        </div>
      </div>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}

export function DownloadPanel({ publication }: { publication: PublicationDetail }) {
  const toast = useToast();
  const location = useLocation();
  const [requestOpen, setRequestOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const status = publication.download_status;
  const needsRequestInfo = status === "pending" || status === "rejected";
  const { data: latest } = useLatestRequest(publication.id, needsRequestInfo);

  const download = useDownloadPublication();
  const cancel = useCancelRequest();

  const fileInfo = `${publication.file_format.toUpperCase()} · ${formatFileSize(publication.file_size)}`;

  const downloadButton = (
    <Button
      size="lg"
      fullWidth
      icon={<Download />}
      loading={download.isPending}
      onClick={() =>
        download.mutate(
          { id: publication.id, name: `${publication.title}.${publication.file_format}` },
          {
            onSuccess: () => toast.success("Yuklab olish boshlandi"),
            onError: (err) => toast.error(getErrorMessage(err)),
          },
        )
      }
    >
      Yuklab olish · {fileInfo}
    </Button>
  );

  let content: ReactNode;

  switch (status) {
    case "login_required":
      content = (
        <Panel
          tone="neutral"
          icon={<Lock size={18} />}
          title="Yuklab olish uchun tizimga kiring"
          text="Ro'yxatdan o'tgan foydalanuvchilar ruxsat so'rab, faylni yuklab olishi mumkin."
        >
          <ButtonLink to="/login" state={{ from: location.pathname }} size="lg" fullWidth>
            Kirish
          </ButtonLink>
          <p className={styles.note}>
            Hisobingiz yo'qmi?{" "}
            <Link to="/register" state={{ from: location.pathname }}>
              Ro'yxatdan o'ting
            </Link>
          </p>
        </Panel>
      );
      break;

    case "staff":
      content = (
        <Panel
          tone="success"
          icon={<ShieldCheck size={18} />}
          title="Xodim sifatida kirgansiz"
          text="Siz faylni so'rovsiz yuklab olishingiz mumkin."
        >
          {downloadButton}
        </Panel>
      );
      break;

    case "approved":
      content = (
        <Panel tone="success" icon={<CircleCheck size={18} />} title="Ruxsat berilgan" text="Faylni yuklab olishingiz mumkin.">
          {downloadButton}
        </Panel>
      );
      break;

    case "pending":
      content = (
        <Panel
          tone="warning"
          icon={<Clock size={18} />}
          title="So'rovingiz ko'rib chiqilmoqda"
          text={
            latest
              ? `Yuborilgan: ${formatDateTime(latest.created_at)}. Ruxsat berilgach, shu yerda yuklab olish tugmasi paydo bo'ladi.`
              : "Ruxsat berilgach, shu yerda yuklab olish tugmasi paydo bo'ladi."
          }
        >
          {latest && (
            <Button variant="secondary" fullWidth onClick={() => setCancelOpen(true)}>
              So'rovni bekor qilish
            </Button>
          )}
        </Panel>
      );
      break;

    case "rejected":
      content = (
        <Panel
          tone="danger"
          icon={<CircleX size={18} />}
          title="So'rovingiz rad etildi"
          text={latest?.admin_comment ? <>Sabab: «{latest.admin_comment}»</> : "Qayta so'rov yuborishingiz mumkin."}
        >
          <Button size="lg" fullWidth icon={<Send />} onClick={() => setRequestOpen(true)}>
            Qayta so'rov yuborish
          </Button>
        </Panel>
      );
      break;

    default:
      content = (
        <Panel
          tone="neutral"
          icon={<Lock size={18} />}
          title="Yuklab olish ruxsat bilan"
          text="Mualliflik huquqi tufayli fayl administrator ruxsatidan keyin beriladi."
        >
          <Button size="lg" fullWidth icon={<Send />} onClick={() => setRequestOpen(true)}>
            Yuklab olishga so'rov yuborish
          </Button>
          <p className={styles.note}>{fileInfo}</p>
        </Panel>
      );
  }

  return (
    <>
      {content}

      <RequestModal
        open={requestOpen}
        publicationId={publication.id}
        publicationTitle={publication.title}
        onClose={() => setRequestOpen(false)}
      />

      <ConfirmDialog
        open={cancelOpen}
        title="So'rovni bekor qilish"
        description="So'rovingiz o'chiriladi. Keyinroq yana yuborishingiz mumkin."
        confirmLabel="Bekor qilish"
        cancelLabel="Ortga"
        danger
        loading={cancel.isPending}
        onConfirm={() => {
          if (!latest) return;
          cancel.mutate(latest.id, {
            onSuccess: () => {
              toast.success("So'rov bekor qilindi");
              setCancelOpen(false);
            },
            onError: (err) => toast.error(getErrorMessage(err)),
          });
        }}
        onClose={() => setCancelOpen(false)}
      />
    </>
  );
}
