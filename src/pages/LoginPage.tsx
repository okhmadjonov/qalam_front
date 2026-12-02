import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { z } from "zod";

import { parseApiError } from "@/api/errors";
import { Button, Input, PasswordInput } from "@/components/ui";
import { useAuth } from "@/features/auth/useAuth";
import { getSafeRedirect } from "@/utils/url";

import styles from "./AuthForm.module.scss";

const schema = z.object({
  username: z.string().trim().min(1, "Loginni kiriting").max(150, "Login juda uzun"),
  password: z.string().min(1, "Parolni kiriting").max(128, "Parol juda uzun"),
});

type LoginValues = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: unknown } | null)?.from;
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await login(values);
      navigate(getSafeRedirect(from), { replace: true });
    } catch (error) {
      resetField("password");
      const { status, message } = parseApiError(error);
      // qaysi biri (login yoki parol) xato ekanini aytmaymiz
      setFormError(status === 401 ? "Login yoki parol noto'g'ri." : message);
    }
  });

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <h1>Xush kelibsiz</h1>
        <p>Hisobingizga kiring va kutubxonadan to'liq foydalaning</p>
      </div>

      <form className={styles.form} onSubmit={onSubmit} noValidate>
        {formError && (
          <div className={styles.alert} role="alert">
            {formError}
          </div>
        )}
        <Input
          label="Login"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          error={errors.username?.message}
          {...register("username")}
        />
        <PasswordInput
          label="Parol"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
          Kirish
        </Button>
      </form>

      <p className={styles.footer}>
        Hisobingiz yo'qmi?{" "}
        <Link to="/register" state={{ from }}>
          Ro'yxatdan o'ting
        </Link>
      </p>
    </div>
  );
}
