"use client";

import { AddItem } from "../Enquiry";
import { useMemo, useState } from "react";
import { buildOrderMessage, buildWhatsAppLink } from "@/lib/whatsapp";
import WhatsAppButton from "@/components/WhatsAppButton";
import { ANALYTICS_EVENTS, analyticsAttributes, type AnalyticsParams } from "@/lib/analytics";

import { COLOUR_SWATCH } from "@/lib/product-variants";
const LIGHT_COLOURS = new Set(["cream", "white"]);

interface Props {
  standard?: {id:string; slug:string};
  productName: string;
  productUrl: string;
  colours: string[];
  sizes: string[];
  className?: string;
  /** Product context for the whatsapp_order_click analytics event. */
  analyticsParams?: AnalyticsParams;
}

const OPTION_BASE =
  "relative flex min-h-11 cursor-pointer items-center gap-2 border px-4 font-sans text-sm transition-colors duration-300 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink";

export function OrderViaWhatsApp({ standard, productName, productUrl, colours, sizes, className, analyticsParams }: Props) {
  const [colour, setColour] = useState<string | null>(null);
  // Pre-select when there's exactly one size — no decision to make, but
  // still included in the WhatsApp message.
  const [size, setSize] = useState<string | null>(sizes.length === 1 ? sizes[0] : null);

  const href = useMemo(
    () => buildWhatsAppLink(buildOrderMessage({ productName, productUrl, colour, size })),
    [productName, productUrl, colour, size]
  );

  return (
    <div className={className}>
      {sizes.length === 1 && (
        <p className="mb-6 font-sans text-sm text-ink/75">{`Size: ${sizes[0]}`}</p>
      )}

      {sizes.length > 1 && (
        <fieldset className="mb-7">
          <legend className="label mb-3 text-ink/75">Size</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((label) => {
              const selected = size === label;
              return (
                <label
                  key={label}
                  className={`${OPTION_BASE} ${
                    selected ? "border-ink bg-ink text-cream" : "border-ink/20 text-ink/80 hover:border-ink"
                  }`}
                >
                  <input
                    type="radio"
                    name="size"
                    value={label}
                    checked={selected}
                    onChange={() => setSize(label)}
                    className="sr-only"
                  />
                  {label}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {colours.length > 0 && (
        <fieldset className="mb-7">
          <legend className="label mb-3 text-ink/75">
            Colour{colour ? `: ${colour}` : ""}
          </legend>
          <div className="flex flex-wrap gap-2">
            {colours.map((name) => {
              const key = name.trim().toLowerCase();
              const swatch = COLOUR_SWATCH[key];
              const selected = colour === name;
              return (
                <label
                  key={name}
                  title={name}
                  className={`${OPTION_BASE} pl-2.5 ${
                    selected ? "border-ink ring-1 ring-ink" : "border-ink/20 hover:border-ink"
                  }`}
                >
                  <input
                    type="radio"
                    name="colour"
                    value={name}
                    checked={selected}
                    onChange={() => setColour(name)}
                    className="sr-only"
                  />
                  {swatch ? (
                    <span
                      aria-hidden="true"
                      className={`h-5 w-5 rounded-full ${LIGHT_COLOURS.has(key) ? "border border-ink/20" : ""}`}
                      style={{ background: swatch }}
                    />
                  ) : null}
                  <span className="first-letter:uppercase">{name}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {standard && <AddItem key={JSON.stringify([colour,size])} {...standard} name={productName} colour={colour??""} size={size??""}/>}
      <WhatsAppButton
        href={href}
        label="Enquire via WhatsApp"
        size="lg"
        className="w-full"
        dataAttributes={analyticsAttributes(ANALYTICS_EVENTS.whatsappOrderClick, {
          ...analyticsParams,
          colour,
          size,
          link_location: "product_page",
        })}
      />

      <a className="inline-flex min-h-11 items-center text-sm underline" href="/contact#message">Use our contact form</a>
      {/* Gentle nudge, not a blocker — customers can still order without selecting. */}
      {colours.length > 0 && !colour && (
        <p className="mt-3 font-sans text-sm text-ink/65">
          Tip: pick a colour above and it&apos;ll be included in your message.
        </p>
      )}
      <p className="mt-4 font-sans text-xs leading-relaxed text-ink/65">
        Opens a WhatsApp chat with your selections filled in. We&apos;ll confirm your exact
        lead time and payment details before we begin — nothing is charged online.
      </p>
    </div>
  );
}
