"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Header";
import { MobileNav } from "@/components/MobileNav";
import { ProfileMenu } from "@/components/ProfileMenu";
import { Button } from "@/components/ui/Button";
import { FullWidth } from "@/components/ui/Container";
import { NavText } from "@/components/ui/Typography";
import { login, useMockAuth } from "@/lib/authMock";

/** Same primary nav links as the public marketing header (`Header.tsx`). */
const navLinks = [
  { label: "За Нас", href: "/about" },
  { label: "Въпросници", href: "/questionnaires" },
  { label: "Ресурси", href: "/resources" },
];

export function DashboardTopBar() {
  const loggedIn = useMockAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [barHeight, setBarHeight] = useState(52);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const sync = () => setBarHeight(el.offsetHeight);
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`z-50 w-full ${
        menuOpen ? "fixed inset-x-0 top-0 bg-white" : "relative"
      }`}
    >
      <div ref={barRef} className="relative z-50">
      <FullWidth className="flex items-center justify-between gap-3 py-3">
        <Link href="/" aria-label="Растежник начало" className="min-w-0 shrink">
          <Logo variant="header" tone="green" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex lg:gap-11">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="whitespace-nowrap text-primary transition-colors hover:opacity-80"
            >
              <NavText tone="inherit">{link.label}</NavText>
            </Link>
          ))}
          {loggedIn ? (
            <ProfileMenu />
          ) : (
            <div className="flex items-center gap-3">
              <Button
                showArrow={false}
                onClick={() => {
                  login();
                  router.push("/dashboard");
                }}
              >
                Вход
              </Button>
              <Button showArrow={false} href="/questionnaires">
                Регистрация
              </Button>
            </div>
          )}
        </nav>

        <button
          type="button"
          className="relative z-50 flex h-11 w-11 shrink-0 items-center justify-center md:hidden"
          aria-expanded={menuOpen}
          aria-controls="dashboard-mobile-nav"
          aria-label={menuOpen ? "Затвори менюто" : "Отвори менюто"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="relative block h-4 w-5" aria-hidden>
            <span
              className={`absolute left-0 top-0 block h-[3px] w-5 bg-primary transition-transform duration-200 ${
                menuOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-[7px] block h-[3px] w-5 bg-primary transition-opacity duration-200 ${
                menuOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute left-0 top-[14px] block h-[3px] w-5 bg-primary transition-transform duration-200 ${
                menuOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </FullWidth>
      </div>

      <div
        className="md:hidden"
        aria-hidden={!menuOpen}
        inert={!menuOpen ? true : undefined}
      >
        <MobileNav
          id="dashboard-mobile-nav"
          open={menuOpen}
          onClose={closeMenu}
          loggedIn={loggedIn}
          barHeight={barHeight}
        />
      </div>
    </header>
  );
}
