"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  answerOptions as defaultAnswerOptions,
  generalGuidance,
  getDomainResults,
  getOverallStatus,
  type DomainGuidance,
  type OverallLevel,
  type QuestionAnswerOption,
  type QuestionnaireQuestion,
} from "@/data/questionBank";
import { ShevitsaAssembleIcon } from "@/components/icons/ShevitsaAssembleIcon";
import { TrafficLightIcon } from "@/components/icons/TrafficLightIcon";
import { FaqToggleIcon } from "@/components/FaqList";
import { Button, LinkButton, UnderlineLinkButton } from "@/components/ui/Button";
import { DateInput } from "@/components/ui/DateInput";
import { NumberInput } from "@/components/ui/NumberInput";
import { FormSelect } from "@/components/ui/Select";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import {
  Action,
  Body,
  Heading,
  Label,
  Meta,
  Title,
} from "@/components/ui/Typography";
import { completeOnboarding, isLoggedIn } from "@/lib/authMock";

const inputClassName =
  "w-full border-[1.5px] border-border-green bg-white px-4 py-3 text-base text-primary-dark outline-none transition-colors focus:border-primary";

function FormField({
  label,
  className = "",
  type,
  ...props
}: { label: string; className?: string } & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "className"
>) {
  return (
    <label className={`flex flex-col gap-2 ${className}`}>
      <Label>{label}</Label>
      {type === "number" ? (
        <NumberInput {...props} />
      ) : (
        <input type={type} {...props} className={inputClassName} />
      )}
    </label>
  );
}


