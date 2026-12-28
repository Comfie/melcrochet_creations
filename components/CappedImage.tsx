import { getImageProps, type ImageProps } from "next/image";

// Retain Next's format negotiation and fill styling, but never advertise
// a candidate wider than the supplied Cloudinary transformation.
export default function CappedImage({ limit, preload, ...image }: ImageProps & { limit: number }) {
  const { props } = getImageProps({
    ...image,
    loading: preload ? "eager" : image.loading,
    fetchPriority: preload ? "high" : image.fetchPriority,
  });
  const candidates = props.srcSet
    ?.split(", ")
    .filter((entry) => Number(entry.match(/ (\d+)w$/)?.[1]) <= limit);
  const src = candidates?.at(-1)?.split(" ")[0] ?? String(image.src);
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} alt={image.alt} srcSet={candidates?.join(", ") || undefined} src={src} />;
}
