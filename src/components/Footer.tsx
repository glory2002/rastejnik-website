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
  { label: "Чести въпроси", href: "/faq" },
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
      <FullWidth className="pt-block pb-card-compact lg:pt-section-quiet lg:pb-cluster">
        <Reveal className="flex flex-col gap-cluster lg:flex-row lg:justify-between lg:gap-block">
          <div className="max-w-[400px]">
            <Link href="/" aria-label="Растежник начало" className="flex w-fit min-h-11 items-end md:inline-flex md:min-h-0 md:items-center">
              <Logo variant="footer" />
            </Link>
            <p className="mt-card-copy text-label text-footer-text md:mt-stack">
              Образователна платформа за родители и специалисти, посветени на
              първите години от живота на детето.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-cluster gap-y-block lg:flex lg:gap-30">
            <div>
              <h3 className="text-lg font-bold text-white max-md:leading-[1.3]">Платформа</h3>
              <ul className="mt-stack flex flex-col md:gap-3 lg:mt-cluster">
                {platformItems.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`text-label ${footerLinkClass}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white max-md:leading-[1.3]">За Растежник</h3>
              <ul className="mt-stack flex flex-col md:gap-3 lg:mt-cluster">
                {aboutItems.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`text-label ${footerLinkClass}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <ContactTrigger className={`text-left text-label ${footerLinkClass}`}>
                    Контакти
                  </ContactTrigger>
                </li>
              </ul>
            </div>
          </div>
        </Reveal>

        <div className="mt-block flex flex-col items-start justify-between gap-page sm:flex-row sm:items-center">
          <p className="text-sm text-footer-text">
            © 2024 Растежник. Всички права запазени.
          </p>
          <ul className="flex flex-wrap gap-x-page gap-y-card-copy">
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
        </div>
      </FullWidth>
    </footer>
  );
}
