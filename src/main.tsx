import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@fontsource-variable/inter";
import "@fontsource-variable/fraunces";
import "@/styles/globals.scss";

import { applyTheme, getInitialTheme } from "@/utils/theme";

import App from "./App";

applyTheme(getInitialTheme());

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("#root elementi topilmadi");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
