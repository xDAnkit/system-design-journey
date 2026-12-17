import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { AuthProvider } from "@/context/Auth";
import { CartProvider } from "@/context/Cart";
import { LocationProvider } from "@/context/Location";
import { ToastProvider } from "@/context/Toast";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <CartProvider>
        <ToastProvider>
          <LocationProvider>
            <App />
          </LocationProvider>
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
  </StrictMode>,
);
