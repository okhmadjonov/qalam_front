import { Navigate, Outlet, useLocation } from "react-router";

import { PageLoader } from "@/components/ui";
import { getSafeRedirect } from "@/utils/url";

import { useAuth } from "./useAuth";

/** Faqat tizimga kirganlar uchun (Mening so'rovlarim, Profil) */
export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <PageLoader />;
  if (status === "unauthenticated") {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return <Outlet />;
}

/** Login va ro'yxatdan o'tish sahifalari: kirgan user ularni ko'rmaydi */
export function GuestOnly() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <PageLoader fullscreen />;
  if (status === "authenticated") {
    const from = (location.state as { from?: unknown } | null)?.from;
    return <Navigate to={getSafeRedirect(from)} replace />;
  }
  return <Outlet />;
}
