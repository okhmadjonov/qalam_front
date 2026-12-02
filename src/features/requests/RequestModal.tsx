import { useState } from "react";

import { applyServerErrors } from "@/features/forms/applyServerErrors";
import { Button, Modal, Textarea, useToast } from "@/components/ui";

import { useCreateRequest } from "./hooks";

interface RequestModalProps {
  open: boolean;
  publicationId: number;
  publicationTitle: string;
  onClose: () => void;
}

const MAX_MESSAGE = 1000;

export function RequestModal({ open, publicationId, publicationTitle, onClose }: RequestModalProps) {
  if (!open) return null;
  return <RequestForm publicationId={publicationId} publicationTitle={publicationTitle} onClose={onClose} />;
}

function RequestForm({ publicationId, publicationTitle, onClose }: Omit<RequestModalProps, "open">) {
  const toast = useToast();
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | undefined>();
  const mutation = useCreateRequest();
  const tooLong = message.length > MAX_MESSAGE;

  const submit = () => {
    mutation.mutate(
      { publication: publicationId, message: message.trim() },
      {
        onSuccess: () => {
          toast.success("So'rovingiz yuborildi. Javobni «Mening so'rovlarim» bo'limida kuzating.");
          onClose();
        },
        onError: (err) => {
          const general = applyServerErrors<{ message: string }>(
            err,
            (_, value) => setError(value.message),
            ["message"],
          );
          if (general) toast.error(general);
        },
      },
    );
  };

  return (
    <Modal
      open
      onClose={onClose}
      closeDisabled={mutation.isPending}
      title="Yuklab olishga so'rov"
      description={publicationTitle}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Bekor qilish
          </Button>
          <Button onClick={submit} loading={mutation.isPending} disabled={tooLong}>
            So'rov yuborish
          </Button>
        </>
      }
    >
      <Textarea
        label="Izoh (ixtiyoriy)"
        hint="Masalan: faylni qaysi maqsadda ishlatmoqchisiz. Bu administratorga qaror qabul qilishda yordam beradi."
        rows={4}
        value={message}
        onChange={(event) => {
          setMessage(event.target.value);
          setError(undefined);
        }}
        error={tooLong ? `Izoh ${MAX_MESSAGE} belgidan oshmasin` : error}
      />
    </Modal>
  );
}
