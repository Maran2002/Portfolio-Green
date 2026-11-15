"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Header from "../src/components/header";
import Footer from "../src/components/Footer";
import ScrollToTop from "../src/components/ScrollToTop";
import ScrollProgress from "../src/components/common/ScrollProgress";
import CursorFollower from "../src/components/common/CursorFollower";
import { Toaster } from "sonner";
import { useVisitorTracking } from "../src/hooks/useVisitorTracking";

const PortfolioScene = dynamic(() => import("../src/components/common/PortfolioScene"), { ssr: false });

function DeferredPortfolioScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("home");
    const desktop = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    if (!hero || !window.IntersectionObserver || navigator.connection?.saveData) return;
    let inView = false;
    let job = 0;
    const requestIdle = window.requestIdleCallback?.bind(window) || ((callback) => window.setTimeout(callback, 350));
    const cancelIdle = window.cancelIdleCallback?.bind(window) || window.clearTimeout.bind(window);

    function scheduleScene() {
      cancelIdle(job);
      if (!desktop.matches || !inView || document.hidden || document.readyState !== "complete") return;
      job = requestIdle(() => {
        if (desktop.matches && inView && !document.hidden) setReady(true);
      });
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      scheduleScene();
    });
    observer.observe(hero);
    desktop.addEventListener("change", scheduleScene);
    document.addEventListener("visibilitychange", scheduleScene);
    window.addEventListener("load", scheduleScene, { once: true });

    return () => {
      cancelIdle(job);
      observer.disconnect();
      desktop.removeEventListener("change", scheduleScene);
      document.removeEventListener("visibilitychange", scheduleScene);
      window.removeEventListener("load", scheduleScene);
    };
  }, []);

  return ready ? <PortfolioScene /> : null;
}

export default function ClientShell({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  useVisitorTracking();

  return (
    <>
      {pathname === "/" && <DeferredPortfolioScene />}
      <ScrollProgress />
      <Header />
      <div className={isAdmin ? "" : "relative z-10 lg:ml-70"}>
        <main>{children}</main>
        {!isAdmin && <Footer />}
      </div>
      <ScrollToTop />
      {!isAdmin && <CursorFollower />}
      <Toaster theme="dark" position="top-center" />
    </>
  );
}
