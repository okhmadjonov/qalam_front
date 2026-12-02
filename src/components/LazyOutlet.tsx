import { Suspense } from "react";
import { Outlet } from "react-router";

import { PageLoader } from "./ui";

/** Lazy yuklanadigan sahifalar uchun Suspense bilan o'ralgan Outlet */
export function LazyOutlet() {
  return (
    <Suspense fallback={<PageLoader fullscreen />}>
      <Outlet />
    </Suspense>
  );
}
