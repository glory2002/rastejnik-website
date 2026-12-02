"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  createDashboardChild,
  dashboardChildren as initialDashboardChildren,
  resultTierColor,
  resultTierColorLight,
  updateDashboardChild,
  type DashboardCell,
  type DashboardChild,
  type DashboardTable,
  type EarlyDevelopmentBand,
  type ParentalDomainScore,
  type ParentalQuestionnaireResult,
} from "@/data/dashboardMock";
import { feedbackForScore, type DomainGuidance } from "@/data/questionBank";
import { specialistDomainGuidance } from "@/data/parentalSpecialist";
import type { QuestionnaireAccent } from "@/data/questionnaires";
import {
  BoyAvatar,
  GirlAvatar,
} from "@/components/icons/ChildAvatarIcons";
import { PlusMarkIcon } from "@/components/icons/PlusMarkIcon";
import { TokenIcon } from "@/components/icons/TokenIcon";
import { Button, LinkButton, UnderlineLinkButton } from "@/components/ui/Button";
import { NumberInput } from "@/components/ui/NumberInput";
import { Select } from "@/components/ui/Select";
import { cardGapClass, cardSurfaceClass } from "@/components/ui/cardSurface";
import {
  Action,
  Body,
  Heading,
  Label,
  Meta,
} from "@/components/ui/Typography";

const formInputClassName =
  "w-full border-[1.5px] border-border bg-white px-4 py-3 text-base text-primary-dark outline-none transition-colors focus:border-primary";

export const ageAccentTabActive: Record<QuestionnaireAccent, string> = {
  pink: "border-accent-pink bg-accent-pink text-white",
  orange: "border-accent-orange bg-accent-orange text-white",
  green: "border-primary bg-primary text-white",
  blue: "border-accent-blue bg-accent-blue text-white",
};

/** Same chevron mark as the primary button / link arrow (`arrow-link.svg`). */
function ButtonArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 14.2411 22"
      fill="none"
      aria-hidden
    >
      <path
        d="M4.74702 1.56625L2.71633e-07 6.30549L4.74702 10.9553L6.82041e-07 15.6945L4.74702 20.4337L14.2411 10.9553L4.74702 1.56625Z"
        fill="currentColor"
      />
    </svg>
  );
}

type GuidancePayload = {
  domain: string;
  intervalLabel: string;
  percentage: number;
  guidance?: Record<string, DomainGuidance>;
};

function guidanceParagraphs(text: string): string[] {
  return text
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function GuidancePopup({
  payload,
  onClose,
}: {
  payload: GuidancePayload;
  onClose: () => void;
}) {
  const [guidanceOpen, setGuidanceOpen] = useState(false);
  const feedback = feedbackForScore(
    payload.domain,
    payload.percentage,
    payload.guidance,
  );
  const paragraphs = guidanceParagraphs(feedback);
  const visible = guidanceOpen ? paragraphs : paragraphs.slice(0, 2);
  const canExpand = !guidanceOpen && paragraphs.length > 2;

  useEffect(() => {
    setGuidanceOpen(false);
  }, [payload.domain, payload.percentage, payload.guidance]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-dark/40 px-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guidance-popup-title"
        className={`relative max-h-[min(90dvh,820px)] w-full overflow-y-auto bg-white p-6 shadow-[0_16px_48px_rgba(31,66,35,0.2)] md:p-8 ${
          paragraphs.length > 2 ? "max-w-[640px]" : "max-w-[440px]"
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Затвори"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center text-primary transition-opacity hover:opacity-70"
        >
          <PlusMarkIcon className="h-5 w-5 rotate-45" />
        </button>

        <div className="flex flex-col gap-4 pr-6">
          <div className="flex flex-col gap-1">
            <Meta>{payload.intervalLabel}</Meta>
            <Heading id="guidance-popup-title" size="sm" tone="dark">
              {payload.domain}
            </Heading>
          </div>

          <div
            className="inline-flex w-fit items-center px-3.5 py-2"
            style={{
              backgroundColor: resultTierColorLight(payload.percentage),
            }}
          >
            <Heading
              as="span"
              size="sm"
              tone="inherit"
              style={{ color: resultTierColor(payload.percentage) }}
            >
              {payload.percentage}%
            </Heading>
          </div>

          <div className="flex flex-col items-start gap-4">
            <Meta as="p">Насоки</Meta>
            <div className="flex w-full flex-col gap-4 text-left text-[16px] leading-[1.55] text-primary-dark">
              {visible.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            {canExpand ? (
              <UnderlineLinkButton onClick={() => setGuidanceOpen(true)}>
                Прочети още
              </UnderlineLinkButton>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function PencilIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden
    >
      <path
        d="M13.586 2.586a2 2 0 0 1 2.828 2.828l-9.5 9.5L3 16l1.086-3.914 9.5-9.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 3.5 16.5 7.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChildTabs({
  childList,
  activeId,
  onSelect,
  onAddChild,
  onEditChild,
}: {
  childList: DashboardChild[];
  activeId: string;
  onSelect: (id: string) => void;
  onAddChild: () => void;
  onEditChild: () => void;
}) {
  return (
    <div className="flex flex-col max-md:gap-4">
      <Heading as="h2" size="sm" className="md:hidden">
        Моите деца
      </Heading>
      <div className="flex flex-wrap items-center gap-3 max-md:flex-col max-md:items-stretch max-md:gap-0">
        <div className="contents max-md:flex max-md:w-full max-md:flex-col max-md:gap-3">
          {childList.map((child) => {
            const isActive = child.id === activeId;
            const accentHoverClasses =
              child.gender === "girl"
                ? "hover:border-accent-pink hover:text-accent-pink"
                : "hover:border-accent-blue hover:text-accent-blue";
            const activeColorClasses =
              child.gender === "girl"
                ? "border-accent-pink bg-white text-accent-pink"
                : "border-accent-blue bg-white text-accent-blue";
            const Avatar = child.gender === "girl" ? GirlAvatar : BoyAvatar;
            return (
              <div
                key={child.id}
                className={`flex items-center rounded-full border-[1.5px] transition-colors max-md:w-full ${
                  isActive
                    ? activeColorClasses
                    : `border-border bg-white text-primary-dark ${accentHoverClasses}`
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(child.id)}
                  className="group flex min-w-0 items-center gap-2.5 py-1 pl-2.5 pr-1.5 max-md:flex-1 md:py-2.5 md:pl-3"
                >
                  <Avatar className="baby-avatar-blink h-10 w-10 shrink-0 md:h-12 md:w-12" />
                  <span className="flex min-w-0 flex-col items-start leading-tight">
                    <Heading as="span" size="sm" tone="inherit">
                      {child.name}
                    </Heading>
                    <Action as="span" tone="inherit" className="font-medium normal-case opacity-70">
                      {child.ageLabel}
                    </Action>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onEditChild}
                  tabIndex={isActive ? 0 : -1}
                  aria-hidden={!isActive}
                  aria-label={`Редактирай ${child.name}`}
                  className={`mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-70 ${
                    isActive ? "opacity-100" : "invisible pointer-events-none"
                  }`}
                >
                  <PencilIcon className="h-[18px] w-[18px]" />
                </button>
              </div>
            );
          })}
        </div>

        <Button
          size="l"
          icon="plus"
          className="w-full max-md:mt-5 max-md:h-14! max-md:py-2! md:ml-auto md:w-auto"
          onClick={onAddChild}
        >
          Добави дете
        </Button>
      </div>
    </div>
  );
}

