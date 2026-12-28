"use client";
import { useRef, useId, useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { COLOUR_SWATCH } from "@/lib/product-variants";
import { formatPrice } from "@/lib/format-price";
import { cld } from "@/lib/cloudinary-url";
import Image from "./CappedImage";
import { buttonClasses, TextLink } from "./ui/Button";
import { Check, Minus, Plus, ShoppingBag, X } from "lucide-react";
import * as z from "zod/mini";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { SITE } from "@/lib/site";
import WhatsAppButton from "./WhatsAppButton";

const key = "melcrochet.enquiry.v1";
const schema = z.array(
  z.object({
    id: z.string(),
    slug: z.string(),
    name: z.string(),
    colour: z.string(),
    size: z.string(),
    quantity: z.int().check(z.minimum(1), z.maximum(99)),
    note: z.string(),
  }),
);
type Item = z.infer<typeof schema>[number];
function read() {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}
function parse(value: string): Item[] {
  try {
    return schema.parse(JSON.parse(value));
  } catch {
    return [];
  }
}
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(key, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(key, refresh);
  };
}
function useItems() {
  return parse(useSyncExternalStore(subscribe, read, () => "[]"));
}
function save(items: Item[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new Event(key));
    return true;
  } catch {
    return false;
  }
}

export function BasketLink() {
  const count = useItems().reduce((n, item) => n + item.quantity, 0);
  const label = `Enquiry list, ${count} item${count === 1 ? "" : "s"}`;
  return (
    <>
      <Link href="/enquiry" aria-label={label} className="relative grid size-11 shrink-0 place-items-center">
        <ShoppingBag size={20} strokeWidth={1.5} aria-hidden />
        <span
          aria-hidden
          className="absolute top-0 right-0 min-w-5 rounded-full bg-ink px-1 text-center text-xs leading-5 text-cream"
        >
          {count}
        </span>
      </Link>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {label}
      </span>
    </>
  );
}

type Options = { colours: string[]; sizes: string[] };
type Listing = Options & { id: string; imageUrl: string | null; price: number | null };

