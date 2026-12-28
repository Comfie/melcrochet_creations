"use client";
import { useState, type FormEvent } from "react";
import { Check, MessageCircle } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { formatPrice } from "@/lib/format-price";
import { buttonClasses } from "./ui/Button";

const fields = [
  ["name", "Name", "Your name"],
  ["contact", "Email or phone", "How can we reach you?"],
  ["day", "Preferred day", "e.g. Saturday"],
  ["time", "Preferred time", "e.g. 10 am or afternoons"],
] as const;
const choices = [
  ["level", "Skill level", ["Beginner", "Intermediate", "Advanced"]],
  ["kit", "Starter kit", ["Yes", "No"]],
] as const;
type Lesson = {
  name: string;
  format: string;
  price: number;
  kit: number;
  unit: string;
  kitOfferUnit?: string;
  homeVisits?: boolean;
};

export default function LessonBooking({ lessons = [] }: { lessons?: Lesson[] }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lesson, setLesson] = useState("");
  const [kit, setKit] = useState("");
  const selected = lessons.find((l) => l.name === lesson);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const invalid: Record<string, string> = {};
    const lines = [...fields, ...choices].map(([key, label]) => {
      const value = String(data.get(key) ?? "").trim();
      if (!value) invalid[key] = "Please provide your " + label.toLowerCase() + ".";
      else if (
        key === "contact" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) &&
        !/^\+?\d{7,15}$/.test(value.replace(/[() -]/g, ""))
      )
        invalid[key] = "Enter an email address or phone number.";
      return label + ": " + value;
    });
    setErrors(invalid);
    const first = Object.keys(invalid)[0];
    if (first) {
      form.querySelector<HTMLElement>('[name="' + first + '"]')?.focus();
      return;
    }
    const message = [
      "Hi Melissa! Could you confirm lesson availability?",
      "Lesson: " + (lesson || "Help me choose"),
      ...lines,
    ].join("\n");
    window.open(buildWhatsAppLink(message), "_blank", "noopener,noreferrer");
  }
  function feedback(key: string) {
    return (
      errors[key] && (
        <span className="mt-2 block text-sm font-normal text-brown" role="alert" id={"error-" + key}>
          {errors[key]}
        </span>
      )
    );
  }
  return (
    <section
      id="request-lesson"
      aria-labelledby="request-title"
      className="mt-16 grid scroll-mt-24 bg-cream lg:grid-cols-[35%_1fr]"
    >
      <div className="flex flex-col justify-between gap-8 bg-brown p-6 text-cream sm:p-10 lg:p-12">
        <div>
          <p className="label text-gold">Northwold · Johannesburg</p>
          <h3 id="request-title" className="mt-6 font-display text-5xl leading-none sm:text-6xl">
            Request a lesson
          </h3>
          <p className="mt-6 max-w-sm leading-relaxed text-cream/85">
            Tell Melissa what you’d like to learn and when you’re free. She’ll confirm available times on
            WhatsApp.
          </p>
        </div>
        <div aria-live="polite" className="border-t border-cream/30 pt-5">
          <p className="font-display text-2xl">{selected?.name ?? (lesson || "Not sure where to start?")}</p>
          {selected ? (
            <>
              <p className="mt-2 text-sm text-cream/85">
                {selected.format} ·{" "}
                {kit === "Yes" ? "With starter kit" : kit === "No" ? "Without kit" : "Kit optional"}
              </p>
              <p className="mt-3 text-sm">
                {!kit && "From "}
                <strong className="mr-1 text-xl">
                  {formatPrice("FIXED", kit === "Yes" ? selected.kit : selected.price)}
                </strong>{" "}
                {(kit === "Yes" && selected.kitOfferUnit) || selected.unit}
              </p>
              {selected.homeVisits && (
                <a href="#home-visit-fees" className="inline-flex min-h-11 items-center text-sm underline">
                  Home visit fees apply
                </a>
              )}
            </>
          ) : (
            <p className="mt-2 text-sm text-cream/85">
              {lesson
                ? "Ask Melissa about group rates."
                : "Leave the lesson choice open and ask Melissa for a recommendation."}
            </p>
          )}
        </div>
      </div>
      <form
        className="grid min-w-0 gap-7 p-5 sm:p-10 lg:p-12"
        noValidate
        onSubmit={submit}
        onChange={(event) => {
          const key = event.target.getAttribute("name") ?? "";
          if (errors[key]) setErrors({ ...errors, [key]: "" });
        }}
      >
        <label className="min-w-0 text-sm font-semibold">
          Lesson
          <select
            className="studio-input"
            name="lesson"
            value={lesson}
            onChange={(e) => setLesson(e.target.value)}
          >
            <option value="">Help me choose</option>
            {lessons.map((l) => (
              <option key={l.name} value={l.name}>
                {l.name} · {l.format}
              </option>
            ))}
            <option>Group class</option>
          </select>
        </label>
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {fields.map(([key, label, placeholder]) => (
            <label key={key} className="min-w-0 text-sm font-semibold">
              {label}
              <input
                className="studio-input"
                required
                name={key}
                aria-invalid={!!errors[key]}
                aria-describedby={errors[key] ? "error-" + key : undefined}
                placeholder={placeholder}
                maxLength={100}
                autoComplete={key === "name" ? "name" : "off"}
              />
              {feedback(key)}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-10 gap-y-6">
          {choices.map(([key, label, options]) => (
            <fieldset
              key={key}
              className="min-w-0"
              aria-describedby={errors[key] ? "error-" + key : undefined}
            >
              <legend className="mb-3 text-sm font-semibold">{label}</legend>
              <div className="flex flex-wrap gap-2">
                {options.map((value) => (
                  <label key={value} className="cursor-pointer">
                    <input
                      type="radio"
                      required
                      name={key}
                      className="peer sr-only"
                      aria-describedby={errors[key] ? "error-" + key : undefined}
                      value={value}
                      onChange={() => {
                        if (key === "kit") setKit(value);
                      }}
                    />
                    <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/30 px-4 text-sm hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-cream peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-checked:[&>svg]:block">
                      <Check className="hidden" size={14} aria-hidden />
                      {value}
                    </span>
                  </label>
                ))}
              </div>
              {feedback(key)}
            </fieldset>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-ink/15 pt-6">
          <button className={buttonClasses("ink", "md", "max-w-full cursor-pointer")}>
            <MessageCircle size={17} aria-hidden />
            Enquire via WhatsApp
          </button>
          <a
            className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
            href="/contact#message"
          >
            Use our contact form
          </a>
        </div>
      </form>
    </section>
  );
}
