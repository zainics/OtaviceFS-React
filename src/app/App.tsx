// ============================================================
// Module  : App Root
// File    : src/app/App.tsx
//
// Purpose :
// Root komponen aplikasi React Otavice FS yang membungkus
// routing utama dan layout dasar.
// ============================================================

import { BrowserRouter } from "react-router-dom";
import AppRouter from "./router";

export default function App() {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}