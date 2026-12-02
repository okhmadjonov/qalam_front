import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { z } from "zod";

import { Button, Input, PasswordInput, useToast } from "@/components/ui";
import { useAuth } from "@/features/auth/useAuth";
import { applyServerErrors } from "@/features/forms/applyServerErrors";
import { getSafeRedirect } from "@/utils/url";

import styles from "./AuthForm.module.scss";

const schema = z
  .object({
    first_name: z.string().trim().max(150, "Juda uzun"),
    last_name: z.string().trim().max(150, "Juda uzun"),
    username: z
      .string()
      .trim()
      .min(3, "Kamida 3 ta belgi")
      .max(150, "Juda uzun")
      .regex(/^[\w.@+-]+$/, "Faqat lotin harflari, raqam va @ . + - _ belgilari"),
    email: z.email("Email noto'g'ri").max(254),
    password: z
      .string()
      .min(8, "Kamida 8 ta belgi")
      .max(128, "Juda uzun")
      .refine((v) => !/^\d+$/.test(v), "Parol faqat raqamlardan iborat bo'lmasin"),
    password2: z.string(),
  })
  .refine((v) => v.password === v.password2, { path: ["password2"], message: "Parollar mos emas" });

type RegisterValues = z.infer<typeof schema>;
const FIELDS = ["first_name", "last_name", "username", "email", "password", "password2"] as const;

export default function RegisterPage() {
  const { register: signUp } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: unknown } | null)?.from;
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: { first_name: "", last_name: "", username: "", email: "", password: "", password2: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await signUp(values);
      toast.success("Xush kelibsiz! Hisobingiz yaratildi.");
      navigate(getSafeRedirect(from), { replace: true });
    } catch (error) {
      setFormError(applyServerErrors(error, setError, FIELDS));
    }
  });

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <h1>Ro'yxatdan o'tish</h1>
        <p>Bepul hisob oching va kerakli nashrlarni yuklab olishga so'rov yuboring</p>
      </div>

      <form className={styles.form} onSubmit={onSubmit} noValidate>
        {formError && (
          <div className={styles.alert} role="alert">
            {formError}
          </div>
        )}
        <div className={styles.row}>
          <Input label="Ism" autoComplete="given-name" error={errors.first_name?.message} {...register("first_name")} />
          <Input label="Familiya" autoComplete="family-name" error={errors.last_name?.message} {...register("last_name")} />
        </div>
        <Input
          label="Login"
          required
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          hint="Tizimga shu login bilan kirasiz"
          error={errors.username?.message}
          {...register("username")}
        />
        <Input label="Email" required type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <PasswordInput
          label="Parol"
          required
          autoComplete="new-password"
          hint="Kamida 8 ta belgi, faqat raqamlardan iborat bo'lmasin"
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordInput
          label="Parolni takrorlang"
          required
          autoComplete="new-password"
          error={errors.password2?.message}
          {...register("password2")}
        />
        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
          Hisob yaratish
        </Button>
      </form>

      <p className={styles.footer}>
        Hisobingiz bormi?{" "}
        <Link to="/login" state={{ from }}>
          Kirish
        </Link>
      </p>
    </div>
  );
}
