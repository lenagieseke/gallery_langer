"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";

type I18nString = { de: string; en: string };
type NavCollection = { slug: string; title: I18nString };

const HeaderNav = () => {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Desktop collections dropdown state
  const [collections, setCollections] = useState<NavCollection[]>([]);
  const [collectionsOpen, setCollectionsOpen] = useState(false);

  // NEW: refs + timer for robust hover behavior on desktop
  const collectionsTriggerRef = useRef<HTMLButtonElement>(null);
  const collectionsMenuRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const LANG: keyof I18nString = "de";

  // Fetch collections once
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/collections");
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) setCollections(data.items ?? []);
      } catch {
        // silent: /collections link still works
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Close menus on Escape
  useEffect(() => {
    if (!open && !collectionsOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setCollectionsOpen(false);
      }
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, collectionsOpen]);

  // Close mobile menu on outside click (ONLY mobile menu uses this)
  useEffect(() => {
    if (!open) return;

    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (menuRef.current?.contains(t) || btnRef.current?.contains(t)) return;
      setOpen(false);
    };

    document.addEventListener("click", onClick, { passive: true });
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  // ----------------------------
  // Desktop dropdown helpers
  // ----------------------------

  function clearCloseTimer() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function openCollections() {
    clearCloseTimer();
    setCollectionsOpen(true);
  }

  function scheduleCloseCollections() {
    // Small delay prevents the “tiny gap” problem between trigger and menu
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setCollectionsOpen(false);
    }, 120);
  }

  // Cleanup timer on unmount
  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  return (
    <div className="flex items-center gap-4">
      {/* Desktop nav (inline links) */}
      <nav className="main-nav" aria-label="Main">
        <Link href="/" className="main-nav-link">
          Alle Bilder
        </Link>

        {/* Desktop: "Sammlungen" link + separate dropdown toggle */}
        <div
        className="relative"
        onMouseEnter={openCollections}
        onMouseLeave={scheduleCloseCollections}
        >
        <div className="inline-flex items-baseline gap-1 leading-none">
            {/* Click goes to /collections */}
            <Link href="/collections" className="main-nav-link">
            Sammlungen
            </Link>

            {/* Small toggle button only for opening the submenu */}
            <button
            type="button"
            aria-label="Open collections submenu"
            aria-haspopup="true"
            aria-expanded={collectionsOpen}
            onClick={(e) => {
                // prevent the surrounding hover handlers from being weird
                e.preventDefault();
                e.stopPropagation();
                setCollectionsOpen((v) => !v);
            }}
            onFocus={openCollections}
            onBlur={scheduleCloseCollections}
            className="inline-flex items-baseline px-1 leading-none text-sm font-medium text-gray-800 hover:text-gray-400"
            >
            <span className="text-small">▾</span>
            </button>
        </div>

        {collectionsOpen && collections.length > 0 && (
            <div
            ref={collectionsMenuRef}
            className="menu-panel md:block"
            onMouseEnter={openCollections}
            onMouseLeave={scheduleCloseCollections}
            >
            <nav aria-label="Collections">
                <ul className="menu-panel-list">
                {collections.map((c) => (
                    <li key={c.slug}>
                    <Link
                        href={`/collections/${c.slug}`}
                        className="menu-panel-link"
                        onClick={() => setCollectionsOpen(false)}
                    >
                        {c.title?.[LANG] || c.title?.en || c.slug}
                    </Link>
                    </li>
                ))}
                </ul>
            </nav>
            </div>
        )}
        </div>

        <Link href="/about" className="main-nav-link">
          Biografie
        </Link>
      </nav>

      {/* Mobile menu (button + dropdown) */}
      <div className="relative md:hidden">
        <button
          ref={btnRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="btn btn-mobile"
          aria-haspopup="true"
          aria-expanded={open}
          aria-controls="main-menu"
        >
          Menu
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 10.17l3.71-2.94a.75.75 0 111.06 1.06l-4.24 3.36a.75.75 0 01-.94 0L5.21 8.29a.75.75 0 01.02-1.08z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {open && (
          <div ref={menuRef} id="main-menu" className="menu-panel">
            <nav aria-label="Main">
              <ul className="menu-panel-list">
                <li>
                  <Link
                    href="/"
                    className="menu-panel-link"
                    onClick={() => setOpen(false)}
                  >
                    Alle Bilder
                  </Link>
                </li>

                <li>
                  <Link
                    href="/collections"
                    className="menu-panel-link"
                    onClick={() => setOpen(false)}
                  >
                    Sammlungen
                  </Link>
                </li>

                {/* Mobile: submenu items under Sammlungen */}
                {collections.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/collections/${c.slug}`}
                      className="menu-panel-link pl-6"
                      onClick={() => setOpen(false)}
                    >
                      {c.title?.[LANG] || c.title?.en || c.slug}
                    </Link>
                  </li>
                ))}

                <li>
                  <Link
                    href="/about"
                    className="menu-panel-link"
                    onClick={() => setOpen(false)}
                  >
                    Biografie
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

export default HeaderNav;