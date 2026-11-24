"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { login, logout } from "@/lib/authMock";
import { Label, NavText } from "@/components/ui/Typography";

const navLinks = [
  { label: "За Нас", href: "/about", icon: "/images/Za-nas.svg" },
  { label: "Въпросници", href: "/questionnaires", icon: "/images/icon-rub-01.svg" },
  { label: "Ресурси", href: "/resources", icon: "/images/resursi.svg" },
];

const itemClass =
  "flex min-h-11 w-full items-center text-left text-primary transition-opacity hover:opacity-80";

export function MobileNav({
  id,
  open,
  onClose,
  loggedIn,
  barHeight,
}: {
  id: string;
  open: boolean;
  onClose: () => void;
  loggedIn: boolean;
  barHeight: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <nav
      id={id}
      aria-label="Меню"
      aria-hidden={!open}
      inert={!open ? true : undefined}
      style={{ top: barHeight }}
      className={`fixed inset-x-0 bottom-0 z-40 overflow-y-auto overscroll-contain bg-white px-page pb-8 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
        open
          ? "translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-2 opacity-0"
      }`}
    >
      <ul className="flex flex-col pt-4">
        {navLinks.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              scroll={pathname !== link.href}
              onClick={onClose}
              className={`${itemClass} gap-3`}
            >
              <span className="flex h-10 w-12 shrink-0 items-center">
                <Image
                  src={link.icon}
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-auto max-w-12 object-contain"
                />
              </span>
              <NavText tone="inherit">{link.label}</NavText>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-5 border-t border-border-green pt-5">
        <Label as="p" tone="muted" className="mb-1">
          Моят профил
        </Label>
        {loggedIn ? (
          <ul className="flex flex-col">
            <li>
              <Link href="/dashboard" onClick={onClose} className={itemClass}>
                <NavText tone="inherit">Табло</NavText>
              </Link>
            </li>
            <li>
              <Link href="/profile" onClick={onClose} className={itemClass}>
                <NavText tone="inherit">Профил</NavText>
              </Link>
            </li>
            <li>
              <button
                type="button"
                className={itemClass}
                onClick={() => {
                  onClose();
                  logout();
                  window.location.assign("/");
                }}
              >
                <NavText tone="inherit">Изход</NavText>
              </button>
            </li>
          </ul>
        ) : (
          <ul className="flex flex-col">
            <li>
              <button
                type="button"
                className={itemClass}
                onClick={() => {
                  onClose();
                  login();
                  router.push("/dashboard");
                }}
              >
                <NavText tone="inherit">Вход</NavText>
              </button>
            </li>
            <li>
              <Link
                href="/questionnaires"
                onClick={onClose}
                className={itemClass}
              >
                <NavText tone="inherit">Регистрация</NavText>
              </Link>
            </li>
          </ul>
        )}
      </div>
    </nav>,
    document.body,
  );
}
