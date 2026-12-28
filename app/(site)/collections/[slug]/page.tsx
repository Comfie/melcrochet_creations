import { notFound } from "next/navigation";
import { COLLECTIONS, getCollectionBySlug } from "@/lib/collections";
import { pageMetadata } from "@/lib/seo";
import ProductsPage from "../../products/(shop)/page";

export const revalidate = 60;
export function generateStaticParams() {
  return COLLECTIONS.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const record = getCollectionBySlug((await params).slug);
  if (!record) notFound();
  return pageMetadata({ ...record.seo, path: "/collections/" + record.slug });
}
export default async function Collection({ params }: Props) {
  const { slug } = await params;
  if (!getCollectionBySlug(slug)) notFound();
  return <ProductsPage searchParams={Promise.resolve({ collection: slug })} />;
}
