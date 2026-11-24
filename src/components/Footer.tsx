import Link from "next/link";
import { ContactTrigger } from "@/components/ContactModal";
import { Logo } from "./Header";
import { FullWidth } from "./ui/Container";
import { Reveal } from "./ui/Reveal";

const platformItems = [
  { label: "Въпросници", href: "/questionnaires" },
  { label: "Полезна информация", href: "/tips" },
  { label: "Ресурси", href: "/resources" },
  { label: "Специалисти", href: "/specialists" },
];

const aboutItems = [
  { label: "За нас", href: "/about" },
  { label: "Новини", href: "/news" },
  { label: "FAQs", href: "/faq" },
];

const legalItems = [
  { label: "Поверителност", href: "/privacy" },
  { label: "Бисквитки", href: "/cookies" },
];

const footerLinkClass =
  "inline-flex min-h-11 items-center text-footer-text transition-opacity hover:opacity-80 md:inline md:min-h-0";

export function Footer() {
  return (
    <footer className="w-full bg-primary-dark">
      <FullWidth className="pt-section-quiet pb-cluster">
        <Reveal className="flex flex-col gap-block lg:flex-row lg:justify-between">
          <div className="max-w-[400px]">
            <Link href="/" aria-label="Растежник начало" className="inline-flex min-h-11 items-center md:inline md:min-h-0">
              <Logo variant="footer" />
            </Link>
            <p className="mt-stack text-base leading-[1.4] text-footer-text">
              Образователна платформа за родители и специалисти, посветени на
              първите години от живота на детето.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-12 gap-y-10 sm:gap-16 lg:gap-30">
            <div>
              <h3 className="text-lg font-bold text-white max-md:leading-[1.3]">Платформа</h3>
              <ul className="mt-cluster flex flex-col gap-1 md:gap-3">
                {platformItems.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`text-base ${footerLinkClass}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white max-md:leading-[1.3]">За Растежник</h3>
              <ul className="mt-cluster flex flex-col gap-1 md:gap-3">
                {aboutItems.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`text-base ${footerLinkClass}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <ContactTrigger className={`text-left text-base ${footerLinkClass}`}>
                    Контакти
                  </ContactTrigger>
                </li>
              </ul>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120} className="mt-block flex flex-col items-start justify-between gap-4 border-t border-[rgba(255,255,255,0.13)] pt-cluster sm:flex-row sm:items-center">
          <p className="text-sm text-footer-text">
            © 2024 Растежник. Всички права запазени.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalItems.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={`text-sm ${footerLinkClass}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </FullWidth>
    </footer>
  );
}
