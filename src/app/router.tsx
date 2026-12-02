import { createBrowserRouter } from "react-router";

import { LazyOutlet } from "@/components/LazyOutlet";
import { GuestOnly, RequireAuth } from "@/features/auth/guards";
import { AuthLayout } from "@/layouts/AuthLayout";
import { SiteLayout } from "@/layouts/SiteLayout";
import ErrorPage from "@/pages/ErrorPage";
import HomePage from "@/pages/HomePage";

import {
  AuthorPage,
  AuthorsPage,
  CatalogPage,
  LoginPage,
  MyRequestsPage,
  NotFoundPage,
  ProfilePage,
  PublicationPage,
  RegisterPage,
} from "./lazyPages";

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              {
                element: <LazyOutlet />,
                children: [
                  { path: "/login", element: <LoginPage /> },
                  { path: "/register", element: <RegisterPage /> },
                ],
              },
            ],
          },
        ],
      },
      {
        element: <SiteLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: "catalog", element: <CatalogPage /> },
          { path: "publications/:id", element: <PublicationPage /> },
          { path: "authors", element: <AuthorsPage /> },
          { path: "authors/:id", element: <AuthorPage /> },
          {
            element: <RequireAuth />,
            children: [
              { path: "me/requests", element: <MyRequestsPage /> },
              { path: "me/profile", element: <ProfilePage /> },
            ],
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