function Variants({
  options,
  item,
  onChange,
}: {
  options?: Options;
  item: Pick<Item, "colour" | "size">;
  onChange: (value: Partial<Pick<Item, "colour" | "size">>) => void;
}) {
  const group = useId();
  return (
    <div className="grid gap-5">
      {(["colour", "size"] as const).map((field) => {
        const value = item[field],
          values = options?.[field === "colour" ? "colours" : "sizes"] ?? [];
        const label = field === "colour" ? "Colour" : "Size";
        if (!values.length)
          return (
            <label key={field} className="text-sm font-medium">
              {label}
              <input
                className="studio-input"
                placeholder="By arrangement"
                maxLength={60}
                value={value}
                onChange={(e) => onChange({ [field]: e.target.value })}
              />
            </label>
          );
        const choices = [...new Set([...values, ...(value ? [value] : [])])];
        return (
          <fieldset key={field} className="min-w-0">
            <legend className="mb-2 text-sm font-semibold">
              {label} <span className="ml-1 font-normal text-ink/70">{value || "Choose a preference"}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {choices.map((choice) => {
                const swatch = field === "colour" ? COLOUR_SWATCH[choice.toLowerCase()] : null;
                const active = choice === value;
                return (
                  <label
                    key={choice}
                    className={
                      "inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-full border px-3 text-sm focus-within:outline-2 focus-within:outline-offset-2 " +
                      (active ? "border-ink bg-ink text-cream" : "border-ink/25 hover:border-ink")
                    }
                  >
                    <input
                      type="radio"
                      className="sr-only"
                      name={group + field}
                      value={choice}
                      checked={active}
                      onChange={() => onChange({ [field]: choice })}
                    />
                    {swatch && (
                      <span
                        aria-hidden
                        className="size-5 shrink-0 rounded-full border border-current/25"
                        style={{ background: swatch }}
                      />
                    )}
                    <span className="wrap-anywhere first-letter:uppercase">{choice}</span>
                    {active && <Check size={14} aria-hidden />}
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}

export function AddItem({
  id,
  slug,
  name,
  colour = "",
  size = "",
  options,
}: Pick<Item, "id" | "slug" | "name"> & Partial<Pick<Item, "colour" | "size">> & { options?: Options }) {
  const [status, setStatus] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [selection, setSelection] = useState({
    colour: options?.colours.length === 1 ? options.colours[0] : colour,
    size: options?.sizes.length === 1 ? options.sizes[0] : size,
  });
  const choose = options && (options.colours.length > 1 || options.sizes.length > 1);
  function add() {
    const items = parse(read());
    const existing = items.find(
      (i) =>
        i.id === id &&
        i.colour === selection.colour &&
        i.size === selection.size &&
        !i.note &&
        i.quantity < 99,
    );
    if (existing) existing.quantity++;
    else items.push({ id, slug, name, ...selection, quantity: 1, note: "" });
    dialog.current?.close();
    setStatus(save(items) ? "Added" : "Storage unavailable. Please use WhatsApp or contact us.");
  }
  return (
    <div>
      <button
        type="button"
        aria-haspopup={choose ? "dialog" : undefined}
        className="min-h-11 cursor-pointer text-left text-sm font-semibold underline underline-offset-4"
        onClick={() => (choose ? dialog.current?.showModal() : add())}
      >
        Add to enquiry
      </button>
      {choose && (
        <dialog
          aria-labelledby={title}
          ref={dialog}
          className="fixed inset-0 m-auto max-h-[88dvh] w-[min(32rem,92vw)] overflow-y-auto bg-cream p-5 text-ink backdrop:bg-ink/55 sm:p-9"
        >
          <div className="mb-6 flex items-start justify-between gap-3">
            <h2 className="font-display text-3xl" id={title}>
              {name}
            </h2>
            <button
              type="button"
              aria-label="Close options"
              className="grid size-11 shrink-0 place-items-center"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} />
            </button>
          </div>
          <Variants
            options={options}
            item={selection}
            onChange={(change) => setSelection({ ...selection, ...change })}
          />
          <button type="button" className={buttonClasses("ink", "md", "mt-7 w-full")} onClick={add}>
            Add to enquiry
          </button>
        </dialog>
      )}
      <div role="status" className="text-sm">
        {status === "Added" ? (
          <Link href="/enquiry" className="inline-flex min-h-11 items-center underline">
            Added · View list
          </Link>
        ) : (
          status
        )}
      </div>
    </div>
  );
}

export function Basket({ catalogue = [] }: { catalogue?: Listing[] }) {
  const items = useItems();
  const [error, setError] = useState(false);
  const message = [
    "Hi MelCrochet! Please confirm pricing and availability for:",
    ...items.map((i) =>
      [
        `${i.quantity} × ${i.name}`,
        i.colour && "Colour: " + i.colour,
        i.size && "Size: " + i.size,
        i.note && "Note: " + i.note,
        SITE.url + "/products/" + i.slug,
      ]
        .filter(Boolean)
        .join("\n"),
    ),
  ].join("\n\n");
  function update(index: number, change?: Partial<Item>) {
    setError(!save(items.flatMap((i, j) => (j !== index ? [i] : change ? [{ ...i, ...change }] : []))));
  }
  const listings = new Map(catalogue.map((p) => [p.id, p]));
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const total = items.every((i) => listings.get(i.id)?.price != null)
    ? items.reduce((n, i) => n + (listings.get(i.id)?.price ?? 0) * i.quantity, 0)
    : null;
  if (!items.length)
    return (
      <div className="mt-10 border-y border-ink/20 py-14 text-center">
        <ShoppingBag aria-hidden className="mx-auto mb-5 text-gold-deep" size={36} strokeWidth={1.25} />
        <p className="font-display text-3xl">Your list is empty.</p>
        <p className="my-5 text-ink/75">Save pieces here to ask about them together.</p>
        <Link href="/products" className={buttonClasses()}>
          Browse the shop
        </Link>
      </div>
    );
  return (
    <div className="mt-9 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,32%)] xl:gap-20">
      <div className="min-w-0 border-t border-ink/25">
        {items.map((item, index) => {
          const listing = listings.get(item.id);
          const href = "/products/" + item.slug;
          return (
            <article
              aria-label={item.name}
              key={index}
              className="grid min-w-0 grid-cols-[5rem_1fr] gap-x-4 gap-y-5 border-b border-ink/20 py-7 sm:grid-cols-[9rem_1fr] sm:gap-x-7"
            >
              <Link
                href={href}
                aria-label={"View " + item.name}
                className="relative block aspect-[3/4] self-start overflow-hidden bg-sand sm:row-span-2"
              >
                {listing?.imageUrl ? (
                  <Image
                    src={cld(listing.imageUrl, "portrait")}
                    alt=""
                    fill
                    limit={900}
                    sizes="(max-width:639px) 80px,144px"
                    className="object-cover"
                  />
                ) : (
                  <ShoppingBag className="m-auto mt-6" aria-hidden />
                )}
              </Link>
              <div className="flex min-w-0 items-start justify-between gap-1">
                <div>
                  <h2 className="font-display text-2xl leading-tight sm:text-3xl">
                    <Link href={href}>{item.name}</Link>
                  </h2>
                  {listing?.price != null && (
                    <p className="mt-2 text-sm text-ink/75">{formatPrice("FIXED", listing.price)} each</p>
                  )}
                </div>
                <button
                  aria-label={"Remove " + item.name}
                  className="grid size-11 shrink-0 place-items-center hover:bg-sand"
                  onClick={() => update(index)}
                >
                  <X size={19} aria-hidden />
                </button>
              </div>
              <div className="col-span-2 min-w-0 sm:col-span-1">
                <Variants item={item} options={listing} onChange={(change) => update(index, change)} />
                <label className="mt-5 block text-sm font-semibold">
                  Note <span className="font-normal text-ink/70">(optional)</span>
                  <input
                    className="studio-input"
                    value={item.note}
                    placeholder="Any details for Melissa?"
                    maxLength={250}
                    onChange={(e) => update(index, { note: e.target.value })}
                  />
                </label>
                <div className="mt-6 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-full border border-ink/30">
                    <button
                      className="grid size-11 place-items-center disabled:opacity-40"
                      aria-label={"Decrease quantity of " + item.name}
                      disabled={item.quantity === 1}
                      onClick={() => update(index, { quantity: item.quantity - 1 })}
                    >
                      <Minus size={16} />
                    </button>
                    <span aria-live="polite" className="min-w-6 text-center tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      className="grid size-11 place-items-center disabled:opacity-40"
                      aria-label={"Increase quantity of " + item.name}
                      disabled={item.quantity === 99}
                      onClick={() => update(index, { quantity: item.quantity + 1 })}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  {listing?.price != null && (
                    <strong>{formatPrice("FIXED", listing.price * item.quantity)}</strong>
                  )}
                </div>
              </div>
            </article>
          );
        })}
        <TextLink href="/products" className="mt-5">
          Continue shopping
        </TextLink>
      </div>
      <aside className="bg-sand p-5 sm:p-8 lg:sticky lg:top-28">
        <h2 className="font-display text-3xl">Enquiry summary</h2>
        <div className="my-6 flex justify-between border-y border-ink/20 py-5">
          <span>
            {count} {count === 1 ? "piece" : "pieces"}
          </span>
          <strong>{formatPrice("FIXED", total)}</strong>
        </div>
        <p className="mb-6 text-sm leading-relaxed text-ink/75">
          Review your message in WhatsApp. Melissa will confirm pricing, delivery and timing before you order.
        </p>
        {error && <p role="alert">Unable to save changes in this browser.</p>}
        <WhatsAppButton className="w-full text-center" href={buildWhatsAppLink(message)} />
        <Link
          href="/contact#message"
          className="mt-2 flex min-h-11 items-center justify-center text-sm underline underline-offset-4"
        >
          Use our contact form
        </Link>
      </aside>
    </div>
  );
}
