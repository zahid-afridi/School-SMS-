import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import ReduxProvider from "@/app/providers/ReduxProvider";
import AppRouter from "./AppRouter";
import "@/app/globals.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ReduxProvider>
        <AppRouter />
        <Toaster
          position="top-center"
          containerStyle={{
            top: "max(12px, env(safe-area-inset-top))",
          }}
        />
      </ReduxProvider>
    </BrowserRouter>
  </StrictMode>
);