function OnboardStepShell({
  step,
  title,
  description,
  maxWidth = "560px",
  children,
}: {
  step: 1 | 2 | 3;
  title: string;
  description?: string;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="w-full bg-cream py-12 sm:py-16 md:py-24">
      <Container>
        <div
          className="mx-auto flex w-full flex-col gap-8 sm:gap-10"
          style={{ maxWidth }}
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <Reveal>
              <Meta tone="muted">Стъпка {step} от 3</Meta>
            </Reveal>
            <Reveal delay={80}>
              <Title as="h1">{title}</Title>
            </Reveal>
            {description && (
              <Reveal delay={160}>
                <Body className="max-w-[440px]">{description}</Body>
              </Reveal>
            )}
          </div>
          <Reveal delay={220} className="flex flex-col gap-cluster">
            {children}
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/** Active diamond — pale wash, dark shevitsa on top. */
const trafficLightActiveBg: Record<OverallLevel, string> = {
  red: "bg-status-red-solid",
  yellow: "bg-accent-orange-solid",
  green: "bg-primary-wash-solid",
};

const trafficLightActiveInk: Record<OverallLevel, string> = {
  red: "text-status-red",
  yellow: "text-accent-orange",
  green: "text-primary",
};

/** Idle squares stay paler solids (no motif). */
const trafficLightIdleBg: Record<OverallLevel, string> = {
  red: "bg-[#f0d4d2]",
  yellow: "bg-cream-solid",
  green: "bg-primary-light-solid",
};

/**
 * Domain result bars share the wave progress mask; tier color is chosen by
 * score band (0–33% / 33–67% / 67–100%) for a traffic-light read at a glance.
 */
function domainTierColor(percentage: number): string {
  if (percentage <= 100 / 3) return "var(--color-status-red)";
  if (percentage <= 200 / 3) return "var(--color-accent-orange)";
  return "var(--color-primary)";
}

const trafficLightOrder: OverallLevel[] = ["red", "yellow", "green"];

/** Long guidance reads like a 12pt Word page: 16px type, A4-like line length. */
function GuidanceText({
  text,
  limit,
}: {
  text: string;
  /** When set, only the first paragraphs are shown. */
  limit?: number;
}) {
  const paragraphs = text
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const visible =
    limit === undefined ? paragraphs : paragraphs.slice(0, limit);

  return (
    <div className="flex w-full max-w-[38rem] flex-col gap-4 text-left text-[16px] leading-[1.55] text-primary-dark">
      {visible.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}

function TrafficLight({
  level,
  label,
}: {
  level: OverallLevel;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-3 sm:gap-5">
        {trafficLightOrder.map((dot) => {
          const isActive = dot === level;
          return (
            <div
              key={dot}
              className={`relative flex h-11 w-11 shrink-0 origin-center items-center justify-center transition-transform duration-300 ease-out ${
                isActive
                  ? `${trafficLightActiveBg[dot]} z-10 rotate-45 scale-[1.15] traffic-light-active`
                  : `${trafficLightIdleBg[dot]} z-0 rotate-45 scale-100`
              }`}
            >
              {isActive && (
                <TrafficLightIcon
                  className={`h-10 w-10 ${trafficLightActiveInk[dot]}`}
                />
              )}
            </div>
          );
        })}
      </div>
      <Label>{label}</Label>
    </div>
  );
}

const PAGE_SIZE = 5;
/** Piece anim ~1.55s + max delay ~0.5s + settle 0.55s + short heartbeat hold. */
const TRANSITION_DURATION_MS = 4000;
type Stage =
  | "checking"
  | "register"
  | "parent"
  | "child"
  | "questions"
  | "transition"
  | "complete";

interface ParentData {
  name: string;
  birthDate: string;
  gender: string;
  ethnicity: string;
  maritalStatus: string;
  role: string;
  city: string;
  education: string;
  extendedFamily: string;
  childrenCount: string;
}

interface ChildData {
  name: string;
  birthMonth: string;
  gender: string;
  birthOrder: string;
  fullTerm: string;
  childcare: string;
}

const emptyParentData: ParentData = {
  name: "",
  birthDate: "",
  gender: "",
  ethnicity: "",
  maritalStatus: "",
  role: "",
  city: "",
  education: "",
  extendedFamily: "",
  childrenCount: "",
};

const emptyChildData: ChildData = {
  name: "",
  birthMonth: "",
  gender: "",
  birthOrder: "",
  fullTerm: "",
  childcare: "",
};

interface QuestionnaireFlowProps {
  questions: QuestionnaireQuestion[];
  backHref: string;
  backLabel: string;
  /** Age/interval title block (icon, label, back link) — hidden once the
   *  results are shown, so the completion screen isn't crowded by it. */
  header?: React.ReactNode;
  /** Override Yes/Sometimes/Not-yet — used by parental literacy (true/false/unknown). */
  options?: QuestionAnswerOption[];
  /** Questions shown per step. Literacy uses 1 to match the validated form. */
  pageSize?: number;
  /** Shared instruction above each statement. */
  instruction?: string;
  /**
   * `"literacy"` — one statement per step, centered stacked choices.
   * Shared by parental literacy (3 options) and parental competence (5 options).
   */
  variant?: "default" | "literacy";
  /** Show the question's domain as a heading above the statement. */
  showDomain?: boolean;
  /**
   * Per-domain guidance used at the checkpoint and the summary.
   * Needed when two questionnaires share domain names.
   */
  domainGuidance?: Record<string, DomainGuidance>;
  /** Results-screen copy. Defaults match the early-development assessment. */
  completion?: {
    lead?: string;
    guidance?: string;
    overallLabels?: Partial<Record<OverallLevel, string>>;
  };
}

export function QuestionnaireFlow({
  questions,
  backHref,
  backLabel,
  header,
  options = defaultAnswerOptions,
  pageSize = PAGE_SIZE,
  instruction,
  variant = "default",
  showDomain = false,
  domainGuidance,
  completion,
}: QuestionnaireFlowProps) {
  const [page, setPage] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [stage, setStage] = useState<Stage>("checking");
  /** Domain whose traffic-light result is on screen, between question groups. */
  const [pausedDomain, setPausedDomain] = useState<string | null>(null);
  const [guidanceOpen, setGuidanceOpen] = useState(false);
  const [openDomains, setOpenDomains] = useState<number[]>([]);
  const [registerData, setRegisterData] = useState({ email: "", password: "" });
  const [parentData, setParentData] = useState<ParentData>(emptyParentData);
  const [childData, setChildData] = useState<ChildData>(emptyChildData);
  const transitionTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLiteracy = variant === "literacy";
  const answerOptions = options;

  // Every new questionnaire run collects parent + child details again.
  // Logged-in users skip only the account registration step.
  useEffect(() => {
    setStage(isLoggedIn() ? "parent" : "register");
  }, []);

  function updateParent(key: keyof ParentData, value: string) {
    setParentData((prev) => ({ ...prev, [key]: value }));
  }

  function updateChild(key: keyof ChildData, value: string) {
    setChildData((prev) => ({ ...prev, [key]: value }));
  }

  function finishOnboarding() {
    completeOnboarding();
    setStage("questions");
  }

  useEffect(() => {
    return () => {
      if (transitionTimeout.current) clearTimeout(transitionTimeout.current);
    };
  }, []);

  useEffect(() => {
    if (stage !== "transition") return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [stage]);

  useEffect(() => {
    if (stage === "complete") setOpenDomains([]);
  }, [stage]);

  useEffect(() => {
    setGuidanceOpen(false);
  }, [pausedDomain]);

  const totalPages = Math.ceil(questions.length / pageSize);
  const isLastPage = page === totalPages - 1;

  const pageQuestions = useMemo(
    () => questions.slice(page * pageSize, page * pageSize + pageSize),
    [questions, page, pageSize],
  );

  const allCurrentAnswered = pageQuestions.every((q) => answers[q.id]);
  const answeredCount = Object.keys(answers).length;
  const progress =
    stage === "questions"
      ? Math.round((answeredCount / questions.length) * 100)
      : 100;

  function handleAnswer(questionId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  function finishQuestionnaire() {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setStage("complete");
      return;
    }

    setStage("transition");
    transitionTimeout.current = setTimeout(() => {
      setStage("complete");
    }, TRANSITION_DURATION_MS);
  }

  function handleNext() {
    const lastOnPage = pageQuestions[pageQuestions.length - 1];
    const index = lastOnPage
      ? questions.findIndex((q) => q.id === lastOnPage.id)
      : -1;
    const nextQuestion = index >= 0 ? questions[index + 1] : undefined;
    const endsDomain =
      showDomain &&
      !!lastOnPage &&
      (!nextQuestion || nextQuestion.domain !== lastOnPage.domain);

    if (endsDomain) {
      setPausedDomain(lastOnPage.domain);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (isLastPage) {
      finishQuestionnaire();
      return;
    }

    setPage((p) => p + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function continueAfterDomain() {
    const finishing = isLastPage;
    setPausedDomain(null);
    if (finishing) {
      finishQuestionnaire();
      return;
    }
    setPage((p) => p + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBack() {
    setPage((p) => Math.max(0, p - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const headerSection = stage === "questions" && header && (
    <section
      className={`w-full bg-cream pt-12 sm:pt-16 md:pt-24 ${
        isLiteracy ? "pb-0" : "pb-12 sm:pb-16 md:pb-24"
      }`}
    >
      <Container>
        <Reveal>{header}</Reveal>
      </Container>
    </section>
  );

  // Render nothing while we check localStorage on mount, to avoid a flash
  // of the registration screen for users who already completed it.
  if (stage === "checking") {
    return null;
  }

  if (stage === "register") {
    return (
      <OnboardStepShell
        step={1}
        title="Регистрация"
        description="За да започнете въпросника, създайте безплатен профил — данните ви помагат да следите развитието на детето във времето."
        maxWidth="440px"
      >
        <div className="flex flex-col gap-5">
          <FormField
            label="Имейл"
            type="email"
            value={registerData.email}
            onChange={(e) =>
              setRegisterData((prev) => ({ ...prev, email: e.target.value }))
            }
          />
          <FormField
            label="Парола"
            type="password"
            value={registerData.password}
            onChange={(e) =>
              setRegisterData((prev) => ({
                ...prev,
                password: e.target.value,
              }))
            }
          />
        </div>

        <div className="flex flex-col gap-3">
          <Button
            variant="secondary"
            size="l"
            showArrow={false}
            className="w-full"
            onClick={() => setStage("parent")}
          >
            Регистрация с Google
          </Button>
          <Button size="l" className="w-full" onClick={() => setStage("parent")}>
            Регистрация
          </Button>
          <LinkButton icon="none" className="mt-1">
            Вход
          </LinkButton>
        </div>
      </OnboardStepShell>
    );
  }

  if (stage === "parent") {
    return (
      <OnboardStepShell
        step={2}
        title="Данни за родител"
        description="Тази информация ни помага да персонализираме препоръките за вас и детето ви."
        maxWidth="720px"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="Имена"
            value={parentData.name}
            onChange={(e) => updateParent("name", e.target.value)}
          />
          <div className="flex flex-col gap-2">
            <Label>Дата на раждане</Label>
            <DateInput
              aria-label="Дата на раждане"
              value={parentData.birthDate}
              onChange={(value) => updateParent("birthDate", value)}
            />
          </div>
          <FormSelect
            label="Пол"
            options={["Жена", "Мъж", "Друго"]}
            value={parentData.gender}
            onChange={(value) => updateParent("gender", value)}
          />
          <FormField
            label="Етнос"
            value={parentData.ethnicity}
            onChange={(e) => updateParent("ethnicity", e.target.value)}
          />
          <FormField
            label="Семейно положение"
            value={parentData.maritalStatus}
            onChange={(e) => updateParent("maritalStatus", e.target.value)}
          />
          <FormSelect
            label="Вие сте"
            options={["Родител", "Приемен родител", "Настойник"]}
            value={parentData.role}
            onChange={(value) => updateParent("role", value)}
          />
          <FormField
            label="Населено място"
            value={parentData.city}
            onChange={(e) => updateParent("city", e.target.value)}
          />
          <FormField
            label="Образование"
            value={parentData.education}
            onChange={(e) => updateParent("education", e.target.value)}
          />
          <FormField
            label="Участие на разширеното семейство в грижата за децата"
            className="sm:col-span-2"
            value={parentData.extendedFamily}
            onChange={(e) => updateParent("extendedFamily", e.target.value)}
          />
          <FormField
            label="Брой деца, отглеждани в домакинството/семейството"
            type="number"
            min={0}
            value={parentData.childrenCount}
            onChange={(e) => updateParent("childrenCount", e.target.value)}
          />
        </div>

        <Button size="l" className="max-md:w-full md:self-center" onClick={() => setStage("child")}>
          Следваща стъпка
        </Button>
      </OnboardStepShell>
    );
  }

  if (stage === "child") {
    return (
      <OnboardStepShell
        step={3}
        title="Данни за дете"
        description="Последна стъпка — данни за детето, за което ще попълвате въпросника."
        maxWidth="560px"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="Име/псевдоним"
            className="sm:col-span-2"
            value={childData.name}
            onChange={(e) => updateChild("name", e.target.value)}
          />
          <FormField
            label="Месец и година на раждане"
            type="month"
            value={childData.birthMonth}
            onChange={(e) => updateChild("birthMonth", e.target.value)}
          />
          <FormSelect
            label="Пол"
            options={["Момче", "Момиче"]}
            value={childData.gender}
            onChange={(value) => updateChild("gender", value)}
          />
          <FormField
            label="Кое поред дете"
            type="number"
            min={1}
            value={childData.birthOrder}
            onChange={(e) => updateChild("birthOrder", e.target.value)}
          />
          <FormSelect
            label="Родено на термин"
            options={["Да", "Не"]}
            value={childData.fullTerm}
            onChange={(value) => updateChild("fullTerm", value)}
          />
          <FormSelect
            label="Посещава ли детско заведение"
            options={["Да", "Не", "Понякога"]}
            className="sm:col-span-2"
            value={childData.childcare}
            onChange={(value) => updateChild("childcare", value)}
          />
        </div>

        <Button size="l" className="max-md:w-full md:self-center" onClick={finishOnboarding}>
          Запази
        </Button>
      </OnboardStepShell>
    );
  }

  if (stage === "transition") {
    return (
      <div
        className="shevitsa-stage-enter fixed inset-0 z-[100] overflow-hidden bg-cream"
        aria-hidden="true"
      >
        <div className="shevitsa-stage-space absolute left-1/2 top-1/2 w-[min(52vw,400px)] -translate-x-1/2 -translate-y-1/2 sm:w-[min(46vw,460px)]">
          <ShevitsaAssembleIcon className="h-auto w-full overflow-visible" />
        </div>
      </div>
    );
  }

  if (stage === "complete") {
    const domainResults = getDomainResults(questions, answers, domainGuidance);
    const overallStatus = getOverallStatus(domainResults);
    const overallLabel =
      completion?.overallLabels?.[overallStatus.level] ?? overallStatus.label;
    const resultsLead =
      completion?.lead ??
      "Успешно завършихте оценката на развитието на вашето дете. Ето обобщените резултати и препоръки, които ще ви помогнат да подкрепите растежа му.";
    const resultsGuidance = completion?.guidance ?? generalGuidance;

    return (
      <section className="w-full bg-white py-12 sm:py-16 md:py-24">
        <Container>
          <div className="mx-auto w-full max-w-[720px]">
            <div className="flex flex-col items-center gap-8 text-center sm:gap-10">
        <Reveal className="flex flex-col items-center gap-4">
          <Title className="max-w-[560px] text-balance">Поздравления!</Title>
          <Body className="max-w-[480px]">{resultsLead}</Body>
        </Reveal>

        {domainResults.length > 0 && (
          <Reveal delay={140} className="w-full bg-white p-6 text-left sm:p-8 md:p-10">
            <div className="flex flex-col items-center gap-12 text-center">
              <Heading size="sm">Обобщение на резултатите</Heading>
              <TrafficLight level={overallStatus.level} label={overallLabel} />
            </div>

            {/* Large gap between domain groups; tight spacing inside each group. */}
            <div className="mt-10 flex flex-col gap-10 sm:mt-16 sm:gap-16">
              {domainResults.map((result, index) => {
                const tierColor = domainTierColor(result.percentage);
                const isOpen = openDomains.includes(index);
                return (
                  <div key={result.domain} className="flex flex-col">
                    <div className="mb-1.5 flex items-baseline justify-between gap-3">
                      <Heading as="span" size="sm" tone="dark">
                        {result.domain}
                      </Heading>
                      <Heading
                        as="span"
                        size="sm"
                        tone="inherit"
                        className="shrink-0"
                        style={{ color: tierColor }}
                      >
                        {result.percentage}%
                      </Heading>
                    </div>

                    <div className="wave-progress-bar @container relative w-full">
                      <div className="wave-progress-track absolute inset-0 bg-cream-solid" />
                      <div
                        className="wave-progress-fill absolute inset-y-0 left-0 transition-[width] duration-500 ease-out"
                        style={{
                          width: `${result.percentage}%`,
                          backgroundImage: "none",
                          backgroundColor: tierColor,
                        }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenDomains((current) =>
                          isOpen
                            ? current.filter((item) => item !== index)
                            : [...current, index],
                        )
                      }
                      aria-expanded={isOpen}
                      className="mt-2.5 flex items-center gap-2.5 self-start transition-opacity hover:opacity-70"
                    >
                      <FaqToggleIcon isOpen={isOpen} className="mt-0" />
                      <Action as="span">Насоки</Action>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
                        isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="pt-4">
                          <GuidanceText text={result.feedback} />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 flex flex-col gap-3 sm:mt-16">
              <Heading as="h4" size="sm">
                Общи насоки
              </Heading>
              <Body>{resultsGuidance}</Body>
            </div>
          </Reveal>
        )}

              <Reveal delay={220}>
                <Button href={backHref} size="l" className="mt-2 max-md:w-full">
                  {backLabel}
                </Button>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>
    );
  }

  if (stage === "questions" && pausedDomain) {
    const result = getDomainResults(questions, answers, domainGuidance).find(
      (item) => item.domain === pausedDomain,
    );
    const status = getOverallStatus(result ? [result] : []);
    const statusLabel =
      completion?.overallLabels?.[status.level] ?? status.label;
    const tierColor = result ? domainTierColor(result.percentage) : undefined;

    return (
      <section className="w-full bg-white py-12 sm:py-16 md:py-24">
        <Container>
          <div className="mx-auto flex w-full max-w-[720px] flex-col items-center gap-8 text-center sm:gap-10">
            <Reveal className="flex flex-col items-center gap-4">
              <Title className="max-w-[640px] text-balance">{pausedDomain}</Title>
            </Reveal>

            {result && (
              <Reveal delay={140} className="w-full bg-white p-6 text-left sm:p-8 md:p-10">
                <div className="flex flex-col items-center gap-12 text-center">
                  <Heading size="sm">Резултат за областта</Heading>
                  <TrafficLight level={status.level} label={statusLabel} />
                </div>

                <div className="mt-10 sm:mt-16">
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <Heading as="span" size="sm" tone="dark">
                      {result.domain}
                    </Heading>
                    <Heading
                      as="span"
                      size="sm"
                      tone="inherit"
                      className="shrink-0"
                      style={{ color: tierColor }}
                    >
                      {result.percentage}%
                    </Heading>
                  </div>

                  <div className="wave-progress-bar @container relative w-full">
                    <div className="wave-progress-track absolute inset-0 bg-cream-solid" />
                    <div
                      className="wave-progress-fill absolute inset-y-0 left-0 transition-[width] duration-500 ease-out"
                      style={{
                        width: `${result.percentage}%`,
                        backgroundImage: "none",
                        backgroundColor: tierColor,
                      }}
                    />
                  </div>

                  <div className="mt-8 flex flex-col items-start gap-4">
                    <Heading as="h4" size="sm">
                      Насоки
                    </Heading>
                    <GuidanceText
                      text={result.feedback}
                      limit={guidanceOpen ? undefined : 2}
                    />
                    {guidanceOpen ? null : (
                      <UnderlineLinkButton
                        aria-expanded={false}
                        onClick={() => setGuidanceOpen(true)}
                      >
                        Прочети още
                      </UnderlineLinkButton>
                    )}
                  </div>
                </div>
              </Reveal>
            )}

            <Reveal delay={220} className="flex w-full items-center justify-between gap-4">
              <LinkButton
                icon="back"
                onClick={() => {
                  setPausedDomain(null);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Назад
              </LinkButton>
              <Button size="l" onClick={continueAfterDomain}>
                {isLastPage ? "Към обобщението" : "Следваща област"}
              </Button>
            </Reveal>
          </div>
        </Container>
      </section>
    );
  }

  return (
    <>
      {headerSection}
      <section
        className={`w-full pb-12 sm:pb-16 md:pb-24 ${
          isLiteracy ? "bg-cream pt-6 sm:pt-8" : "bg-white pt-12 sm:pt-16 md:pt-24"
        }`}
      >
        <Container>
          <div
            className={`mx-auto w-full ${isLiteracy ? "max-w-[640px]" : "max-w-[720px]"}`}
          >
            <Reveal key={page} className="flex flex-col gap-8 sm:gap-10">
              <div className={isLiteracy ? "text-center" : undefined}>
                <Meta
                  as="div"
                  tone="dark"
                  className={`mb-2 flex items-center ${
                    isLiteracy ? "justify-center" : "justify-between"
                  }`}
                >
                  {isLiteracy ? (
                    <span>
                      Въпрос {page * pageSize + 1} от {questions.length}
                    </span>
                  ) : (
                    <>
                      <span>
                        Стъпка {page + 1} от {totalPages}
                      </span>
                      <span>{progress}%</span>
                    </>
                  )}
                </Meta>
                <div className="wave-progress-bar @container relative mx-auto w-full">
                  <div className="wave-progress-track absolute inset-0 bg-cream-solid" />
                  <div
                    className="wave-progress-fill absolute inset-y-0 left-0 transition-[width] duration-500 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col">
                {pageQuestions.map((q, index) => {
                  const questionNumber = page * pageSize + index + 1;
                  if (isLiteracy) {
                    return (
                      <div
                        key={q.id}
                        className="flex flex-col items-center gap-8 text-center"
                      >
                        {instruction ? (
                          <Body className="max-w-[520px]">{instruction}</Body>
                        ) : null}
                        {showDomain ? (
                          <div className="flex flex-col items-center gap-4">
                            <Heading
                              as="h2"
                              size="md"
                              className="max-w-[520px] text-balance leading-[1.3]"
                            >
                              {q.domain}
                            </Heading>
                            <Heading
                              as="p"
                              size="sm"
                              tone="dark"
                              className="max-w-[560px]"
                            >
                              {q.text}
                            </Heading>
                          </div>
                        ) : (
                          <Heading
                            as="p"
                            size="md"
                            tone="dark"
                            className="max-w-[560px] leading-[1.3]"
                          >
                            {q.text}
                          </Heading>
                        )}
                        <div className="flex w-full max-w-[480px] flex-col gap-3">
                          {answerOptions.map((opt) => {
                            const checked = answers[q.id] === opt.value;
                            return (
                              <label
                                key={opt.value}
                                className={`flex cursor-pointer items-center gap-3 border-[1.5px] px-4 py-3.5 text-left text-[16px] font-medium transition-colors duration-150 ease-out ${
                                  checked
                                    ? "border-primary bg-primary-light-solid text-primary-dark"
                                    : "border-border-green bg-white text-primary-dark hover:border-primary"
                                }`}
                              >
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center border-[1.5px] ${
                                    checked
                                      ? "border-primary bg-white"
                                      : "border-border-green"
                                  }`}
                                  aria-hidden
                                >
                                  {checked ? (
                                    <svg
                                      viewBox="0 0 60.06 48.05"
                                      className="h-[18px] w-[18px] text-primary"
                                      aria-hidden
                                    >
                                      <polygon
                                        fill="currentColor"
                                        points="48.05 0 24.87 23.18 12.86 11.17 0 24.02 24.03 48.05 48.05 24.02 60.06 12.01 48.05 0"
                                      />
                                    </svg>
                                  ) : null}
                                </span>
                                <input
                                  type="radio"
                                  name={q.id}
                                  value={opt.value}
                                  checked={checked}
                                  onChange={() =>
                                    handleAnswer(q.id, opt.value)
                                  }
                                  className="sr-only"
                                />
                                {opt.label}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={q.id}
                      className="flex flex-col gap-4 py-6 first:pt-0 last:pb-0"
                    >
                      <Heading
                        as="p"
                        size="md"
                        tone="dark"
                        className="max-w-[600px] leading-[1.3]"
                      >
                        <span className="text-primary">{questionNumber}. </span>
                        {q.text}
                      </Heading>
                      <div className="flex flex-wrap gap-3">
                        {answerOptions.map((opt) => {
                          const checked = answers[q.id] === opt.value;
                          return (
                            <label
                              key={opt.value}
                              className={`cursor-pointer rounded-full border-[1.5px] px-5 py-2.5 text-action font-bold uppercase transition-colors duration-150 ease-out ${
                                checked
                                  ? "border-primary bg-primary text-white"
                                  : "border-border-green bg-primary-light-solid text-primary-dark hover:border-primary"
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                value={opt.value}
                                checked={checked}
                                onChange={() =>
                                  handleAnswer(q.id, opt.value)
                                }
                                className="sr-only"
                              />
                              {opt.label}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-4">
                <LinkButton
                  icon="back"
                  onClick={handleBack}
                  disabled={page === 0}
                >
                  Назад
                </LinkButton>

                <Button
                  size="l"
                  onClick={handleNext}
                  disabled={!allCurrentAnswered}
                >
                  {isLastPage ? "Завърши" : isLiteracy ? "Следващ" : "Напред"}
                </Button>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}
