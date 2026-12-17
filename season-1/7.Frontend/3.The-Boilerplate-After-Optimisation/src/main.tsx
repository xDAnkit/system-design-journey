import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { AuthProvider } from "@/context/Auth";
import { CartProvider } from "@/context/Cart";
import { LocationProvider } from "@/context/Location";
import { ToastProvider } from "@/context/Toast";
import { preloadApi } from "@/services";

const rootElement = document.getElementById("root")!;
const root = createRoot(rootElement);

preloadApi()
  .then(() => {
    root.render(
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
  })
  .catch((error: unknown) => {
    console.error("Failed to load API data", error);
    rootElement.textContent = "Could not load store data. Reload the page.";
  });
