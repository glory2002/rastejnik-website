import Image from "next/image";
import Link from "next/link";
import { Container } from "./ui/Container";
import { Reveal } from "./ui/Reveal";
import { cardGapClass, cardSurfaceClass } from "@/components/ui/cardSurface";
import { LinkButton } from "@/components/ui/Button";
import { Body, Heading, Title } from "@/components/ui/Typography";

const features = [
  {
    icon: "/images/icon-rub-01.svg",
    iconWidth: 145,
    iconHeight: 112,
    title: "Въпросници",
    description:
      "Кратки валидирани оценки на развитието - какво работи в реалния живот: ритуали, граници, разговори, ежедневни.",
    href: "/questionnaires",
    cta: "Към въпросниците",
  },
  {
    icon: "/images/icon-rub-02.svg",
    iconWidth: 128,
    iconHeight: 129,
    title: "Новини",
    description:
      "Обновления на платформата, нови материали и теми около ранното детско развитие — накратко и ясно.",
    href: "/news",
    cta: "Към новините",
  },
  {
    icon: "/images/icon-rub-04.svg",
    iconWidth: 165,
    iconHeight: 110,
    title: "Полезна информация",
    description:
      "Кратки, практични идеи за сън, хранене, игра и връзка — на прост език за родителския ден.",
    href: "/tips",
    cta: "Прочети",
  },
  {
    icon: "/images/icon-rub-03.svg",
    iconWidth: 128,
    iconHeight: 109,
    title: "Специалисти и пространства",
    description:
      "Препоръки към асоциации и отправни точки към практики и пространства, свързани с ранното детско развитие.",
    href: "/specialists",
    cta: "Виж асоциации",
  },
] as const;

const motion =
  "duration-700 ease-[cubic-bezier(0.33,1,0.68,1)] motion-reduce:transition-none";

export function FeaturesSection() {
  return (
    <section id="resources" className="w-full bg-cream py-section">
      <Container>
        <Reveal className="mb-block max-w-[1000px] text-left">
          <Title>Нашите рубрики</Title>
        </Reveal>

        <div
          className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 ${cardGapClass}`}
        >
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 90}>
              <Link
              href={feature.href}
              className={`group ${cardSurfaceClass} relative flex flex-col gap-stack bg-white p-stack outline-none transition-colors ${motion} md:bg-cream md:hover:bg-white md:focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary md:h-full md:p-cluster`}
            >
              <div className="flex items-center gap-3 md:flex-col md:items-stretch md:gap-cluster">
                <div className="relative flex size-12 shrink-0 items-center justify-center overflow-visible md:aspect-mark md:size-mark">
                  <div
                    className={`origin-center scale-mark transition-transform ${motion} group-hover:scale-mark-hover group-focus-visible:scale-mark-hover`}
                  >
                    <Image
                      src={feature.icon}
                      alt=""
                      width={feature.iconWidth}
                      height={feature.iconHeight}
                      className="size-12 object-contain object-center md:size-mark"
                    />
                  </div>
                </div>
                <Heading size="lg" className="text-balance">
                  {feature.title}
                </Heading>
              </div>

              <div className="flex min-h-0 flex-1 flex-col gap-stack md:gap-0">
                <Body
                  size="card"
                  tone="primary"
                  className={`feature-copy transition-colors ${motion}`}
                >
                  {feature.description}
                </Body>
                <LinkButton
                  interactive={false}
                  hoverGroup={false}
                  className="w-fit md:mt-auto md:pt-cluster"
                >
                  {feature.cta}
                </LinkButton>
              </div>
            </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
