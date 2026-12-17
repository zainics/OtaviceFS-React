// ============================================================
// Module  : Entry Point
// File    : src/main.tsx
//
// Purpose :
// Titik masuk utama aplikasi React + Vite yang memuat gaya
// (Bootstrap, Bootstrap Icons, ovs-master.css) dan router.
// ============================================================

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";



import "./styles/css/bootstrap.min.css";
import "./styles/assets/bootstrap-icons/bootstrap-icons.min.css";
import "./styles/css/app.css";
import "./styles/css/theme-fiori.css";


import { initModules } from "./app/registerModules";
import AppRouter from "./app/router";

initModules();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  </StrictMode>
);