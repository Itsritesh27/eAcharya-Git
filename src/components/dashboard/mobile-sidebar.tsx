"use client";

import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { SidebarNav } from "./sidebar-nav";
import type { NavSection } from "./nav-config";

export function MobileSidebar({ sections }: { sections: NavSection[] }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKey);

    // Lock the page behind the drawer and move focus into the navigation.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const opener = openerRef.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      opener?.focus();
    };
  }, [open]);

  return (
    <>
      <div className="lg:hidden">
        <button
          ref={openerRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
          aria-expanded={open}
          aria-controls="mobile-dashboard-navigation"
          className="flex h-11 w-11 items-center justify-center rounded-lg text-forest-900 hover:bg-sage-100"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {mounted && open
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Dashboard navigation"
            >
              <button
                type="button"
                aria-label="Close navigation"
                className="absolute inset-0 h-full w-full bg-forest-950/55"
                onClick={() => setOpen(false)}
              />

              <aside
                id="mobile-dashboard-navigation"
                className="absolute inset-y-0 left-0 flex h-[100dvh] w-[min(20rem,88vw)] flex-col overflow-hidden bg-white shadow-2xl"
              >
                <div className="flex shrink-0 items-center justify-between border-b border-sage-200 px-4 py-4">
                  <Logo href="/dashboard" />
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close navigation"
                    className="flex h-11 w-11 items-center justify-center rounded-lg text-forest-900 hover:bg-sage-100"
                  >
                    <X className="h-5 w-5" aria-hidden />
                  </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  <SidebarNav
                    sections={sections}
                    onNavigate={() => setOpen(false)}
                  />
                </div>

                <div className="shrink-0 border-t border-sage-200 px-4 py-3 text-xs text-forest-500">
                  eAcharya Dashboard
                </div>
              </aside>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
