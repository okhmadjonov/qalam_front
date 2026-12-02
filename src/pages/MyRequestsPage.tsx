import { CircleCheck, CircleX, Clock, Download, Inbox, Trash } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { getErrorMessage } from "@/api/errors";
import { PageIntro } from "@/components/Section";
import {
  Badge,
  Button,
  ButtonLink,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  Tabs,
  useToast,
  type BadgeTone,
} from "@/components/ui";
import { publicationsApi } from "@/api/library.api";
import { useCancelRequest, useMyRequests } from "@/features/requests/hooks";
import type { DownloadRequest, RequestStatus } from "@/types/api";
import { DEFAULT_PAGE_SIZE, REQUEST_STATUS_LABELS } from "@/utils/constants";
import { formatDateTime, formatRelative } from "@/utils/format";
import { useListParams } from "@/utils/useListParams";

import styles from "./MyRequestsPage.module.scss";

const KEYS = ["status"] as const;
type StatusTab = RequestStatus | "all";

const TONES: Record<RequestStatus, BadgeTone> = { pending: "warning", approved: "success", rejected: "danger" };
const ICONS = { pending: Clock, approved: CircleCheck, rejected: CircleX } as const;

export default function MyRequestsPage() {
  const toast = useToast();
  const { values, page, setParam, setPage } = useListParams(KEYS);
  const status: StatusTab = (["pending", "approved", "rejected"] as const).includes(values.status as RequestStatus)
    ? (values.status as RequestStatus)
    : "all";

  const [toCancel, setToCancel] = useState<DownloadRequest | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const cancel = useCancelRequest();

  const { data, isLoading, isError, error, refetch } = useMyRequests({
    status: status === "all" ? "" : status,
    page,
    page_size: DEFAULT_PAGE_SIZE,
  });

  const download = async (request: DownloadRequest) => {
    setDownloadingId(request.id);
    try {
      await publicationsApi.download(request.publication, `${request.publication_title}`);
      toast.success("Yuklab olish boshlandi");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="container">
      <PageIntro
        title="Mening so'rovlarim"
        description="Yuklab olish uchun yuborgan so'rovlaringiz va ularning holati"
      />

      <Tabs<StatusTab>
        label="So'rov holati"
        value={status}
        onChange={(value) => setParam("status", value === "all" ? "" : value)}
        items={[
          { value: "all", label: "Hammasi" },
          { value: "pending", label: "Kutilmoqda" },
          { value: "approved", label: "Ruxsat berilgan" },
          { value: "rejected", label: "Rad etilgan" },
        ]}
        className={styles.tabs}
      />

      {isLoading ? (
        <div className={styles.list}>
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} height={96} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
      ) : !data || data.results.length === 0 ? (
        <EmptyState
          icon={<Inbox />}
          title={status === "all" ? "Hali so'rov yubormagansiz" : "Bu bo'limda so'rov yo'q"}
          description="Katalogdan kerakli nashrni toping va uning sahifasida yuklab olishga so'rov yuboring."
          action={<ButtonLink to="/catalog">Katalogga o'tish</ButtonLink>}
        />
      ) : (
        <>
          <ul className={styles.list}>
            {data.results.map((request) => {
              const Icon = ICONS[request.status];
              return (
                <li key={request.id} className={styles.item}>
                  <span className={`${styles.icon} ${styles[request.status]}`}>
                    <Icon size={20} />
                  </span>

                  <div className={styles.body}>
                    <Link to={`/publications/${request.publication}`} className={styles.title}>
                      {request.publication_title}
                    </Link>
                    <p className={styles.meta} title={formatDateTime(request.created_at)}>
                      Yuborilgan: {formatRelative(request.created_at)}
                      {request.reviewed_at && ` · Ko'rib chiqilgan: ${formatRelative(request.reviewed_at)}`}
                    </p>
                    {request.message && <p className={styles.message}>Sizning izohingiz: {request.message}</p>}
                    {request.status === "rejected" && request.admin_comment && (
                      <p className={styles.adminComment}>Rad etish sababi: «{request.admin_comment}»</p>
                    )}
                  </div>

                  <div className={styles.side}>
                    <Badge tone={TONES[request.status]} dot>
                      {REQUEST_STATUS_LABELS[request.status]}
                    </Badge>
                    {request.status === "approved" && (
                      <Button
                        size="sm"
                        icon={<Download />}
                        loading={downloadingId === request.id}
                        onClick={() => void download(request)}
                      >
                        Yuklab olish
                      </Button>
                    )}
                    {request.status === "pending" && (
                      <Button size="sm" variant="ghost" icon={<Trash />} onClick={() => setToCancel(request)}>
                        Bekor qilish
                      </Button>
                    )}
                    {request.status === "rejected" && (
                      <ButtonLink to={`/publications/${request.publication}`} size="sm" variant="secondary">
                        Qayta so'rash
                      </ButtonLink>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <div className={styles.pagination}>
            <Pagination page={page} pageSize={DEFAULT_PAGE_SIZE} count={data.count} onChange={setPage} />
          </div>
        </>
      )}

      <ConfirmDialog
        open={toCancel !== null}
        title="So'rovni bekor qilish"
        description={<>«{toCancel?.publication_title}» uchun so'rovingiz o'chiriladi.</>}
        confirmLabel="Bekor qilish"
        cancelLabel="Ortga"
        danger
        loading={cancel.isPending}
        onConfirm={() => {
          if (!toCancel) return;
          cancel.mutate(toCancel.id, {
            onSuccess: () => {
              toast.success("So'rov bekor qilindi");
              setToCancel(null);
            },
            onError: (err) => toast.error(getErrorMessage(err)),
          });
        }}
        onClose={() => setToCancel(null)}
      />
    </div>
  );
}
