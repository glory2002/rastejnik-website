import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import {
  cardGapCompactClass,
  cardSurfaceClass,
} from "@/components/ui/cardSurface";
import { Display, Heading, Lead } from "@/components/ui/Typography";
import { competenceAgeBands } from "@/data/parentalCompetence";
import {
  questionnaireCategories,
  type QuestionnaireAccent,
} from "@/data/questionnaires";

const markTone: Record<QuestionnaireAccent, string> = {
  pink: "text-accent-pink",
  orange: "text-accent-orange",
  green: "text-accent-green",
  blue: "text-accent-blue",
};

function CompetenceMark({ tone }: { tone: string }) {
  return (
    <svg
      viewBox="0 0 40.93 32.34"
      aria-hidden
      className={`competence-mark h-[96px] w-[96px] ${tone}`}
    >
      <polygon
        points="24.81 22.79 20.4 18.38 15.99 22.79 11.58 18.38 20.4 9.56 29.22 18.38 24.81 22.79"
      />
      <g className="competence-mark-gem competence-mark-n">
        <rect x="17.29" y="1.29" width="6.24" height="6.24" transform="translate(2.86 15.72) rotate(-45)" />
      </g>
      <g className="competence-mark-gem competence-mark-s">
        <rect x="17.29" y="24.81" width="6.24" height="6.24" transform="translate(-13.77 22.61) rotate(-45)" />
      </g>
      <g className="competence-mark-gem competence-mark-e">
        <rect x="33.4" y="15.26" width="6.24" height="6.24" transform="translate(-2.3 31.2) rotate(-45)" />
      </g>
      <g className="competence-mark-gem competence-mark-w">
        <rect x="1.29" y="15.26" width="6.24" height="6.24" transform="translate(-11.7 8.5) rotate(-45)" />
      </g>
    </svg>
  );
}

const category = questionnaireCategories.find(
  (item) => item.slug === "roditelska-kompetentnost",
)!;

export const metadata: Metadata = {
  title: "Родителска компетентност — Растежник",
  description: category.description,
};

export default function ParentalCompetencePage() {
  return (
    <main>
      <Header variant="framed" surface="bg-accent-orange-light" />

      <section className="w-full bg-accent-orange-light py-16 md:py-24">
        <Container>
          <LinkButton href="/questionnaires" icon="back" className="mb-8">
            Въпросници
          </LinkButton>

          <Reveal className="text-accent-orange">
            <Display tone="inherit" className="max-w-[700px]">
              {category.title}
            </Display>
          </Reveal>
          <Reveal delay={140}>
            <Lead className="mt-6 max-w-[560px]">
              {category.description} Изберете възраст по-долу, за да започнете
              съответния въпросник.
            </Lead>
          </Reveal>
        </Container>
      </section>

      <section className="w-full bg-white py-16 md:py-24">
        <Container>
          <div
            className={`@container grid sm:grid-cols-2 ${cardGapCompactClass}`}
          >
            {competenceAgeBands.map((band, index) => (
              <Reveal key={band.slug} delay={index * 80} className="h-full">
                <Link
                  href={`/questionnaires/roditelska-kompetentnost/${band.slug}`}
                  className={`group ${cardSurfaceClass} relative flex h-full flex-col items-center justify-center gap-4 bg-cream p-6 text-center transition-colors duration-200 ease-out hover:bg-white aspect-square md:aspect-auto md:h-[calc((100cqw-2*var(--spacing-card-compact))/3)] lg:h-[calc((100cqw-3*var(--spacing-card-compact))/4)]`}
                >
                  <div className="relative flex h-[112px] w-full shrink-0 items-center justify-center">
                    <CompetenceMark tone={markTone[band.accent]} />
                  </div>
                  <Heading as="span" size="sm">
                    {band.title}
                  </Heading>
                  <LinkButton interactive={false} hoverGroup={false}>
                    Започни
                  </LinkButton>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <Footer />
    </main>
  );
}