function ChildFormModal({
  mode,
  initial,
  onClose,
  onSave,
}: {
  mode: "add" | "edit";
  initial?: DashboardChild;
  onClose: () => void;
  onSave: (child: DashboardChild) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [birthMonth, setBirthMonth] = useState(initial?.birthMonth ?? "");
  const [gender, setGender] = useState(
    initial ? (initial.gender === "girl" ? "Момиче" : "Момче") : "",
  );
  const [birthOrder, setBirthOrder] = useState("");
  const [fullTerm, setFullTerm] = useState("");
  const [childcare, setChildcare] = useState("");

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const canSave =
    name.trim().length > 0 &&
    birthMonth.length > 0 &&
    (gender === "Момче" || gender === "Момиче");

  function handleSave() {
    if (!canSave) return;
    const input = {
      name,
      birthMonth,
      gender: gender as "Момче" | "Момиче",
    };
    onSave(
      mode === "edit" && initial
        ? updateDashboardChild(initial, input)
        : createDashboardChild(input),
    );
  }

  const titleId = mode === "edit" ? "edit-child-title" : "add-child-title";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-dark/40 px-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative max-h-[min(90dvh,720px)] w-full max-w-[520px] overflow-y-auto bg-white p-6 shadow-[0_16px_48px_rgba(31,66,35,0.2)] md:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Затвори"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center text-primary transition-opacity hover:opacity-70"
        >
          <PlusMarkIcon className="h-5 w-5 rotate-45" />
        </button>

        <div className="flex flex-col gap-6 pr-4">
          <div className="flex flex-col gap-1">
            <Heading id={titleId} size="sm">
              {mode === "edit" ? "Редактирай дете" : "Добави дете"}
            </Heading>
            <Body tone="muted" className="text-action leading-[1.4]">
              {mode === "edit"
                ? "Променете данните за детето — резултатите от тестовете се запазват."
                : "Въведете данните за детето — после можете да попълвате тестове от таблото."}
            </Body>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 sm:col-span-2">
              <Label>Име / псевдоним</Label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={formInputClassName}
              />
            </label>
            <label className="flex flex-col gap-2">
              <Label>Месец и година на раждане</Label>
              <input
                required
                type="month"
                value={birthMonth}
                onChange={(e) => setBirthMonth(e.target.value)}
                className={formInputClassName}
              />
            </label>
            <label className="flex flex-col gap-2">
              <Label>Пол</Label>
              <Select
                required
                value={gender}
                onChange={setGender}
                options={["Момче", "Момиче"]}
              />
            </label>
            <label className="flex flex-col gap-2">
              <Label>Кое поред дете</Label>
              <NumberInput
                min={1}
                value={birthOrder}
                onChange={(e) => setBirthOrder(e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-2">
              <Label>Родено на термин</Label>
              <Select
                value={fullTerm}
                onChange={setFullTerm}
                options={["Да", "Не"]}
              />
            </label>
            <label className="flex flex-col gap-2 sm:col-span-2">
              <Label>Посещава ли детско заведение</Label>
              <Select
                value={childcare}
                onChange={setChildcare}
                options={["Да", "Не", "Понякога"]}
              />
            </label>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-end gap-3">
            <LinkButton icon="none" onClick={onClose}>
              Отказ
            </LinkButton>
            <Button size="l" disabled={!canSave} onClick={handleSave}>
              Запази
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A single status marker inside a table cell — one child cell can hold
 * more than one (e.g. two tests recorded close together in the same
 * column), so this only renders the circle itself. */
function StatusCircle({
  cell,
  onTogglePending,
  pendingOpen,
  domain,
  intervalLabel,
  onOpenGuidance,
}: {
  cell: DashboardCell;
  onTogglePending?: () => void;
  pendingOpen?: boolean;
  domain?: string;
  intervalLabel?: string;
  onOpenGuidance?: (payload: GuidancePayload) => void;
}) {
  const box = "inline-flex min-w-[64px] px-3.5 py-2.5";

  if (cell.kind === "na") {
    return (
      <div className={`${box} shrink-0 items-center justify-center`}>
        <span className="text-meta font-bold uppercase text-primary-dark/40">
          Няма
        </span>
      </div>
    );
  }

  if (cell.kind === "upcoming") {
    return (
      <div className={`${box} shrink-0 items-center justify-center`}>
        <span className="text-meta font-bold uppercase text-primary-dark/40">
          Предстои
        </span>
      </div>
    );
  }

  if (cell.kind === "done") {
    const canOpen =
      Boolean(domain && intervalLabel && onOpenGuidance);

    return (
      <div className="flex shrink-0 items-center gap-2">
        {cell.values.map((value, i) => {
          if (!canOpen) {
            return (
              <div
                key={i}
                className={`${box} shrink-0 items-center justify-center gap-1.5`}
                style={{ backgroundColor: resultTierColorLight(value) }}
              >
                <span
                  className="text-label font-bold"
                  style={{ color: resultTierColor(value) }}
                >
                  {value}%
                </span>
              </div>
            );
          }

          return (
            <button
              key={i}
              type="button"
              onClick={() =>
                onOpenGuidance?.({
                  domain: domain!,
                  intervalLabel: intervalLabel!,
                  percentage: value,
                })
              }
              aria-label={`Насоки за ${domain}, ${intervalLabel}: ${value}%`}
              className={`group relative ${box} shrink-0 cursor-pointer items-center justify-center gap-1.5 transition-[filter,transform] duration-150 hover:brightness-[0.96] hover:ring-2 hover:ring-secondary/50 active:scale-[0.98]`}
              style={{ backgroundColor: resultTierColorLight(value) }}
            >
              <span
                className="text-label font-bold"
                style={{ color: resultTierColor(value) }}
              >
                {value}%
              </span>
              <ButtonArrowIcon className="h-[14px] w-[9px] shrink-0 text-primary-dark/40 transition-colors duration-150 group-hover:text-secondary" />
              <span
                role="tooltip"
                className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-[calc(100%+10px)] whitespace-nowrap bg-primary-dark px-2.5 py-1 text-meta font-bold uppercase tracking-[0.04em] text-white opacity-0 shadow-[0_6px_16px_rgba(31,66,35,0.18)] transition-opacity duration-150 group-hover:opacity-100"
              >
                Насоки
                <span
                  aria-hidden
                  className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-primary-dark"
                />
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  // pending — always looks like a link (underline), not hover-only
  return (
    <PendingFillControl
      prompt={cell.prompt}
      href={cell.href}
      open={Boolean(pendingOpen)}
      onToggle={onTogglePending}
    />
  );
}

/** Portaled popover so the table's overflow-x scroll doesn't clip it. */
function PendingFillControl({
  prompt,
  href,
  open,
  onToggle,
  size = "l",
}: {
  prompt: string;
  href: string;
  open: boolean;
  onToggle?: () => void;
  size?: "l" | "s";
}) {
  const triggerRef = useRef<HTMLElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null,
  );

  useLayoutEffect(() => {
    if (!open) {
      setCoords(null);
      return;
    }

    function updatePosition() {
      const el = triggerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setCoords({
        top: rect.bottom + 10,
        left: rect.left + rect.width / 2,
      });
    }

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest("[data-pending-column]")) return;
      onToggle?.();
    }

    // Defer so the opening click doesn't immediately close it.
    const id = window.setTimeout(() => {
      document.addEventListener("pointerdown", onPointerDown);
    }, 0);

    return () => {
      window.clearTimeout(id);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, onToggle]);

  return (
    <div className="relative shrink-0">
      <UnderlineLinkButton
        ref={triggerRef}
        size={size}
        onClick={(event) => {
          event.stopPropagation();
          onToggle?.();
        }}
        aria-expanded={open}
      >
        Попълни
      </UnderlineLinkButton>

      {open &&
        coords &&
        createPortal(
          <div
            ref={popoverRef}
            className="fixed z-50 w-max max-w-[360px] -translate-x-1/2 bg-primary-dark px-4 py-3 text-center text-white shadow-[0_12px_32px_rgba(31,66,35,0.25)]"
            style={{ top: coords.top, left: coords.left }}
          >
            <p className="whitespace-nowrap text-[14px] leading-[1.3]">{prompt}</p>
            <Button href={href} size="s" className="mt-2">
              Започни сега
            </Button>
            <span
              aria-hidden
              className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-primary-dark"
            />
          </div>,
          document.body,
        )}
    </div>
  );
}

const LABEL_COLUMN_WIDTH = 176;

/**
 * Columns where every domain cell is the same status label/action
 * (Няма / Предстои / Попълни) — one questionnaire or one state covers all
 * rows, so we shouldn't repeat the label four times.
 */
function cellsMatchUniform(a: DashboardCell, b: DashboardCell): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === "na" || a.kind === "upcoming") return true;
  if (a.kind === "pending" && b.kind === "pending") {
    return a.href === b.href && a.prompt === b.prompt;
  }
  return false;
}

function getUniformStatusColumns(table: DashboardTable): Set<number> {
  const result = new Set<number>();
  const { domains, columns, rows } = table;
  if (domains.length === 0) return result;

  for (let col = 0; col < columns.length; col++) {
    const cells = domains.map((domain) => rows[domain]?.[col]);
    const first = cells[0];
    if (!first) continue;
    if (first.kind !== "na" && first.kind !== "upcoming" && first.kind !== "pending") {
      continue;
    }
    if (cells.every((cell) => cell != null && cellsMatchUniform(first, cell))) {
      result.add(col);
    }
  }
  return result;
}

export function ResultsTable({
  table,
  resetKey,
  labelWidth = LABEL_COLUMN_WIDTH,
}: {
  table: DashboardTable;
  /** Resets horizontal scroll when the active child changes. */
  resetKey: string;
  /** Width of the sticky domain column. Wider labels need more room. */
  labelWidth?: number;
}) {
  const [openPending, setOpenPending] = useState<string | null>(null);
  const [guidance, setGuidance] = useState<GuidancePayload | null>(null);
  const [columnIndex, setColumnIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [scrollMetrics, setScrollMetrics] = useState({
    scrollLeft: 0,
    scrollWidth: 1,
    clientWidth: 1,
  });
  const columnCount = table.columns.length;
  const domainCount = table.domains.length;
  const uniformStatusColumns = getUniformStatusColumns(table);
  const maxScroll = Math.max(
    0,
    scrollMetrics.scrollWidth - scrollMetrics.clientWidth,
  );
  const showScrollbar = maxScroll > 2;
  const thumbRatio = Math.min(
    1,
    scrollMetrics.clientWidth / scrollMetrics.scrollWidth,
  );
  const thumbWidthPct = Math.max(thumbRatio * 100, 10);
  const thumbLeftPct =
    maxScroll > 0
      ? (scrollMetrics.scrollLeft / maxScroll) * (100 - thumbWidthPct)
      : 0;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }

    function updateScrollHints() {
      const node = scrollRef.current;
      if (!node) return;
      const { scrollLeft, scrollWidth, clientWidth } = node;
      setScrollMetrics({ scrollLeft, scrollWidth, clientWidth });
      setCanScrollLeft(scrollLeft > 2);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 2);
    }

    updateScrollHints();
    el.addEventListener("scroll", updateScrollHints, { passive: true });
    const observer = new ResizeObserver(updateScrollHints);
    observer.observe(el);

    return () => {
      el.removeEventListener("scroll", updateScrollHints);
      observer.disconnect();
    };
  }, [resetKey, columnCount]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ left: 0 });
    setOpenPending(null);
    setGuidance(null);
    setColumnIndex(0);
  }, [resetKey]);

  const activeColumn =
    columnCount === 0 ? 0 : Math.min(columnIndex, columnCount - 1);

  function showColumn(next: number) {
    setColumnIndex(Math.min(Math.max(next, 0), Math.max(columnCount - 1, 0)));
    setOpenPending(null);
    setGuidance(null);
  }

  function scrollByThumbDelta(clientX: number, startX: number, startScroll: number) {
    const track = trackRef.current;
    const scroller = scrollRef.current;
    if (!track || !scroller || maxScroll <= 0) return;
    const trackWidth = track.clientWidth;
    const thumbWidth = (thumbWidthPct / 100) * trackWidth;
    const scrollableTrack = Math.max(1, trackWidth - thumbWidth);
    const dx = clientX - startX;
    scroller.scrollLeft = startScroll + (dx / scrollableTrack) * maxScroll;
  }

  function onThumbPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startScroll = scrollRef.current?.scrollLeft ?? 0;
    const thumb = event.currentTarget;
    thumb.setPointerCapture(event.pointerId);

    function onMove(ev: PointerEvent) {
      scrollByThumbDelta(ev.clientX, startX, startScroll);
    }
    function onUp(ev: PointerEvent) {
      thumb.releasePointerCapture(ev.pointerId);
      thumb.removeEventListener("pointermove", onMove);
      thumb.removeEventListener("pointerup", onUp);
    }
    thumb.addEventListener("pointermove", onMove);
    thumb.addEventListener("pointerup", onUp);
  }

  function onTrackPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const track = trackRef.current;
    const scroller = scrollRef.current;
    if (!track || !scroller || maxScroll <= 0) return;
    const rect = track.getBoundingClientRect();
    const clickRatio = (event.clientX - rect.left) / rect.width;
    const thumbWidth = (thumbWidthPct / 100) * rect.width;
    const targetCenter =
      clickRatio * rect.width - thumbWidth / 2;
    const scrollableTrack = Math.max(1, rect.width - thumbWidth);
    scroller.scrollLeft = (targetCenter / scrollableTrack) * maxScroll;
  }

  return (
    <>
      <div className="flex w-full flex-col gap-1.5">
        <div className="border-[1.5px] border-border bg-white md:hidden">
          <div className="grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center px-3 py-5">
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-border bg-white text-primary disabled:pointer-events-none disabled:opacity-40"
              aria-label="Предишен период"
              disabled={activeColumn === 0}
              onClick={() => showColumn(activeColumn - 1)}
            >
              <ButtonArrowIcon className="h-[14px] w-[9px] -scale-x-100" />
            </button>
            <div
              aria-live="polite"
              className="px-3 text-center text-label font-bold text-primary"
            >
              {table.columns[activeColumn]}
            </div>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center justify-self-end rounded-full border-[1.5px] border-border bg-white text-primary disabled:pointer-events-none disabled:opacity-40"
              aria-label="Следващ период"
              disabled={activeColumn >= columnCount - 1}
              onClick={() => showColumn(activeColumn + 1)}
            >
              <ButtonArrowIcon className="h-[14px] w-[9px]" />
            </button>
          </div>

          {table.domains.map((domain, domainIndex) => {
            const cell = table.rows[domain]?.[activeColumn];
            if (!cell) return null;
            const key = `${domain}-${activeColumn}`;
            return (
              <div
                key={domain}
                className={`flex min-h-[4.75rem] items-center justify-between gap-3 px-4 py-4 max-[22rem]:min-h-[6rem] ${
                  domainIndex > 0 ? "border-t border-border-subtle" : ""
                }`}
              >
                <div className="min-w-0 flex-1 text-left text-[16px] font-bold leading-[1.3] text-primary-dark">
                  {domain}
                </div>
                <div className="shrink-0">
                  <StatusCircle
                    cell={cell}
                    domain={domain}
                    intervalLabel={table.columns[activeColumn]}
                    pendingOpen={openPending === key}
                    onTogglePending={() =>
                      setOpenPending((current) =>
                        current === key ? null : key,
                      )
                    }
                    onOpenGuidance={setGuidance}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div
          className={`relative border-[1.5px] border-border bg-white max-md:hidden ${
            columnCount === 1 ? "w-max max-w-full" : "w-full"
          }`}
        >
          <div
            ref={scrollRef}
            className="results-table-scroll w-full overflow-x-auto"
          >
            <div
              className={columnCount === 1 ? "grid w-max" : "grid w-full"}
              style={{
                // Grow columns to fill the desktop width; keep a 120px floor so
                // many months still overflow and scroll on narrower viewports.
                // A single result column stays beside its label.
                minWidth: columnCount === 1 ? undefined : labelWidth + columnCount * 120,
                gridTemplateColumns: `${labelWidth}px repeat(${columnCount}, ${
                  columnCount === 1 ? "160px" : "minmax(120px, 1fr)"
                })`,
                gridTemplateRows: `auto repeat(${domainCount}, minmax(4.75rem, auto))`,
              }}
            >
              <div
                className="sticky left-0 z-10 bg-primary-wash"
                style={{
                  width: labelWidth,
                  gridRow: 1,
                  gridColumn: 1,
                }}
              />
              {table.columns.map((label, columnIndex) => (
                <div
                  key={label}
                  className="bg-primary-wash px-3 py-5 text-center text-label font-bold text-primary"
                  style={{ gridRow: 1, gridColumn: columnIndex + 2 }}
                >
                  {label}
                </div>
              ))}

              {table.domains.map((domain, domainIndex) => (
                <div
                  key={`${domain}-label`}
                  className={`sticky left-0 z-10 flex items-center bg-white px-4 py-4 text-left text-[16px] font-bold leading-[1.3] text-primary-dark ${
                    domainIndex > 0 ? "border-t border-border-subtle" : ""
                  }`}
                  style={{
                    width: labelWidth,
                    gridRow: domainIndex + 2,
                    gridColumn: 1,
                  }}
                >
                  {domain}
                </div>
              ))}

              {table.domains.map((domain, domainIndex) =>
                (table.rows[domain] ?? []).map((cell, columnIndex) => {
                  const key = `${domain}-${columnIndex}`;
                  const isUniformStatus =
                    uniformStatusColumns.has(columnIndex);

                  if (isUniformStatus && domainIndex > 0) {
                    return null;
                  }

                  const isUniformAnchor =
                    isUniformStatus && domainIndex === 0;

                  return (
                    <div
                      key={key}
                      className={
                        isUniformAnchor
                          ? "flex self-stretch items-stretch justify-center px-1.5 py-1.5"
                          : `flex items-center justify-center px-2 py-4 ${
                              domainIndex > 0
                                ? "border-t border-border-subtle"
                                : ""
                            }`
                      }
                      style={
                        isUniformAnchor
                          ? {
                              gridRow: `2 / span ${domainCount}`,
                              gridColumn: columnIndex + 2,
                            }
                          : {
                              gridRow: domainIndex + 2,
                              gridColumn: columnIndex + 2,
                            }
                      }
                    >
                      {isUniformAnchor ? (
                        <div
                          data-pending-column={cell.kind === "pending" ? "" : undefined}
                          onClick={
                            cell.kind === "pending"
                              ? () =>
                                  setOpenPending((current) =>
                                    current === key ? null : key,
                                  )
                              : undefined
                          }
                          className={`flex h-full w-full items-center justify-center border border-dashed border-primary-wash bg-primary-mist transition-colors ${
                            cell.kind === "pending"
                              ? "group/fill cursor-pointer hover:bg-cream focus-within:bg-cream has-[[aria-expanded=true]]:bg-cream"
                              : ""
                          }`}
                        >
                          <StatusCircle
                            cell={cell}
                            domain={domain}
                            intervalLabel={table.columns[columnIndex]}
                            pendingOpen={openPending === key}
                            onTogglePending={() =>
                              setOpenPending((current) =>
                                current === key ? null : key,
                              )
                            }
                            onOpenGuidance={setGuidance}
                          />
                        </div>
                      ) : (
                        <StatusCircle
                          cell={cell}
                          domain={domain}
                          intervalLabel={table.columns[columnIndex]}
                          pendingOpen={openPending === key}
                          onTogglePending={() =>
                            setOpenPending((current) =>
                              current === key ? null : key,
                            )
                          }
                          onOpenGuidance={setGuidance}
                        />
                      )}
                    </div>
                  );
                }),
              )}
            </div>
          </div>

          {/* Soft edge fades when more months are off-screen. */}
          {showScrollbar && (
            <>
              <div
                aria-hidden
                className={`pointer-events-none absolute inset-y-0 z-20 w-10 bg-gradient-to-r from-white to-transparent transition-opacity duration-200 ${
                  canScrollLeft ? "opacity-100" : "opacity-0"
                }`}
                style={{ left: labelWidth }}
              />
              <div
                aria-hidden
                className={`pointer-events-none absolute inset-y-0 right-0 z-20 w-14 bg-gradient-to-l from-white via-white/85 to-transparent transition-opacity duration-200 ${
                  canScrollRight ? "opacity-100" : "opacity-0"
                }`}
              />
            </>
          )}
        </div>

        <div
          ref={trackRef}
          role={showScrollbar ? "scrollbar" : undefined}
          aria-hidden={showScrollbar ? undefined : true}
          aria-orientation={showScrollbar ? "horizontal" : undefined}
          aria-controls={showScrollbar ? "results-table-scroll" : undefined}
          aria-valuenow={showScrollbar ? Math.round(scrollMetrics.scrollLeft) : undefined}
          aria-valuemin={showScrollbar ? 0 : undefined}
          aria-valuemax={showScrollbar ? Math.round(maxScroll) : undefined}
          className={`relative h-2 w-full max-md:hidden ${
            showScrollbar
              ? "cursor-pointer bg-primary-wash"
              : "pointer-events-none bg-transparent"
          }`}
          onPointerDown={showScrollbar ? onTrackPointerDown : undefined}
        >
          {showScrollbar && (
            <div
              className="absolute top-0 h-full cursor-grab active:cursor-grabbing"
              style={{
                width: `${thumbWidthPct}%`,
                left: `${thumbLeftPct}%`,
                backgroundImage:
                  "linear-gradient(90deg, var(--color-primary-wash) 0%, var(--color-primary) 72%, color-mix(in srgb, var(--color-primary) 55%, var(--color-primary-dark) 45%) 100%)",
              }}
              onPointerDown={onThumbPointerDown}
            />
          )}
        </div>
      </div>

      {guidance && (
        <GuidancePopup
          payload={guidance}
          onClose={() => setGuidance(null)}
        />
      )}
    </>
  );
}

/**
 * Several anonymous completions of the parent–specialist questionnaire.
 * Domains stay on the rows. On a phone, one specialist at a time.
 * From the tablet up, the fills are numbered columns. Only whole columns
 * stay in view, and the rest scroll. The word „Специалист“ is once.
 * No personal names and no specialist type.
 * A missing completion is omitted, so the row never ends in an empty cell.
 */
function SpecialistFillsTable({
  fills,
  onOpen,
}: {
  fills: ParentalDomainScore[][];
  onOpen: (domain: string, percentage: number) => void;
}) {
  const domains = fills[0]?.map((score) => score.domain) ?? [];
  const frameRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [columnFit, setColumnFit] = useState(fills.length);
  const [scrollMetrics, setScrollMetrics] = useState({
    scrollLeft: 0,
    scrollWidth: 1,
    clientWidth: 1,
  });
  const maxScroll = Math.max(
    0,
    scrollMetrics.scrollWidth - scrollMetrics.clientWidth,
  );
  const showScrollbar = maxScroll > 2;
  const thumbRatio = Math.min(
    1,
    scrollMetrics.clientWidth / scrollMetrics.scrollWidth,
  );
  const thumbWidthPct = Math.max(thumbRatio * 100, 10);
  const thumbLeftPct =
    maxScroll > 0
      ? (scrollMetrics.scrollLeft / maxScroll) * (100 - thumbWidthPct)
      : 0;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    function updateScrollHints() {
      const node = scrollRef.current;
      const frame = frameRef.current;
      if (!node || !frame) return;
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const room = frame.clientWidth - 10.5 * rem;
      const nextFit = Math.min(
        fills.length,
        Math.max(1, Math.floor(room / (3 * rem))),
      );
      setColumnFit((current) => (current === nextFit ? current : nextFit));
      const { scrollLeft, scrollWidth, clientWidth } = node;
      setScrollMetrics({ scrollLeft, scrollWidth, clientWidth });
    }

    updateScrollHints();
    el.addEventListener("scroll", updateScrollHints, { passive: true });
    const observer = new ResizeObserver(updateScrollHints);
    observer.observe(el);
    if (frameRef.current) observer.observe(frameRef.current);
    return () => {
      el.removeEventListener("scroll", updateScrollHints);
      observer.disconnect();
    };
  }, [fills.length]);

  function scrollByThumbDelta(clientX: number, startX: number, startScroll: number) {
    const track = trackRef.current;
    const scroller = scrollRef.current;
    if (!track || !scroller || maxScroll <= 0) return;
    const trackWidth = track.clientWidth;
    const thumbWidth = (thumbWidthPct / 100) * trackWidth;
    const scrollableTrack = Math.max(1, trackWidth - thumbWidth);
    scroller.scrollLeft =
      startScroll + ((clientX - startX) / scrollableTrack) * maxScroll;
  }

  function onThumbPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startScroll = scrollRef.current?.scrollLeft ?? 0;
    const thumb = event.currentTarget;
    thumb.setPointerCapture(event.pointerId);

    function onMove(ev: PointerEvent) {
      scrollByThumbDelta(ev.clientX, startX, startScroll);
    }
    function onUp(ev: PointerEvent) {
      thumb.releasePointerCapture(ev.pointerId);
      thumb.removeEventListener("pointermove", onMove);
      thumb.removeEventListener("pointerup", onUp);
    }
    thumb.addEventListener("pointermove", onMove);
    thumb.addEventListener("pointerup", onUp);
  }

  const shown = Math.min(activeIndex, Math.max(fills.length - 1, 0));
  const shownFill = fills[shown] ?? [];
  const scrollerWidth =
    columnFit >= fills.length
      ? "100%"
      : `calc(10.5rem + ${columnFit} * 3rem)`;

  return (
    <>
      <div className="flex flex-col md:hidden">
        <div className="grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center pb-2">
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-border bg-white text-primary disabled:pointer-events-none disabled:opacity-40"
            aria-label="Предишен специалист"
            disabled={shown === 0}
            onClick={() => setActiveIndex((index) => Math.max(0, index - 1))}
          >
            <ButtonArrowIcon className="h-[14px] w-[9px] -scale-x-100" />
          </button>
          <div
            aria-live="polite"
            className="px-2 text-center text-[16px] font-bold leading-[1.3] text-primary-dark/55"
          >
            Специалист {shown + 1}
          </div>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center justify-self-end rounded-full border-[1.5px] border-border bg-white text-primary disabled:pointer-events-none disabled:opacity-40"
            aria-label="Следващ специалист"
            disabled={shown >= fills.length - 1}
            onClick={() =>
              setActiveIndex((index) => Math.min(fills.length - 1, index + 1))
            }
          >
            <ButtonArrowIcon className="h-[14px] w-[9px]" />
          </button>
        </div>
        {domains.map((domain) => {
          const percentage =
            shownFill.find((score) => score.domain === domain)?.percentage ?? 0;
          return (
            <button
              key={domain}
              type="button"
              onClick={() => onOpen(domain, percentage)}
              aria-label={`Специалист ${shown + 1}, ${domain}: ${percentage}%`}
              className="group -mx-4 flex items-center justify-between gap-3 border-t border-border-subtle px-4 py-2.5 text-left transition-colors duration-150 first:border-t-0 hover:bg-cream focus-visible:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="min-w-0 text-[16px] font-bold leading-[1.3] text-primary-dark transition-colors duration-150 group-hover:text-primary">
                {domain}
              </span>
              <span
                className="inline-flex min-w-[64px] shrink-0 items-center justify-center gap-1.5 px-3.5 py-2.5"
                style={{ backgroundColor: resultTierColorLight(percentage) }}
              >
                <span
                  className="text-label font-bold"
                  style={{ color: resultTierColor(percentage) }}
                >
                  {percentage}%
                </span>
                <ButtonArrowIcon className="h-[14px] w-[9px] shrink-0 text-primary-dark/40 transition-colors duration-150 group-hover:text-secondary" />
              </span>
            </button>
          );
        })}
      </div>

      <div ref={frameRef} className="-mx-4 hidden flex-col gap-1.5 md:flex">
        <div className="relative" style={{ width: scrollerWidth }}>
          <div
            ref={scrollRef}
            className="results-table-scroll w-full snap-x snap-mandatory overflow-x-auto"
          >
            <div
              className="grid w-max min-w-full pr-4"
              style={{
                gridTemplateColumns: `10.5rem repeat(${fills.length}, 3rem)`,
              }}
            >
              <div className="sticky left-0 z-10 flex items-end bg-white pb-1 pl-4 pr-2 text-[16px] font-bold leading-[1.3] text-primary-dark/55">
                Специалист
              </div>
              {fills.map((_, index) => (
                <span
                  key={index}
                  className="snap-start scroll-ml-[10.5rem] pb-1 text-center text-label font-bold text-primary-dark/45"
                >
                  {index + 1}
                </span>
              ))}
              {domains.map((domain) => (
                <Fragment key={domain}>
                  <div className="sticky left-0 z-10 flex items-center border-t border-border-subtle bg-white py-2 pl-4 pr-2 text-[16px] font-bold leading-[1.3] text-primary-dark">
                    {domain}
                  </div>
                  {fills.map((fill, index) => {
                    const percentage =
                      fill.find((score) => score.domain === domain)?.percentage ??
                      0;
                    return (
                      <div
                        key={index}
                        className="flex snap-start scroll-ml-[10.5rem] items-center justify-center border-t border-border-subtle py-2"
                      >
                        <button
                          type="button"
                          onClick={() => onOpen(domain, percentage)}
                          aria-label={`Специалист ${index + 1}, ${domain}: ${percentage}%`}
                          className="inline-flex h-11 w-11 items-center justify-center text-label font-bold transition-colors hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          style={{
                            backgroundColor: resultTierColorLight(percentage),
                            color: resultTierColor(percentage),
                          }}
                        >
                          {percentage}%
                        </button>
                      </div>
                    );
                  })}
                </Fragment>
              ))}
            </div>
          </div>
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-y-0 right-0 z-20 w-10 bg-gradient-to-l from-white to-transparent transition-opacity duration-200 ${
              showScrollbar &&
              scrollMetrics.scrollLeft + scrollMetrics.clientWidth <
                scrollMetrics.scrollWidth - 2
                ? "opacity-100"
                : "opacity-0"
            }`}
          />
        </div>
        {showScrollbar ? (
          <div
            ref={trackRef}
            role="scrollbar"
            aria-orientation="horizontal"
            aria-valuenow={Math.round(scrollMetrics.scrollLeft)}
            aria-valuemin={0}
            aria-valuemax={Math.round(maxScroll)}
            className="relative mx-4 h-2 cursor-pointer bg-primary-wash"
            onPointerDown={(event) => {
              if (event.target !== event.currentTarget) return;
              const track = trackRef.current;
              const scroller = scrollRef.current;
              if (!track || !scroller || maxScroll <= 0) return;
              const rect = track.getBoundingClientRect();
              const clickRatio = (event.clientX - rect.left) / rect.width;
              const thumbWidth = (thumbWidthPct / 100) * rect.width;
              const targetCenter = clickRatio * rect.width - thumbWidth / 2;
              const scrollableTrack = Math.max(1, rect.width - thumbWidth);
              scroller.scrollLeft = (targetCenter / scrollableTrack) * maxScroll;
            }}
          >
            <div
              className="absolute top-0 h-full cursor-grab active:cursor-grabbing"
              style={{
                width: `${thumbWidthPct}%`,
                left: `${thumbLeftPct}%`,
                backgroundImage:
                  "linear-gradient(90deg, var(--color-primary-wash) 0%, var(--color-primary) 72%, color-mix(in srgb, var(--color-primary) 55%, var(--color-primary-dark) 45%) 100%)",
              }}
              onPointerDown={onThumbPointerDown}
            />
          </div>
        ) : null}
      </div>
    </>
  );
}

/**
 * Lightweight dashboard tile — same identity as the questionnaires page
 * (icon + title), without marketing copy or large promo padding.
 */
function ParentalQuestionnaireCard({
  item,
  initialBand,
}: {
  item: ParentalQuestionnaireResult;
  /** Age tab to open first. Used by the competence card. */
  initialBand?: string;
}) {
  const bands = item.ageBands ?? [];
  const [pendingOpen, setPendingOpen] = useState(false);
  const [laterFillOpen, setLaterFillOpen] = useState(false);
  const [guidance, setGuidance] = useState<GuidancePayload | null>(null);
  const [bandId, setBandId] = useState(
    () => bands.find((band) => band.id === initialBand)?.id ?? bands[0]?.id,
  );

  useEffect(() => {
    const available = item.ageBands ?? [];
    const next =
      available.find((band) => band.id === initialBand)?.id ?? available[0]?.id;
    if (next) setBandId(next);
  }, [initialBand, item.ageBands]);

  const activeBand = bands.find((band) => band.id === bandId) ?? bands[0];
  const domains = activeBand
    ? activeBand.domainResults
    : item.cell.kind === "done"
      ? (item.domainResults ?? [])
      : [];

  const guidancePopup = guidance ? (
    <GuidancePopup payload={guidance} onClose={() => setGuidance(null)} />
  ) : null;

  if (domains.length > 0) {
    return (
      <div className="flex flex-col gap-4 overflow-visible border-[1.5px] border-border bg-white px-4 py-5">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-visible">
            <TokenIcon
              src={item.icon}
              accent={item.accent}
              position="center"
              className="h-10 w-10"
            />
          </div>
          <Heading as="h2" size="sm" className="min-w-0 text-balance">
            {item.title}
          </Heading>
        </div>
        {bands.length > 0 ? (
          <div className="flex items-stretch gap-2" role="tablist" aria-label="Възраст">
            {bands.map((band) => {
              const isActive = band.id === activeBand?.id;
              const activeClass =
                band.id === "6-plus"
                  ? ageAccentTabActive.blue
                  : ageAccentTabActive.orange;
              const showFill = band.id === "6-plus" && !isActive;
              const tabClass = `flex flex-1 items-center justify-center border-[1.5px] px-2 py-1.5 text-center text-[14px] font-bold leading-[1.5] transition-colors ${
                isActive
                  ? activeClass
                  : "border-accent-green-wash bg-white text-primary-dark/35 hover:border-border hover:text-primary-dark/55"
              }`;

              if (!showFill) {
                return (
                  <button
                    key={band.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setBandId(band.id)}
                    className={tabClass}
                  >
                    {band.label}
                  </button>
                );
              }

              return (
                <div
                  key={band.id}
                  className={`${tabClass} group/fill flex-col gap-1 hover:bg-cream focus-within:bg-cream has-[[aria-expanded=true]]:bg-cream`}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={false}
                    onClick={() => setBandId(band.id)}
                    className="text-[14px] font-bold leading-[1.5]"
                  >
                    {band.label}
                  </button>
                  <PendingFillControl
                    prompt="Попълни въпросника за периода от 6 месеца"
                    href="/questionnaires/roditelska-kompetentnost/6-plus"
                    open={laterFillOpen}
                    onToggle={() => setLaterFillOpen((open) => !open)}
                    size="s"
                  />
                </div>
              );
            })}
          </div>
        ) : null}
        {item.fills && item.fills.length > 1 ? (
          <SpecialistFillsTable
            fills={item.fills}
            onOpen={(domain, percentage) =>
              setGuidance({
                domain,
                intervalLabel: "Резултат",
                percentage,
                guidance: specialistDomainGuidance,
              })
            }
          />
        ) : (
        <div className="flex flex-col">
          {item.slug === "roditel-specialist" ? (
            <div className="pb-1 text-[16px] font-bold leading-[1.3] text-primary-dark/55">
              Специалист
            </div>
          ) : null}
          {domains.map((result) => (
            <button
              key={`${activeBand?.id ?? "all"}-${result.domain}`}
              type="button"
              onClick={() =>
                setGuidance({
                  domain: result.domain,
                  intervalLabel: activeBand?.label ?? "Резултат",
                  percentage: result.percentage,
                  guidance:
                    item.slug === "roditel-specialist"
                      ? specialistDomainGuidance
                      : undefined,
                })
              }
              aria-label={`Насоки за ${result.domain}, ${activeBand?.label ?? "Резултат"}: ${result.percentage}%`}
              className="group -mx-4 flex items-center justify-between gap-3 border-t border-border-subtle px-4 py-2.5 text-left transition-colors duration-150 first:border-t-0 hover:bg-cream focus-visible:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="min-w-0 text-[16px] font-bold leading-[1.3] text-primary-dark transition-colors duration-150 group-hover:text-primary">
                {result.domain}
              </span>
              <span
                className="inline-flex min-w-[64px] shrink-0 items-center justify-center gap-1.5 px-3.5 py-2.5"
                style={{ backgroundColor: resultTierColorLight(result.percentage) }}
              >
                <span
                  className="text-label font-bold"
                  style={{ color: resultTierColor(result.percentage) }}
                >
                  {result.percentage}%
                </span>
                <ButtonArrowIcon className="h-[14px] w-[9px] shrink-0 text-primary-dark/40 transition-colors duration-150 group-hover:text-secondary" />
              </span>
            </button>
          ))}
        </div>
        )}
        {guidancePopup}
      </div>
    );
  }

  return (
    <div
      className={`${cardSurfaceClass} parental-tile flex h-full min-h-[6.25rem] min-w-0 items-center gap-3 overflow-visible border-[1.5px] border-border bg-white px-3 py-5 sm:min-h-[7rem] sm:px-5 sm:py-6 md:min-h-[7.5rem] md:px-5 md:py-7`}
    >
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-visible">
        <TokenIcon
          src={item.icon}
          accent={item.accent}
          position="center"
          className="h-10 w-10"
        />
      </div>
      <Heading as="h2" size="sm" className="min-w-0 flex-1 text-balance">
        {item.title}
      </Heading>
      <div className="shrink-0">
        <StatusCircle
          cell={item.cell}
          domain={item.title}
          intervalLabel="Резултат"
          pendingOpen={pendingOpen}
          onTogglePending={() => setPendingOpen((open) => !open)}
          onOpenGuidance={setGuidance}
        />
      </div>

      {guidancePopup}
    </div>
  );
}

/** Age-group tabs, then the detail table for the selected band. */
function EarlyDevelopmentSection({
  bands,
  currentAgeGroupSlug,
  childId,
}: {
  bands: EarlyDevelopmentBand[];
  currentAgeGroupSlug: string;
  childId: string;
}) {
  const [activeSlug, setActiveSlug] = useState(currentAgeGroupSlug);

  useEffect(() => {
    setActiveSlug(currentAgeGroupSlug);
  }, [childId, currentAgeGroupSlug]);

  const activeBand =
    bands.find((band) => band.slug === activeSlug) ?? bands[0];
  const currentIndex = bands.findIndex(
    (band) => band.slug === currentAgeGroupSlug,
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {bands.map((band, index) => {
          const isActive = band.slug === activeSlug;
          const isFuture = index > currentIndex;
          return (
            <button
              key={band.slug}
              type="button"
              onClick={() => setActiveSlug(band.slug)}
              className={`border-[1.5px] px-4 py-2 text-[14px] font-bold transition-colors ${
                isActive
                  ? ageAccentTabActive[band.accent]
                  : isFuture
                    ? "border-accent-green-wash bg-white text-primary-dark/35 hover:border-border hover:text-primary-dark/55"
                    : "border-border bg-white text-primary-dark hover:border-primary hover:text-primary"
              }`}
            >
              {band.shortTitle}
            </button>
          );
        })}
      </div>

      <ResultsTable
        table={activeBand.table}
        resetKey={`${childId}-${activeBand.slug}`}
      />
    </div>
  );
}

/** Competence card opens on the band that matches the child's age label. */
function ageMonthsFromLabel(ageLabel: string): number {
  if (ageLabel.includes("годин")) {
    const years = Number.parseInt(ageLabel, 10);
    return (Number.isFinite(years) ? years : 0) * 12;
  }
  const months = Number.parseInt(ageLabel, 10);
  return Number.isFinite(months) ? months : 0;
}

function competenceBandForAge(ageLabel: string): string {
  return ageMonthsFromLabel(ageLabel) >= 6 ? "6-plus" : "0-6";
}

export function DashboardView() {
  const [children, setChildren] = useState(initialDashboardChildren);
  const [activeId, setActiveId] = useState(initialDashboardChildren[0].id);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const activeChild =
    children.find((child) => child.id === activeId) ?? children[0];

  function handleSaveChild(child: DashboardChild) {
    if (formMode === "edit") {
      setChildren((current) =>
        current.map((item) => (item.id === child.id ? child : item)),
      );
    } else {
      setChildren((current) => [...current, child]);
      setActiveId(child.id);
    }
    setFormMode(null);
  }

  return (
    <div className="flex w-full flex-col gap-8 text-left">
      <ChildTabs
        childList={children}
        activeId={activeId}
        onSelect={setActiveId}
        onAddChild={() => setFormMode("add")}
        onEditChild={() => setFormMode("edit")}
      />
      <div className="flex flex-col gap-4">
        <Heading as="h2" size="sm">
          Ранно детско развитие
        </Heading>
        <EarlyDevelopmentSection
          bands={activeChild.earlyDevelopmentBands}
          currentAgeGroupSlug={activeChild.currentAgeGroupSlug}
          childId={activeChild.id}
        />
      </div>
      {activeChild.parentalQuestionnaires.some(
        (item) => !item.domainResults?.length || item.cell.kind !== "done",
      ) ? (
        <div className={`grid grid-cols-1 md:grid-cols-3 ${cardGapClass}`}>
          {activeChild.parentalQuestionnaires
            .filter((item) => !item.domainResults?.length || item.cell.kind !== "done")
            .map((item) => (
              <ParentalQuestionnaireCard key={item.slug} item={item} />
            ))}
        </div>
      ) : null}
      {activeChild.parentalQuestionnaires.some(
        (item) => item.cell.kind === "done" && item.domainResults?.length,
      ) ? (
        <div className={`grid grid-cols-1 items-start lg:grid-cols-3 ${cardGapClass}`}>
          {activeChild.parentalQuestionnaires
            .filter((item) => item.cell.kind === "done" && item.domainResults?.length)
            .map((item) => (
              <ParentalQuestionnaireCard
                key={`${activeChild.id}-${item.slug}-domains`}
                item={item}
                initialBand={
                  item.ageBands?.length
                    ? competenceBandForAge(activeChild.ageLabel)
                    : undefined
                }
              />
            ))}
        </div>
      ) : null}

      {formMode === "add" && (
        <ChildFormModal
          mode="add"
          onClose={() => setFormMode(null)}
          onSave={handleSaveChild}
        />
      )}
      {formMode === "edit" && (
        <ChildFormModal
          mode="edit"
          initial={activeChild}
          onClose={() => setFormMode(null)}
          onSave={handleSaveChild}
        />
      )}
    </div>
  );
}
