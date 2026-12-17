import { useLayoutEffect } from "react";
import { BrowserRouter, useLocation } from "react-router";
import { Toast } from "@/components/molecules";
import { ErrorBoundary } from "@/components/templates";
import { useToast } from "@/context";
import { AppRouter } from "@/routes";
import styles from "./App.Styles.module.css";

function AppShell() {
  const { pathname, search } = useLocation();
  const toast = useToast();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  return (
    <div className={styles.app}>
      <ErrorBoundary
        key={pathname}
        title="This page failed to render"
        body="Pick another page above, or reload the tab to start again."
        retryLabel="Try again"
      >
        <AppRouter />
      </ErrorBoundary>

      {toast.message ? (
        <div className={styles.toastHost}>
          <Toast
            message={toast.message}
            tone={toast.tone}
            dismissLabel="Dismiss message"
            onDismiss={toast.dismiss}
          />
        </div>
      ) : null}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
