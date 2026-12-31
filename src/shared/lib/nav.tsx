import { ReactNode, useEffect } from "react";

type Dir = "up" | "down" | "left" | "right";

function getScope(): HTMLElement {
  const scopes = document.querySelectorAll<HTMLElement>("[data-nav-scope]");
  return scopes.length ? scopes[scopes.length - 1] : document.body;
}

function hasRect(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
}

function clickable(el: HTMLElement) {
  return (
    !el.hasAttribute("disabled") && !el.hasAttribute("data-dead") && hasRect(el)
  );
}

function getItems(scope: HTMLElement): HTMLElement[] {
  return Array.from(scope.querySelectorAll<HTMLElement>("[data-nav]")).filter(
    clickable,
  );
}

function focusInitial(scope: HTMLElement, list: HTMLElement[]) {
  const init = scope.querySelector<HTMLElement>("[data-nav-initial]");
  const target = init && hasRect(init) ? init : list[0];
  if (target) target.focus({ preventScroll: true });
}

function move(dir: Dir): boolean {
  const scope = getScope();
  const list = getItems(scope);
  if (!list.length) return false;
  const active = document.activeElement as HTMLElement | null;
  const current =
    active && active.hasAttribute("data-nav") && scope.contains(active)
      ? active
      : null;
  if (!current) {
    focusInitial(scope, list);
    return true;
  }

  const r = current.getBoundingClientRect();
  const cx = r.left + r.width / 2,
    cy = r.top + r.height / 2;
  let best: HTMLElement | null = null;
  let bestScore = Infinity;

  for (const el of list) {
    if (el === current) continue;
    const b = el.getBoundingClientRect();
    const ex = b.left + b.width / 2,
      ey = b.top + b.height / 2;
    const dx = ex - cx,
      dy = ey - cy;
    let primary: number, orth: number, overlap: number;
    if (dir === "right") {
      if (dx < 8) continue;
      primary = dx;
      orth = Math.abs(dy);
      overlap = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
    } else if (dir === "left") {
      if (dx > -8) continue;
      primary = -dx;
      orth = Math.abs(dy);
      overlap = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
    } else if (dir === "down") {
      if (dy < 8) continue;
      primary = dy;
      orth = Math.abs(dx);
      overlap = Math.min(r.right, b.right) - Math.max(r.left, b.left);
    } else {
      if (dy > -8) continue;
      primary = -dy;
      orth = Math.abs(dx);
      overlap = Math.min(r.right, b.right) - Math.max(r.left, b.left);
    }
    if (
      overlap >
      Math.min(
        dir === "left" || dir === "right" ? r.height : r.width,
        dir === "left" || dir === "right" ? b.height : b.width,
      ) *
        0.5
    )
      orth *= 0.2;
    const score = primary + orth * 2.2;
    if (score < bestScore) {
      best = el;
      bestScore = score;
    }
  }
  if (best) {
    best.focus({ preventScroll: true });
    best.scrollIntoView({ block: "nearest", inline: "nearest" });
    return true;
  }
  return false;
}

const ARROWS: Record<string, Dir> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

export function NavProvider({
  onMove,
  children,
}: {
  onMove?: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    let lastMove = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.isContentEditable)
      )
        return;

      const dir = ARROWS[e.key];
      if (dir) {
        e.preventDefault();
        const now = performance.now();
        if (now - lastMove < 110) return;
        lastMove = now;
        if (move(dir)) onMove?.();
        return;
      }
      if (e.key === "Enter") {
        const a = document.activeElement as HTMLElement | null;
        if (!a || !a.hasAttribute("data-nav")) {
          e.preventDefault();
          const scope = getScope();
          focusInitial(scope, getItems(scope));
        }
        return;
      }
      if (e.key === "Tab") {
        const scope = getScope();
        const list = getItems(scope);
        if (!list.length) return;
        e.preventDefault();
        const idx = list.indexOf(document.activeElement as HTMLElement);
        const next =
          list[(idx + (e.shiftKey ? -1 : 1) + list.length) % list.length];
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: "nearest", inline: "nearest" });
        onMove?.();
        return;
      }
      if (e.key === "Escape" || e.key === "Backspace") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("app-back"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onMove]);

  return <>{children}</>;
}

/** Автофокус на [data-nav-initial] при смене экрана/оверлея. */
export function useNavFocus(deps: readonly unknown[]) {
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const scope = getScope();
      focusInitial(scope, getItems(scope));
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
