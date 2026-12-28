import { getTestimonials } from "@/lib/queries";
import { testimonials } from "@/lib/testimonials";
import { REVIEW_URL } from "@/lib/site";
import TestimonialsCarousel from "./TestimonialsCarousel";

export default async function Testimonials({ productType }: { productType?: string }) {
  const entries = [
    ...(await getTestimonials()),
    ...testimonials.flatMap((t, i) =>
      t.firstName && t.quote && !t.quote.startsWith("TODO(")
        ? [
            {
              id: "quote-" + i,
              quote: t.quote,
              customerName: t.firstName,
              location: t.area,
              imageUrl: t.image ?? null,
              productName: t.productType,
            },
          ]
        : [],
    ),
  ].filter((t) => !productType || t.productName === productType);
  if (!entries.length && !REVIEW_URL) return null;
  return (
    <section aria-labelledby="testimonials-title" className="bg-cream py-24 text-center sm:py-32">
      <div className="shell">
        <h2 id="testimonials-title" className="label mb-10 text-gold-deep">
          Kind Words
        </h2>
        <TestimonialsCarousel testimonials={entries} />
        {REVIEW_URL && (
          <a className="inline-flex min-h-11 items-center underline" href={REVIEW_URL}>
            Leave a Google review
          </a>
        )}
      </div>
    </section>
  );
}
