"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Form from "next/form";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, Phone, Search, X } from "lucide-react";
import { BasketLink } from "./Enquiry";
import Logo from "@/components/Logo";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { PHONE_HREF, SITE } from "@/lib/site";

const PRIMARY_LEFT = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/crochet-lessons", label: "Lessons" },
];
const PRIMARY_RIGHT = [
  { href: "/about", label: "Our Story" },
  { href: "/custom-orders", label: "Custom Orders" },
  { href: "/contact", label: "Contact" },
];
const SECONDARY = [
  { href: "/blog", label: "Journal" },
  { href: "/faq", label: "Delivery & FAQ" },
];
const MOBILE_PRIMARY = [...PRIMARY_LEFT, ...PRIMARY_RIGHT];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export default function Nav({ seasonalLink = { href: "/collections#seasonal-edit", label: "Explore the seasonal edit" } }: { seasonalLink?: { href: string; label: string } }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const searchButtonRef=useRef<HTMLButtonElement>(null);
  const menu=useRef<HTMLDialogElement>(null);
  const search=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    if(!menuOpen&&!searchOpen)return;
    const dialog=(menuOpen?menu:search).current!;
    const trigger=(menuOpen?menuButtonRef:searchButtonRef).current;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    dialog.showModal();
    if(searchOpen)searchInputRef.current?.focus();
    function wrap(event:KeyboardEvent){
      if(event.key!=="Tab")return;
      const controls=dialog.querySelectorAll<HTMLElement>("a[href],button,input");
      const first=controls[0],last=controls[controls.length-1];
      if(event.shiftKey?document.activeElement===first:document.activeElement===last){
        event.preventDefault();
        (event.shiftKey?last:first).focus();
      }
    }
    dialog.addEventListener("keydown",wrap);
    return ()=>{
      dialog.removeEventListener("keydown",wrap);
      dialog.close();
      document.body.style.overflow=previous;
      trigger?.focus({preventScroll:true});
    };
  },[menuOpen,searchOpen]);

  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
  };

  const desktopLink = (link: { href: string; label: string }) => {
    const active = isActive(pathname, link.href);
    return (
      <Link
        key={link.href}
        href={link.href}
        aria-current={active ? "page" : undefined}
        className={`label relative inline-flex min-h-11 items-center whitespace-nowrap py-2 transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-ink after:transition-transform after:duration-500 hover:text-ink ${
          active ? "text-ink after:scale-x-100" : "text-ink/70 after:scale-x-0 hover:after:scale-x-100"
        }`}
      >
        {link.label}
      </Link>
    );
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] bg-ink px-4 py-3 font-sans text-sm text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      {/* Announcement bar — factual service promise only. */}
      <div className="bg-ink text-cream/80" data-ga-location="announcement_bar">
        <p className="shell flex min-h-11 flex-wrap items-center justify-center gap-x-2 text-center text-[13px] font-semibold tracking-wide">
          <Link href={seasonalLink.href} className="inline-flex min-h-11 items-center text-cream hover:text-gold">{seasonalLink.label}</Link>
          <span aria-hidden="true" className="hidden text-gold sm:inline">&middot;</span>
          <a
            href={buildWhatsAppLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden min-h-11 items-center text-cream hover:text-gold sm:inline-flex"
          >
            Enquire via WhatsApp {SITE.whatsappDisplay}
          </a>
        </p>
      </div>

      <header data-ga-location="header" className="sticky top-0 z-50 border-b border-ink/10 bg-cream/92 backdrop-blur-md supports-[backdrop-filter]:bg-cream/85">
        <div className="shell grid h-[4.5rem] grid-cols-[1fr_auto_1fr] items-center gap-1 lg:h-20">
          {/* Left */}
          <div className="flex items-center">
            <button
              ref={menuButtonRef}
              type="button"
              className="-ml-2 flex h-11 w-11 items-center justify-center lg:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => {
                setSearchOpen(false);
                setMenuOpen(true);
              }}
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
            {/* Click-to-call on phones, balancing search + WhatsApp on the right. */}
            <a
              href={PHONE_HREF}
              aria-label={`Call ${SITE.whatsappDisplay}`}
              className="hidden h-11 w-11 items-center justify-center text-ink/80 sm:flex lg:hidden"
            >
              <Phone className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </a>
            <nav aria-label="Primary" className="hidden items-center gap-4 lg:flex xl:gap-6">
              {PRIMARY_LEFT.map(desktopLink)}
            </nav>
          </div>

          {/* Centre */}
          <Link href="/" aria-label={`${SITE.name} — home`} className="block" onClick={closeAll}>
            <Logo variant="horizontal" decorative preload className="h-8 w-auto sm:h-11 lg:h-14" />
          </Link>

          {/* Right */}
          <div className="flex items-center justify-end gap-1 lg:gap-2 xl:gap-5">
            <nav aria-label="Secondary" className="hidden items-center gap-3 lg:flex xl:gap-6">
              {PRIMARY_RIGHT.map(desktopLink)}
            </nav>
            <div className="flex items-center gap-1">
              <BasketLink/>
              <button
                type="button"
                ref={searchButtonRef}
                aria-label={searchOpen ? "Close search" : "Search products"}
                aria-expanded={searchOpen}
                aria-controls="site-search"
                onClick={() => setSearchOpen((v) => !v)}
                className="flex h-11 w-11 items-center justify-center text-ink/80 transition-colors hover:text-ink"
              >
                {searchOpen ? (
                  <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Search className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                )}
              </button>
              <a
                href={buildWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Enquire via WhatsApp"
                className="hidden h-11 w-11 items-center justify-center sm:flex"
              >
                <MessageCircle className="h-5 w-5 xl:h-4 xl:w-4" strokeWidth={1.5} aria-hidden="true" />

              </a>
            </div>
          </div>
        </div>

        {/* Search panel */}
        <dialog ref={search} onCancel={closeAll} aria-label="Search products"
          id="site-search"
          className="fixed inset-x-0 top-0 m-0 w-full max-w-none text-ink backdrop:bg-ink/40 border-b border-ink/10 bg-cream shadow-[0_24px_48px_-24px_rgba(21,21,21,0.25)]"
        >
          <Form action="/products" className="shell flex items-center gap-4 py-6 sm:py-8" onSubmit={closeAll}>
            <label htmlFor="site-search-input" className="sr-only">
              Search the collection
            </label>
            <Search className="h-6 w-6 shrink-0 text-ink/60" strokeWidth={1.25} aria-hidden="true" />
            <input
              ref={searchInputRef}
              id="site-search-input"
              name="q"
              type="search"
              placeholder="Search blankets, bags, sweaters…"
              autoComplete="off"
              className="min-w-0 flex-1 border-0 border-b border-ink/20 bg-transparent py-1 font-display text-2xl placeholder:text-ink/70 focus:border-ink focus:outline-none focus-visible:outline-none focus-visible:shadow-[0_1px_0_0_var(--color-ink)] sm:text-4xl"
            />
            <button type="submit" className="label min-h-11 shrink-0 border-b border-ink pb-1 hover:text-gold-deep">
              Search
            </button>
            <button type="button" onClick={closeAll} aria-label="Close search" className="grid size-11 shrink-0 place-items-center"><X aria-hidden/></button>
          </Form>
        </dialog>
      </header>

      {/* Full-screen mobile menu */}
      <dialog ref={menu} onCancel={closeAll}
        id="mobile-menu"
        data-ga-location="mobile_menu"
        aria-modal="true"
        aria-label="Menu"
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-ink text-cream"
      >
        <div className="shell flex min-h-full flex-col pb-10">
          <div className="flex h-[4.5rem] items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                menuButtonRef.current?.focus();
              }}
              aria-label="Close menu"
              className="-ml-2 flex h-11 w-11 items-center justify-center"
            >
              <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
            <Logo variant="horizontal" on="dark" decorative className="h-9 w-auto" />
            <span className="w-11" aria-hidden="true" />
          </div>

          <nav aria-label="Mobile" className="mt-8">
            <ol className="flex flex-col">
              {MOBILE_PRIMARY.map((link, i) => {
                const active = isActive(pathname, link.href);
                return (
                  <li
                    key={link.href}
                    className={`border-b border-cream/10 ${menuOpen ? "enter" : ""}`}
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    <Link
                      href={link.href}
                      onClick={closeAll}
                      aria-current={active ? "page" : undefined}
                      className="flex items-baseline gap-4 py-4"
                    >
                      <span className="label w-6 tabular-nums text-gold">{String(i + 1).padStart(2, "0")}</span>
                      <span className={`font-display text-4xl ${active ? "italic text-gold" : ""}`}>
                        {link.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
            <ul className="mt-8 flex flex-wrap gap-6">
              <li><Link href={seasonalLink.href} onClick={closeAll} className="label text-gold">{seasonalLink.label}</Link></li>
              {SECONDARY.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} onClick={closeAll} className="label text-cream/80 hover:text-cream">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto pt-12">
            <a
              href={buildWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center justify-center gap-3 bg-gold px-6 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-ink"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Enquire via WhatsApp
            </a>
            <p className="label mt-6 text-center text-cream/60">
              <a href={PHONE_HREF} className="hover:text-cream">
                {SITE.whatsappDisplay}
              </a>{" "}
              &middot;{" "}
              <a href={`mailto:${SITE.email}`} className="hover:text-cream">
                {SITE.email}
              </a>
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
