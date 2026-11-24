"use client";

import { usePathname } from "next/navigation";
import { useInsertionEffect, useLayoutEffect, useRef } from "react";

type NavigationLike = {
  currentEntry?: { key?: string } | null;
};

const positions = new Map<string, number>();

function currentKey() {
  const navigation = (window as Window & { navigation?: NavigationLike })
    .navigation;
  return navigation?.currentEntry?.key ?? null;
}

function jumpTo(y: number) {
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  // Chrome ignores the override unless layout is flushed first,
  // and then `scroll-behavior: smooth` animates the jump.
  html.getClientRects();
  window.scrollTo({ top: y, left: 0, behavior: "instant" });
  const scrolling = document.scrollingElement;
  if (scrolling) scrolling.scrollTop = y;
  html.scrollTop = y;
  document.body.scrollTop = y;
  html.style.scrollBehavior = previous;
}

/**
 * New pages open at the top, instantly.
 * Back and Forward restore the position of that history entry.
 * Hash targets are left to the anchor navigation.
 */
export function ScrollReset() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const keyRef = useRef<string | null>(null);
  const isTraverse = useRef(false);
  const hold = useRef(false);

  useLayoutEffect(() => {
    if (currentKey() && "scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    keyRef.current = currentKey();

    const onScroll = () => {
      if (hold.current || !keyRef.current) return;
      positions.set(keyRef.current, window.scrollY);
    };
    const onPop = () => {
      if (keyRef.current) positions.set(keyRef.current, window.scrollY);
      isTraverse.current = true;
      hold.current = true;
    };
    const onHash = () => {
      if (window.location.pathname !== previousPath.current) return;
      isTraverse.current = false;
      hold.current = false;
    };

    const onPageHide = () => {
      if ("scrollRestoration" in history) history.scrollRestoration = "auto";
    };
    const onPageShow = () => {
      if (currentKey() && "scrollRestoration" in history) {
        history.scrollRestoration = "manual";
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPop, true);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPop, true);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  useInsertionEffect(() => {
    const next = currentKey();
    if (!next) return;
    if (next !== keyRef.current && !isTraverse.current && keyRef.current) {
      positions.set(keyRef.current, window.scrollY);
    }
    keyRef.current = next;
  }, [pathname]);

  useLayoutEffect(() => {
    const pathChanged = previousPath.current !== pathname;
    previousPath.current = pathname;

    const traverse = isTraverse.current;
    isTraverse.current = false;

    const key = keyRef.current;
    if (!key) {
      hold.current = false;
      if (!pathChanged || traverse || window.location.hash) return;
      const frame = requestAnimationFrame(() => jumpTo(0));
      return () => cancelAnimationFrame(frame);
    }

    if (traverse) {
      jumpTo(positions.get(key) ?? 0);
      hold.current = false;
      return;
    }

    hold.current = false;
    if (!pathChanged || window.location.hash) return;

    jumpTo(0);
    positions.set(key, 0);
  }, [pathname]);

  return null;
}
