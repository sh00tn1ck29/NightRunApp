import { lazy, Suspense, useLayoutEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router";
import { machines } from "@/entities/machine";
import { RouteErrorBoundary } from "./RouteErrorBoundary";

const HomePage = lazy(() =>
  import("@/pages/home").then((module) => ({ default: module.HomePage })),
);
const LegendsPage = lazy(() =>
  import("@/pages/legends").then((module) => ({ default: module.LegendsPage })),
);
const MachinePage = lazy(() =>
  import("@/pages/machine").then((module) => ({ default: module.MachinePage })),
);
const CulturePage = lazy(() =>
  import("@/pages/culture").then((module) => ({ default: module.CulturePage })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/not-found").then((module) => ({
    default: module.NotFoundPage,
  })),
);

function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const main = document.querySelector("main");
    if (main) {
      main.id = "main-content";
      main.tabIndex = -1;
      main.focus({ preventScroll: true });
    }
    const machine = machines.find((item) => pathname === `/legends/${item.id}`);
    const title = machine
      ? `${machine.brand} ${machine.name} ${machine.archiveModel}`
      : ((
          {
            "/": "JDM legends",
            "/legends": "Legends archive",
            "/culture": "JDM culture",
          } as Record<string, string>
        )[pathname] ?? "Page not found");
    document.title = `${title} | Touge Spirit`;
  }, [pathname]);

  return null;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <RouteErrorBoundary>
        <Suspense
          fallback={
            <output className="route-loading">Loading the archive…</output>
          }
        >
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/legends" element={<LegendsPage />} />
            <Route path="/legends/:machineId" element={<MachinePage />} />
            <Route path="/culture" element={<CulturePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </BrowserRouter>
  );
}
