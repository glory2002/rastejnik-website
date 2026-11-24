import { Container } from "./ui/Container";
import { CtaShevitsa } from "./CtaShevitsa";
import { Reveal } from "./ui/Reveal";
import { Display } from "@/components/ui/Typography";

export function CtaSection() {
  return (
    <div className="w-full bg-cream px-page lg:px-8">
      <section
        id="cta-section"
        className="relative w-full overflow-hidden bg-primary py-8 sm:py-section-emphasis"
      >
        <CtaShevitsa mobile="beside" />
        <Container className="relative z-20 max-sm:px-4">
          <Reveal className="max-w-[950px] text-left">
            <Display
              as="p"
              weight="medium"
              tone="white"
              className="max-sm:text-[1.625rem]! max-sm:leading-[1.28]!"
            >
              Развитието не е състезание. Растежник помага да го наблюдавате, а
              не да го сравнявате.
            </Display>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
