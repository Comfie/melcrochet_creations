import Image from "@/components/CappedImage";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { PORTFOLIO } from "@/lib/portfolio";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const gifts = [
  {
    title: "Crochet handbags",
    photo: PORTFOLIO.pinkBag,
    description: "A chunky little carryall for someone who loves pink. Ask about other colours.",
    piece: "a crochet handbag",
  },
  {
    title: "Colourful ruffle hats",
    photo: PORTFOLIO.ruffleHats,
    description: "A playful brim for sunny days, crocheted in their favourite colour.",
    piece: "a crochet ruffle hat",
  },
  {
    title: "Custom crochet gifts",
    photo: PORTFOLIO.redCardigan,
    description: "Make it personal with a tie-front cardigan or a piece inspired by your own idea.",
    piece: "a custom crochet gift",
  },
];

export function ChristmasHero() {
  return (
    <section aria-labelledby="hero-title" className="bg-[#351720] text-cream">
      <div className="shell grid items-center gap-9 py-10 sm:gap-12 sm:py-14 lg:grid-cols-2 lg:gap-16 xl:gap-24">
        <div>
          <p className="label text-[#e9c887]">Christmas at MelCrochet</p>
          <h1 id="hero-title" className="mt-5 text-[clamp(3.25rem,2.2rem+5vw,7.25rem)] leading-[0.88] sm:mt-7">
            A Christmas <span className="block italic text-[#f0d294]">made by hand.</span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-cream/85 sm:mt-8 sm:text-lg">
            Find handmade crochet bags, sunny-day hats and personal gifts for a South African summer Christmas.
          </p>
          <div className="mt-7 sm:mt-9">
            <ButtonLink href="#christmas-gifts" variant="gold" size="lg" className="text-center">
              Explore Christmas gifts
            </ButtonLink>
          </div>
          <TextLink href="/summer-collection" className="mt-3 min-h-11 text-cream sm:mt-4">
            Shop summer crochet
          </TextLink>
        </div>
        <div className="border border-[#e9c887]/45 p-2 sm:p-3">
          <div className="relative aspect-square overflow-hidden bg-[#51222b] lg:aspect-[4/5]">
            <Image limit={960}
              src="/christmas-crochet-gift.webp"
              alt="Pink crochet handbag on a gold gift box with ribbon and Christmas bells"
              fill
              preload
              quality={75}
              sizes="(max-width: 1023px) 100vw, (max-width: 1440px) 45vw, 620px"
              className="object-cover object-[center_55%]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function ChristmasGifts() {
  return (
    <section id="christmas-gifts" aria-labelledby="christmas-gifts-title" className="scroll-mt-24 bg-cream py-16 sm:py-24">
      <div className="shell">
        <div className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-16">
          <h2 id="christmas-gifts-title" className="text-display">
            Handmade gifts, <em>chosen for them.</em>
          </h2>
          <p className="max-w-md leading-relaxed text-ink/75">
            Choose an idea below and tell us your colours and the date you need it. We’ll confirm your price and timing on WhatsApp before you order.
          </p>
        </div>
        <div className="mt-9 grid gap-x-6 gap-y-10 sm:mt-12 sm:grid-cols-3">
          {gifts.map(({ title, photo, description, piece }) => (
            <article key={title}>
              <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                <Image limit={960}
                  src={photo.url}
                  alt={photo.alt}
                  fill
                  quality={75}
                  sizes="(max-width: 639px) 100vw, (max-width: 1440px) 33vw, 430px"
                  className="object-cover"
                />
              </div>
              <h3 className="mt-5 font-display text-3xl">{title}</h3>
              <p className="mt-3 text-sm font-semibold">Price on request</p><p className="text-sm text-ink/75">Size, yarn and design affect the price.</p>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink/75">{description}</p>
              <TextLink
                href={buildWhatsAppLink(`Hi MelCrochet! I'm interested in ${piece} for Christmas. Could you let me know the price and turnaround time?`)}
                external
                className="mt-2 min-h-11 text-gold-deep"
              >
                Enquire via WhatsApp
              </TextLink>
            </article>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-ink/15 pt-6 sm:mt-12">
          <p className="text-sm leading-relaxed text-ink/75">Shopping close to Christmas? Ask what can be ready in time.</p>
          <ButtonLink
            href={buildWhatsAppLink("Hi MelCrochet! I'm looking for a Christmas gift. Could you tell me what might be ready in time?")}
            external
            variant="outline"
          >
            Enquire via WhatsApp
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
