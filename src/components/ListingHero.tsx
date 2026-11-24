import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Display, Lead } from "@/components/ui/Typography";

export function ListingHero({
  mark,
  title,
  children,
  className = "",
}: {
  mark?: ReactNode;
  title: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center gap-cluster${
        mark
          ? " max-md:grid max-md:grid-cols-[3rem_minmax(0,1fr)] max-md:gap-x-3 max-md:gap-y-3"
          : ""
      }${className ? ` ${className}` : ""}`}
    >
      {mark ? (
        <Reveal className="max-md:self-center max-md:[&_img]:h-auto max-md:[&_img]:max-h-12 max-md:[&_img]:w-auto max-md:[&_img]:max-w-full max-md:[&_svg]:h-auto max-md:[&_svg]:max-h-12 max-md:[&_svg]:w-auto max-md:[&_svg]:max-w-full max-md:[&_.icon-token]:h-12 max-md:[&_.icon-token]:w-12">
          {mark}
        </Reveal>
      ) : null}
      <div className={`min-w-0${mark ? " max-md:contents" : ""}`}>
        <Reveal delay={mark ? 100 : 0} className={mark ? "max-md:col-start-2" : undefined}>
          <Display className="text-balance md:text-nowrap">{title}</Display>
        </Reveal>
        <Reveal
          delay={mark ? 220 : 140}
          className={mark ? "max-md:col-span-2 max-md:[&_p]:mt-0" : undefined}
        >
          {typeof children === "string" ? (
            <Lead className="mt-4 max-w-hero-lead sm:mt-5">{children}</Lead>
          ) : (
            children
          )}
        </Reveal>
      </div>
    </div>
  );
}
