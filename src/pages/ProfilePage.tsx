import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Inbox } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { authApi } from "@/api/auth.api";
import { PageIntro } from "@/components/Section";
import { Avatar, Badge, Button, ButtonLink, Input, PasswordInput, useToast } from "@/components/ui";
import { useAuth, useCurrentUser } from "@/features/auth/useAuth";
import { applyServerErrors } from "@/features/forms/applyServerErrors";
import { ROLE_LABELS } from "@/utils/constants";
import { formatDate, getDisplayName, getInitials } from "@/utils/format";

import styles from "./ProfilePage.module.scss";

const phone = z
  .string()
  .trim()
  .max(20)
  .refine((v) => v === "" || /^\+?[\d\s()-]{7,20}$/.test(v), "Telefon raqami noto'g'ri");

const profileSchema = z.object({
  first_name: z.string().trim().max(150),
  last_name: z.string().trim().max(150),
  phone,
});
type ProfileValues = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    old_password: z.string().min(1, "Joriy parolni kiriting"),
    new_password: z.string().min(8, "Kamida 8 ta belgi").max(128),
    confirm_password: z.string(),
  })
  .refine((v) => v.new_password === v.confirm_password, { path: ["confirm_password"], message: "Parollar mos emas" })
  .refine((v) => v.new_password !== v.old_password, {
    path: ["new_password"],
    message: "Yangi parol eskisidan farq qilishi kerak",
  });
type PasswordValues = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const user = useCurrentUser();

  return (
    <div className="container">
      <PageIntro title="Profil" description="Shaxsiy ma'lumotlaringiz va xavfsizlik sozlamalari" />

      <div className={styles.layout}>
        <aside className={styles.card}>
          <div className={styles.summary}>
            <Avatar initials={getInitials(user)} size={84} />
            <div>
              <p className={styles.name}>{getDisplayName(user)}</p>
              <p className={styles.muted}>@{user.username}</p>
            </div>
            <Badge>{ROLE_LABELS[user.role]}</Badge>
          </div>
          <dl className={styles.meta}>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>A'zo bo'lgan</dt>
              <dd>{formatDate(user.date_joined)}</dd>
            </div>
          </dl>
          <ButtonLink to="/me/requests" variant="secondary" icon={<Inbox />} fullWidth>
            Mening so'rovlarim
          </ButtonLink>
        </aside>

        <div className={styles.forms}>
          <ProfileForm />
          <PasswordForm />
        </div>
      </div>
    </div>
  );
}

function ProfileForm() {
  const user = useCurrentUser();
  const { setUser } = useAuth();
  const toast = useToast();
  const mutation = useMutation({ mutationFn: authApi.updateMe });

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { first_name: user.first_name, last_name: user.last_name, phone: user.phone },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const updated = await mutation.mutateAsync(values);
      setUser(updated);
      reset({ first_name: updated.first_name, last_name: updated.last_name, phone: updated.phone });
      toast.success("Profil saqlandi");
    } catch (error) {
      const message = applyServerErrors(error, setError, ["first_name", "last_name", "phone"]);
      if (message) toast.error(message);
    }
  });

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Shaxsiy ma'lumotlar</h2>
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <div className={styles.row}>
          <Input label="Ism" autoComplete="given-name" error={errors.first_name?.message} {...register("first_name")} />
          <Input label="Familiya" autoComplete="family-name" error={errors.last_name?.message} {...register("last_name")} />
        </div>
        <div className={styles.row}>
          <Input label="Telefon" type="tel" autoComplete="tel" error={errors.phone?.message} {...register("phone")} />
          <Input label="Email" value={user.email} disabled readOnly hint="Email'ni o'zgartirib bo'lmaydi" />
        </div>
        <div className={styles.actions}>
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
            Saqlash
          </Button>
        </div>
      </form>
    </section>
  );
}

function PasswordForm() {
  const toast = useToast();
  const { logout } = useAuth();
  const mutation = useMutation({ mutationFn: authApi.changePassword });

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { old_password: "", new_password: "", confirm_password: "" },
  });

  const onSubmit = handleSubmit(async ({ old_password, new_password }) => {
    try {
      await mutation.mutateAsync({ old_password, new_password });
      reset();
      toast.success("Parol o'zgartirildi. Yangi parol bilan qaytadan kiring.");
      // xavfsizlik uchun: parol almashganda sessiyani yopamiz
      await logout();
    } catch (error) {
      const message = applyServerErrors(error, setError, ["old_password", "new_password"]);
      if (message) toast.error(message);
    }
  });

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Parolni o'zgartirish</h2>
      <p className={styles.cardText}>Parol o'zgargach, tizimdan chiqasiz va yangi parol bilan qayta kirasiz.</p>
      <form className={styles.form} onSubmit={onSubmit} noValidate autoComplete="off">
        <PasswordInput
          label="Joriy parol"
          autoComplete="current-password"
          error={errors.old_password?.message}
          {...register("old_password")}
        />
        <div className={styles.row}>
          <PasswordInput
            label="Yangi parol"
            autoComplete="new-password"
            error={errors.new_password?.message}
            {...register("new_password")}
          />
          <PasswordInput
            label="Yangi parolni takrorlang"
            autoComplete="new-password"
            error={errors.confirm_password?.message}
            {...register("confirm_password")}
          />
        </div>
        <div className={styles.actions}>
          <Button type="submit" loading={isSubmitting}>
            Parolni o'zgartirish
          </Button>
        </div>
      </form>
    </section>
  );
}
