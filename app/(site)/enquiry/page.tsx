import { Basket } from "@/components/Enquiry";
import { getCachedProducts } from "@/lib/queries";
import { parseVariantList } from "@/lib/product-variants";
export const metadata = { title: "Your enquiry", robots: { index: false, follow: true } };
export const revalidate = 60;

export default async function Enquiry() {
  const catalogue = (await getCachedProducts(null)).map((p) => ({
    id: p.id,
    imageUrl: p.imageUrl,
    price: p.priceFrom ?? null,
    colours: parseVariantList(p.colours),
    sizes: parseVariantList(p.sizes),
  }));
  return (
    <section id="enquiry-list" className="shell py-12 sm:py-20">
      <h1 className="text-display">Your enquiry</h1>
      <Basket catalogue={catalogue} />
    </section>
  );
}
