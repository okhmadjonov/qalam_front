import { lazy } from "react";

// Har bir sahifa alohida bo'lak bo'lib yuklanadi (code splitting)
export const CatalogPage = lazy(() => import("@/pages/CatalogPage"));
export const PublicationPage = lazy(() => import("@/pages/PublicationPage"));
export const AuthorsPage = lazy(() => import("@/pages/AuthorsPage"));
export const AuthorPage = lazy(() => import("@/pages/AuthorPage"));
export const LoginPage = lazy(() => import("@/pages/LoginPage"));
export const RegisterPage = lazy(() => import("@/pages/RegisterPage"));
export const MyRequestsPage = lazy(() => import("@/pages/MyRequestsPage"));
export const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
export const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
