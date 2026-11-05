"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { Mail, MessageCircle, ChevronDown, MapPin } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

type FooterLink = {
  label: string;
  href?: string;
  icon?: ReactNode;
};

function FooterLinkGroup({ title, links, defaultOpen = false }: { title: string; links: FooterLink[]; defaultOpen?: boolean }) {
  const linkList = (
    <div className="mt-3 flex flex-col gap-3">
      {links.map((link) => {
        const content = (
          <>
            {link.icon ? <span className="shrink-0">{link.icon}</span> : null}
            {link.label}
          </>
        );

        if (!link.href) {
          return (
            <p key={link.label} className="flex items-center gap-2 font-body text-sm text-button-text/80">
              {content}
            </p>
          );
        }

        const isExternalLink = !link.href.startsWith("tel:") && !link.href.startsWith("mailto:");

        return (
          <a
            key={link.href}
            href={link.href}
            target={isExternalLink ? "_blank" : undefined}
            rel={isExternalLink ? "noopener noreferrer" : undefined}
            className="flex items-center gap-2 font-body text-sm text-button-text/80 underline decoration-button-text/40 underline-offset-4 transition-colors hover:text-button-text hover:decoration-button-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-button-text"
          >
            {content}
          </a>
        );
      })}
    </div>
  );

  return (
    <>
      <details open={defaultOpen} className="group border-b border-button-text/20 pb-3 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between font-button text-sm font-semibold uppercase tracking-wide text-button-text [&::-webkit-details-marker]:hidden">
          {title}
          <ChevronDown
            aria-hidden="true"
            className="h-4 w-4 transition-transform group-open:rotate-180"
          />
        </summary>
        {linkList}
      </details>
      <section className="hidden flex-col gap-3 lg:flex">
        <h2 className="font-button text-sm font-semibold uppercase tracking-wide text-button-text">
          {title}
        </h2>
        {linkList}
      </section>
    </>
  );
}

export function Footer() {
  const { t } = useLanguage();

  const quickLinksInfo = [
    { label: t.footer.privacyPolicy, href: "/pdfs/privacy-and-policy.pdf" },
    { label: t.footer.imprint, href: "/pdfs/imprint.pdf" },
    { label: t.footer.termsAndConditions, href: "/pdfs/terms-and-conditions.pdf" },
  ];

  const quickLinksShipReturn = [
    { label: t.footer.rightOfWithdrawal, href: "/pdfs/right-of-withdrawal.pdf" },
    { label: t.footer.shippingConditions, href: "/pdfs/shipping-conditions.pdf" },
  ];

  const contactLinks = [
    {
      label: "+49 155 10305340",
      icon: <MessageCircle className="h-4 w-4" strokeWidth={1.5} />,
    },
    {
      label: "dl-moderne-bayong@gmx.de",
      icon: <Mail className="h-4 w-4" strokeWidth={1.5} />,
    },
    {
      label: "Landgraf-philipps-Anlage 52, 64283 Darmstadt Germany",
      icon: <MapPin className="h-4 w-4" strokeWidth={1.5} />,
    },
  ];

  return (
    <footer className="bg-button">
      <div className="mx-auto max-w-6xl px-10 py-14 flex flex-col lg:justify-center lg:flex-row gap-12">
        <div className="lg:text-left">
          <div className="flex items-center lg:justify-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-full border border-button-text/30 overflow-hidden">
              <Image
                src="/img/logo.jpg"
                alt="DL Moderne logo"
                width={40}
                height={40}
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <p className="font-display font-bold text-lg text-button-text">
              DL Moderne
            </p>
          </div>
          <p className="font-body text-sm text-button-text/80 leading-relaxed max-w-xs">
            {t.footer.description}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-10 justify-around">
          <FooterLinkGroup title={t.footer.getInTouch} links={contactLinks} defaultOpen />
          <FooterLinkGroup
            title={t.footer.shippingAndReturns}
            links={quickLinksShipReturn}
            defaultOpen
          />
          <FooterLinkGroup title={t.footer.information} links={quickLinksInfo} defaultOpen />
        </div>
      </div>

      <div>
        <p className="font-body text-xs text-center text-button-text/60 pb-5">
          © {new Date().getFullYear()} DL Moderne. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}