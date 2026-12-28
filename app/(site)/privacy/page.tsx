import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { buildWhatsAppLink } from "@/lib/whatsapp";

/**
 * Keep this notice in step with the production site's data practices and
 * update PRIVACY_UPDATED when they change.
 */
const PRIVACY_UPDATED = { iso: "2026-12-28", label: "28 December 2026" } as const;

export const metadata: Metadata = pageMetadata({
  title: "Privacy Notice",
  description:
    "How MelCrochet Gifted Hands handles enquiries, WhatsApp orders, quotes, invoices and cookieless website analytics, and how to exercise your POPIA rights.",
  path: "/privacy",
});

type Section = { id: string; title: string; body: React.ReactNode };

const LINK = "font-semibold text-ink underline underline-offset-4 hover:text-brown";

const SECTIONS: Section[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>
          {SITE.name} is a handmade crochet business based in {SITE.locality}, South Africa, run by
          founder Melissa Ruvimbo Buchirai, who is responsible for your personal information
          (our Information Officer under the Protection of Personal Information Act, 2013 — POPIA).
        </p>
        <p>
          For questions about this notice or your information, email{" "}
          <a href={`mailto:${SITE.email}`} className={LINK}>
            {SITE.email}
          </a>{" "}
          or WhatsApp {SITE.whatsappDisplay}.
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect and why",
    body: (
      <>
        <p>
          <strong>Contact form.</strong>{" "}
          When you send a message on our{" "}
          <Link href="/contact" className={LINK}>
            contact page
          </Link>
          , we receive your name and message, plus your email address and phone number if you
          choose to give them. We use these only to reply to you and to help with your order or
          question.
        </p>
        <p>
          <strong>Enquiry list.</strong> Your selections, quantities and notes stay in this browser’s local storage until you remove them or clear site data. Opening WhatsApp passes your draft to WhatsApp. Avoid sensitive details on a shared device.
        </p>
        <p>
          <strong>WhatsApp orders and enquiries.</strong>{" "}
          Our WhatsApp links can open a draft with details such as the product, the colour and size
          you chose or the lesson you&apos;re interested in. We receive your message when you send it.
          WhatsApp is operated by Meta and has its own privacy policy. We use what you share to
          answer enquiries, arrange lessons, and quote, make and deliver orders.
        </p>
        <p>
          <strong>Quotes and invoices.</strong>{" "}
          When we prepare a quote or invoice, we record your name, any contact or billing details
          you provide, the order and its payment history. We use these details to prepare and
          share your documents, fulfil your order and keep business records. These records are
          kept in our private dashboard.
        </p>
        <p>
          <strong>Technical information.</strong>{" "}
          Our hosting provider processes information such as your IP address and browser details
          to deliver the site. We also use IP addresses to limit repeated contact-form submissions
          and protect the site from abuse.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and analytics",
    body: (
      <>
        <p>
          <strong>Public website.</strong>{" "}
          You can browse the shop and send an enquiry without accepting cookies. We don&apos;t use
          Google Analytics or advertising cookies on the public site.
        </p>
        <p>
          <strong>Website analytics.</strong>{" "}
          We use Vercel Web Analytics to understand which pages are visited and see broad trends
          such as referring sites, countries and device types. Vercel measures visits without
          using cookies and reports the results to us as aggregate statistics. Read more in{" "}
          <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noopener noreferrer" className={LINK}>
            Vercel&apos;s analytics privacy documentation
          </a>
          .
        </p>
        <p>
          <strong>Staff dashboard.</strong>{" "}
          When a staff member signs in, we use an essential session cookie to keep them signed in
          and protect access to the dashboard.
        </p>
        <p>
          <strong>Embedded videos.</strong>{" "}
          Some journal pages embed YouTube videos in privacy-enhanced mode. The player is provided
          by YouTube and may process technical information when it loads or when you use it. See{" "}
          <a href="https://support.google.com/youtube/answer/171780?expand=PrivacyEnhancedMode&amp;hl=en" target="_blank" rel="noopener noreferrer" className={LINK}>
            YouTube&apos;s guide to embedded videos
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <p>
          We don&apos;t sell or rent your personal information. We use Vercel for website hosting
          and analytics, Railway for our database and Cloudinary for image hosting. Where relevant,
          we also use WhatsApp (Meta) for messages and YouTube (Google) for embedded videos. If we
          arrange delivery, we share the details needed to deliver your order with the courier.
        </p>
        <p>
          Some of these providers may process information outside South Africa.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <p>
        We keep enquiries and order conversations for as long as needed to respond, complete
        orders and keep business records. We keep quotes, invoices and payment records as needed
        for accounting and applicable record-keeping requirements. You can ask us to delete
        information we no longer need to keep.
      </p>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <p>
        The site uses HTTPS. Access to enquiries, quotes and invoices through the staff dashboard
        requires a staff login.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>Under POPIA you may ask us to:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>confirm whether we hold personal information about you, and give you a copy;</li>
          <li>correct or update information that is wrong or out of date;</li>
          <li>delete your information, where we no longer need to keep it;</li>
          <li>stop using your information, or object to how we use it.</li>
        </ul>
        <p>
          Email{" "}
          <a href={`mailto:${SITE.email}`} className={LINK}>
            {SITE.email}
          </a>{" "}
          or{" "}
          <a href={buildWhatsAppLink("Hi MelCrochet, I have a question about my personal information.")} target="_blank" rel="noopener noreferrer" className={LINK}>
            message us on WhatsApp
          </a>{" "}
          and we&apos;ll respond as soon as we can. If you&apos;re unhappy with how we handle your
          information, you may complain to the{" "}
          <a href="https://inforegulator.org.za" target="_blank" rel="noopener noreferrer" className={LINK}>
            Information Regulator (South Africa)
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        We make pieces for babies and children, but this website is meant for adults. We don&apos;t
        knowingly collect personal information from children — please ask a parent or guardian to
        get in touch on a child&apos;s behalf.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this notice",
    body: (
      <p>
        If we change how we handle personal information, we&apos;ll update this page and the date
        at the top.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <>
      <section className="bg-cream">
        <div className="shell pb-16 pt-14 sm:pb-20 sm:pt-20">
          <p className="label text-gold-deep">Client Care</p>
          <h1 className="mt-6 max-w-4xl text-display">Privacy Notice</h1>
          <p className="mt-6 max-w-xl font-sans leading-relaxed text-ink/70">
            How we collect, use and protect your personal information when you browse our site,
            send us a message or order on WhatsApp.
          </p>
          <p className="label mt-6 text-ink/65">
            Last updated <time dateTime={PRIVACY_UPDATED.iso}>{PRIVACY_UPDATED.label}</time>
          </p>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-cream py-20 sm:py-28">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <nav aria-label="On this page" className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="label text-gold-deep">On this page</p>
              <ol className="mt-5 flex flex-col gap-3 font-sans text-sm text-ink/75">
                {SECTIONS.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="hover:text-ink">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <div className="lg:col-span-7 lg:col-start-6">
            {SECTIONS.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-28 border-t border-ink/15 py-10 first:border-t-0 first:pt-0">
                <h2 id={`${s.id}-title`} className="font-display text-2xl sm:text-[1.75rem]">
                  {s.title}
                </h2>
                <div className="mt-5 space-y-4 font-sans text-[0.9375rem] leading-relaxed text-ink/75 [&_code]:font-mono [&_code]:text-[0.8125rem] [&_strong]:text-ink">
                  {s.body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
