import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { PHONE_HREF, SITE } from "@/lib/site";
import WhatsAppButton from "@/components/WhatsAppButton";
import ContactQR from "@/components/ContactQR";
import EnquiryForm from "@/components/EnquiryForm";
import { FacebookIcon, InstagramIcon, YouTubeIcon } from "@/components/SocialIcons";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us & WhatsApp Orders",
  description:
    "Message MelCrochet Gifted Hands on WhatsApp or by email to order handmade crochet blankets, bags, hats and gifts, or to ask about a custom order.",
  path: "/contact",
});

const CHANNELS = [
  {
    label: "WhatsApp",
    value: SITE.whatsappDisplay,
    note: "Fastest — orders and custom requests",
    href: buildWhatsAppLink(),
    icon: MessageCircle,
    external: true,
  },
  { label: "Phone", value: SITE.whatsappDisplay, note: "Prefer to talk? Give us a call", href: PHONE_HREF, icon: Phone, external: false },
  { label: "Email", value: SITE.email, note: "For anything longer", href: `mailto:${SITE.email}`, icon: Mail, external: false },
  {
    label: "Instagram",
    value: SITE.instagramHandle,
    note: "New pieces and works in progress",
    href: SITE.instagram,
    icon: InstagramIcon,
    external: true,
  },
  {
    label: "YouTube",
    value: SITE.youtubeHandle,
    note: "Videos from the studio",
    href: SITE.youtube,
    icon: YouTubeIcon,
    external: true,
  },
  { label: "Facebook", value: "MelCrochet", note: "Follow along", href: SITE.facebook, icon: FacebookIcon, external: true },
];

export default function ContactPage() {
  return (
    <section className="bg-cream">
      <div className="grid lg:grid-cols-2">
        {/* Details */}
        <div className="bg-ink px-5 py-20 text-cream sm:px-8 sm:py-28 lg:pl-[max(2rem,calc((100vw-90rem)/2+2rem))] lg:pr-16 xl:pl-[max(3.5rem,calc((100vw-90rem)/2+3.5rem))]">
          <p className="label text-gold">Contact</p>
          <h1 className="mt-6 text-display">
            Get in <span className="italic text-gold">Touch</span>
          </h1>
          <p className="mt-6 max-w-md font-sans leading-relaxed text-cream/80">
            The fastest way to reach us is WhatsApp — for everything else, use the
            form and we&apos;ll reply as soon as we can.
          </p>
          <div className="mt-10">
            <WhatsAppButton href={buildWhatsAppLink()} label="Enquire via WhatsApp" tone="gold" size="lg" />
          </div>

          <section aria-labelledby="business-hours" className="mt-10 max-w-md">
            <h2 id="business-hours" className="label text-gold">Business hours</h2>
            <dl className="mt-3 divide-y divide-cream/20 text-sm">
              <div className="flex flex-wrap justify-between gap-2 py-3">
                <dt>{SITE.hours.days[0]}–{SITE.hours.days.at(-1)}</dt>
                <dd className="tabular-nums">{SITE.hours.opens}–{SITE.hours.closes}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 py-3">
                <dt>Sundays and public holidays</dt>
                <dd>Closed</dd>
              </div>
            </dl>
          </section>
          {/* TODO(melcrochet): supply real content for a specific response window. */}
          <ContactQR/>
          <ul className="mt-16 border-t border-cream/15">
            {CHANNELS.map((c) => (
              <li key={c.label} className="border-b border-cream/15">
                <a
                  href={c.href}
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-center gap-5 py-5"
                >
                  <c.icon className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="label block text-cream/60">{c.label}</span>
                    <span className="mt-1 block break-words font-display text-xl group-hover:text-gold">{c.value}</span>
                    <span className="mt-1 block font-sans text-xs text-cream/60">{c.note}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-cream/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-8 flex items-center gap-3 font-sans text-sm text-cream/70">
            <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
            Based in {SITE.locality}, South Africa &middot; Collection by arrangement
          </p>
        </div>

        {/* Form */}
        <div className="px-5 py-20 sm:px-8 sm:py-28 lg:pl-16 lg:pr-[max(2rem,calc((100vw-90rem)/2+2rem))] xl:pr-[max(3.5rem,calc((100vw-90rem)/2+3.5rem))]">
          <p className="label text-gold-deep">Send a Message</p>
          <h2 className="mt-6 text-section">
            We&apos;d love to <span className="italic">hear from you.</span>
          </h2>
          <div id="message" className="mt-12 max-w-xl scroll-mt-24">
            <EnquiryForm />
          </div>
        </div>
      </div>
    </section>
  );
}
