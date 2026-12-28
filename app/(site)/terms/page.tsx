import Link from "next/link";
import { FAQS } from "@/lib/policies";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata({
  title: "Terms and deposits",
  path: "/terms",
  description: "MelCrochet’s current FAQ guidance on deposits, payment, lead times, delivery and returns.",
});
// TODO(melcrochet): legal review before publication.
export default function Terms() {
  return (
    <article className="shell py-16">
      <h1 className="text-display">Terms and deposits</h1>
      <p className="mt-6">
        From our{" "}
        <Link className="underline" href="/faq">
          frequently asked questions
        </Link>
        .
      </p>
      {FAQS.filter((f) => ["payment", "lead-time", "returns", "delivery"].includes(f.id)).map((f) => (
        <section key={f.id} className="mt-10 max-w-2xl">
          <h2 className="font-display text-3xl">{f.question}</h2>
          <p className="mt-4 leading-relaxed">{f.answer}</p>
        </section>
      ))}
    </article>
  );
}
