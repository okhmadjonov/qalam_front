import type { Language, PublicationType, RequestStatus, Role } from "@/types/api";

export const APP_NAME = "Qalamhaqi";

export const ROLE_LABELS: Record<Role, string> = {
  superadmin: "Super admin",
  operator: "Operator",
  user: "Foydalanuvchi",
};

export const PUBLICATION_TYPE_LABELS: Record<PublicationType, string> = {
  book: "Kitob",
  article: "Maqola",
  journal: "Jurnal",
};

export const PUBLICATION_TYPE_PLURAL: Record<PublicationType, string> = {
  book: "Kitoblar",
  article: "Maqolalar",
  journal: "Jurnallar",
};

export const LANGUAGE_LABELS: Record<Language, string> = {
  uz: "O'zbek",
  ru: "Rus",
  en: "Ingliz",
  other: "Boshqa",
};

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Kutilmoqda",
  approved: "Ruxsat berilgan",
  rejected: "Rad etilgan",
};

export const CATALOG_PAGE_SIZE = 20;
export const DEFAULT_PAGE_SIZE = 12;

export const SITE_URL = import.meta.env.VITE_SITE_URL;
