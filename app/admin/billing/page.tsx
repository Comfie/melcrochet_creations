"use client";

import { useRef, useState, type FormEvent, type RefObject } from "react";
import { FileText } from "lucide-react";
import { useApiList } from "@/hooks/use-api-list";
import { usePagination } from "@/hooks/use-pagination";
import { PREPARED_PHOTOS } from "@/lib/prepared-photos";
import { useAdminUser } from "@/components/admin/AdminUserContext";
import { EmptyState, ListSkeleton, LoadError, PageHeader, SearchField } from "@/components/admin/ui";
import { btnPrimary, btnSecondary, Field, FormError, FormSection, inputClass } from "@/components/admin/form";
import SlideOver, { type SlideOverHistory } from "@/components/admin/SlideOver";
import Pagination from "@/components/admin/Pagination";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import {
  depositCents, emptyPaymentSettings, isBillingPhoto, parseCents, rand, totalCents,
  type BillingDetail, type BillingDraft, type BillingKind, type BillingListItem, type PaymentSettings,
} from "@/lib/billing";

const endpoint = "/api/billing";
type Product = { id: string; name: string; imageUrl: string | null; priceType: string; price: string | null; isActive: boolean };
type Row = { key: number; description: string; quantity: string; price: string; photo: string };

async function request<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 401) window.location.assign("/admin/login");
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.details?.[0]?.message ?? data?.error ?? "Could not complete the request. Please try again.");
  return data as T;
}

function label(doc: BillingListItem) {
  if (doc.status === "DRAFT") return "Draft";
  if (doc.kind === "QUOTE") return doc.status === "ACCEPTED" ? "Accepted" : "Issued";
  if (doc.paidCents === doc.totalCents) return "Paid";
  return doc.paidCents ? "Part paid" : "Unpaid";
}

export default function BillingPage() {
  const { user } = useAdminUser();
  const sheetHistory = useRef<SlideOverHistory>({ markerPushed: false, pendingBack: null });
  const { data, loading, error, refresh } = useApiList<BillingListItem>(endpoint);
  const [filter, setFilter] = useState<"ALL" | BillingKind>("ALL");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [draftNotice, setDraftNotice] = useState("");
  const [document, setDocument] = useState<BillingDetail | null>(null);
  const [kind, setKind] = useState<BillingKind | null>(null);
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const filtered = data.filter((d) => (filter === "ALL" || d.kind === filter) &&
    [d.reference, d.customer, d.subject].some((value) => value?.toLowerCase().includes(query.trim().toLowerCase())));
  const { page, pageItems, totalPages, setPage, resetPage } = usePagination(filtered);

  async function open(id: string) {
    setBusy(true);
    setFailure("");
    setDraftNotice("");
    try {
      const result = await request<BillingDetail>(`${endpoint}/${id}`);
      setDocument(result);
      setKind(result.kind);
    } catch (err) {
      setFailure((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function start(nextKind: BillingKind) {
    setDocument(null);
    setDraftNotice("");
    setKind(nextKind);
  }

  async function openSettings() {
    setBusy(true);
    setFailure("");
    try {
      setSettings(await request<PaymentSettings>(`${endpoint}/settings`));
    } catch (err) {
      setFailure((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function saved(result: BillingDetail, notice = "") {
    setDraftNotice(notice);
    setDocument(result);
    setKind(result.kind);
    setFilter("ALL");
    setQuery("");
    resetPage();
    refresh();
  }

  return (
    <div>
      <PageHeader title="Quotes & Invoices" subtitle="Create quotes, issue invoices and track payments." />
      <div className="mb-5 flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} disabled={busy} onClick={() => start("QUOTE")}>New quote</button>
        <button type="button" className={btnSecondary} disabled={busy} onClick={() => start("INVOICE")}>New invoice</button>
        {user.role === "OWNER" && <button type="button" className={btnSecondary} disabled={busy} onClick={openSettings}>Banking details</button>}
      </div>
      <FormError message={failure} />
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_12rem]">
        <SearchField value={query} onChange={(value) => { setQuery(value); resetPage(); }} placeholder="Search by customer, order or number" />
        <select aria-label="Document type" value={filter} onChange={(e) => { setFilter(e.target.value as typeof filter); resetPage(); }} className={inputClass}>
          <option value="ALL">All documents</option><option value="QUOTE">Quotes</option><option value="INVOICE">Invoices</option>
        </select>
      </div>
      {loading ? <ListSkeleton /> : error ? <LoadError message={error} onRetry={refresh} /> : !pageItems.length ? (
        <EmptyState icon={<FileText aria-hidden="true" />} title={data.length ? "No matching documents" : "No quotes or invoices yet"} message={data.length ? "Try a different search or document type." : "Start with a quote for your next order."} />
      ) : (
        <ul className="divide-y divide-brown/10 rounded-2xl bg-white ring-1 ring-brown/10">
          {pageItems.map((doc) => (
            <li key={doc.id}>
              <button type="button" disabled={busy} onClick={() => open(doc.id)} className="flex min-h-16 w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-sand/30">
                <span className="min-w-0">
                  <span className="block break-words font-semibold">{doc.subject}</span>
                  <span className="block break-words text-sm text-brown/80">{doc.customer} · {doc.reference ?? (doc.kind === "QUOTE" ? "Quote" : "Invoice")}</span>
                </span>
                <span className="shrink-0 text-right"><span className="block font-semibold">{rand(doc.totalCents)}</span><span className="text-sm text-brown/80">{label(doc)}</span></span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {busy && <p role="status" className="mt-3 text-sm">Loading…</p>}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      {kind && (document && document.status !== "DRAFT"
        ? <IssuedDocument key={document.id} doc={document} history={sheetHistory} onClose={() => setKind(null)} onSaved={saved} onOpen={open} />
        : <DraftEditor key={document?.id ?? kind} doc={document} kind={kind} history={sheetHistory} notice={draftNotice} onClose={() => setKind(null)} onSaved={saved} />)}
      {settings && <BankingEditor initial={settings} onClose={() => setSettings(null)} />}
    </div>
  );
}

function DraftEditor({ doc, kind, notice, history, onClose, onSaved }: {
  doc: BillingDetail | null; kind: BillingKind; history: RefObject<SlideOverHistory>; notice: string; onClose: () => void; onSaved: (doc: BillingDetail, notice?: string) => void;
}) {
  const { data: products } = useApiList<Product>("/api/products");
  const nextKey = useRef(doc?.items.length ?? 1);
  const photos = new Map<string, string>();
  for (const product of products) {
    if (product.imageUrl && isBillingPhoto(product.imageUrl)) photos.set(product.imageUrl, product.name);
  }
  for (const photo of PREPARED_PHOTOS) {
    if (isBillingPhoto(photo.url)) photos.set(photo.url, `${photo.group} · ${photo.view}`);
  }
  const [customer, setCustomer] = useState(doc?.customer ?? "");
  const [contact, setContact] = useState(doc?.contact ?? "");
  const [subject, setSubject] = useState(doc?.subject ?? "");
  const [notes, setNotes] = useState(doc?.notes ?? "");
  const [terms, setTerms] = useState(doc?.terms ?? "");
  const [deadline, setDeadline] = useState(doc?.deadline ?? "");
  const [deposit, setDeposit] = useState(String(doc?.depositRate ?? 0));
  const [rows, setRows] = useState<Row[]>(doc?.items.map((item, key) => ({
    key, description: item.description, quantity: String(item.quantity), price: (item.unitCents / 100).toFixed(2), photo: item.photo,
  })) ?? [{ key: 0, description: "", quantity: "1", price: "", photo: "" }]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [dirty, setDirty] = useState(false);
  const quote = kind === "QUOTE";
  const total = totalCents(rows.map((r) => ({ quantity: Number(r.quantity) || 0, unitCents: parseCents(r.price) ?? 0 })));

  function updateRow(key: number, fields: Partial<Row>) {
    setRows((items) => items.map((r) => r.key === key ? { ...r, ...fields } : r));
    setDirty(true);
  }

  function addProduct(id: string, key: number) {
    const p = products.find((p) => p.id === id);
    if (!p) return;
    updateRow(key, {
      description: p.name,
      price: p.priceType === "FIXED" ? p.price ?? "" : "",
      photo: p.imageUrl && isBillingPhoto(p.imageUrl) ? p.imageUrl : "",
    });
  }

  async function save(issue: boolean) {
    setConfirm(false);
    const items = rows.map((row) => ({
      description: row.description, quantity: Number(row.quantity), unitCents: parseCents(row.price) ?? -1, photo: row.photo,
    }));
    if (items.some((item) => item.unitCents < 0)) {
      setError("Enter a price for each item, using at most two decimal places.");
      return;
    }
    const draft: BillingDraft = { customer, contact, subject, notes, terms, deadline, items, depositRate: quote ? Number(deposit) : 0 };
    setBusy(true);
    setError("");
    try {
      const saved = doc
        ? await request<BillingDetail>(`${endpoint}/${doc.id}`, "PATCH", { action: "save", revision: doc.revision, draft })
        : await request<BillingDetail>(endpoint, "POST", { kind, draft });
      setDirty(false);
      if (issue) {
        try {
          onSaved(await request<BillingDetail>(`${endpoint}/${saved.id}`, "PATCH", { action: "issue", revision: saved.revision }));
        } catch (err) {
          const message = "Draft saved. " + (err as Error).message;
          onSaved(saved, message);
          setError(message);
          return;
        }
      } else onSaved(saved);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <SlideOver open sharedHistory={history} onClose={() => { if (!busy) onClose(); }} title={quote ? "Quote draft" : "Invoice draft"} width="md:max-w-2xl" dirty={dirty}
        footer={<div className="space-y-2"><FormError message={error || (dirty ? "" : notice)} /><div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} className={btnSecondary} onClick={() => save(false)}>{busy ? "Saving…" : "Save draft"}</button>
          {doc && !dirty && !busy && <a className={btnSecondary} href={`${endpoint}/${doc.id}/pdf?preview`} target="_blank" rel="noreferrer">Preview PDF</a>}
          <button type="button" disabled={busy} className={btnPrimary} onClick={() => setConfirm(true)}>{quote ? "Issue quote" : "Issue invoice"}</button>
        </div></div>}>
        <fieldset disabled={busy} onChange={() => setDirty(true)} className="space-y-5">
          <FormSection title="Customer and order">
            <Field label="Customer name" htmlFor="billing-customer"><input id="billing-customer" className={inputClass} maxLength={160} value={customer} onChange={(e) => setCustomer(e.target.value)} /></Field>
            <Field label="Contact or billing address (optional)" htmlFor="billing-contact"><textarea id="billing-contact" className={inputClass} maxLength={300} rows={2} value={contact} onChange={(e) => setContact(e.target.value)} /></Field>
            <Field label="Order title" htmlFor="billing-subject"><input id="billing-subject" className={inputClass} maxLength={180} value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
            <Field label={quote ? "Valid until (optional)" : "Payment due (optional)"} htmlFor="billing-deadline"><input id="billing-deadline" type="date" className={inputClass} value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>
          </FormSection>
          <FormSection title="Line items">
            {rows.map((row, index) => (
              <div key={row.key} className="space-y-3 rounded-xl border border-brown/15 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">Item {index + 1}</p>
                  {rows.length > 1 && <button type="button" className="min-h-11 text-sm text-red-700" aria-label={`Remove item ${index + 1}`} onClick={() => { setRows((all) => all.filter((r) => r.key !== row.key)); setDirty(true); }}>Remove</button>}
                </div>
                {!!products.length && <select className={inputClass} aria-label={`Fill item ${index + 1} from catalogue`} value="" onChange={(e) => addProduct(e.target.value, row.key)}>
                  <option value="">Fill from catalogue…</option>{products.filter((p) => p.isActive).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>}
                <Field label="Description" htmlFor={`desc-${row.key}`}><textarea id={`desc-${row.key}`} maxLength={350} className={inputClass} rows={2} value={row.description} onChange={(e) => updateRow(row.key, { description: e.target.value })} /></Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Quantity" htmlFor={`qty-${row.key}`}><input id={`qty-${row.key}`} type="number" min={1} max={999} inputMode="numeric" className={inputClass} value={row.quantity} onChange={(e) => updateRow(row.key, { quantity: e.target.value })} /></Field>
                  <Field label="Unit price (R)" htmlFor={`price-${row.key}`}><input id={`price-${row.key}`} inputMode="decimal" className={inputClass} value={row.price} onChange={(e) => updateRow(row.key, { price: e.target.value })} /></Field>
                </div>
                <label htmlFor={`photo-${row.key}`} className="block text-sm font-medium">Item photo (optional)</label>
                <select id={`photo-${row.key}`} className={inputClass} value={row.photo} onChange={(e) => updateRow(row.key, { photo: e.target.value })}>
                  <option value="">No photo</option>
                  {row.photo && !photos.has(row.photo) && <option value={row.photo}>Saved item photo</option>}
                  {[...photos].map(([url, name]) => <option key={url} value={url}>{name}</option>)}
                </select>
                <p className="text-right text-sm font-semibold">{rand((Number(row.quantity) || 0) * (parseCents(row.price) ?? 0))}</p>
              </div>
            ))}
            {rows.length < 30 && <button type="button" className={btnSecondary} onClick={() => {
              const key = nextKey.current++;
              setRows((items) => [...items, { key, description: "", quantity: "1", price: "", photo: "" }]);
              setDirty(true);
            }}>Add line item</button>}
          </FormSection>
          <FormSection title="Terms and totals">
            {quote && <Field label="Deposit (%)" htmlFor="billing-deposit" hint="Enter 0 if no deposit is required."><input id="billing-deposit" type="number" min={0} max={100} className={inputClass} value={deposit} onChange={(e) => setDeposit(e.target.value)} /></Field>}
            <Field label="Scope and notes (optional)" htmlFor="billing-notes"><textarea id="billing-notes" maxLength={3500} className={inputClass} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
            <Field label="Payment terms (optional)" htmlFor="billing-terms"><textarea id="billing-terms" maxLength={2000} className={inputClass} rows={3} value={terms} onChange={(e) => setTerms(e.target.value)} /></Field>
            <div className="rounded-xl bg-sand/60 p-4">
              <p className="font-semibold">Total {rand(total)}</p>
              {quote && Number(deposit) > 0 && <p className="text-sm">Deposit {rand(depositCents(total, Number(deposit)))} · Balance {rand(total - depositCents(total, Number(deposit)))}</p>}
            </div>
          </FormSection>
        </fieldset>
      </SlideOver>
      <ConfirmDialog open={confirm} title={quote ? "Issue this quote?" : "Issue this invoice?"} message="This assigns a document number and locks the order details." tone="neutral" confirmLabel="Issue document" onConfirm={() => save(true)} onCancel={() => setConfirm(false)} />
    </>
  );
}

function IssuedDocument({ doc, history, onClose, onSaved, onOpen }: {
  doc: BillingDetail; history: RefObject<SlideOverHistory>; onClose: () => void; onSaved: (doc: BillingDetail) => void; onOpen: (id: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState<"accept" | "convert" | null>(null);
  const [deadline, setDeadline] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const balance = doc.totalCents - doc.paidCents;
  const pdf = `${endpoint}/${doc.id}/pdf`;

  async function act(body: { action: string; amountCents?: number; note?: string; deadline?: string }) {
    setBusy(true);
    setError("");
    setConfirm(null);
    try {
      onSaved(await request<BillingDetail>(`${endpoint}/${doc.id}`, "PATCH", { ...body, revision: doc.revision }));
      setAmount("");
      setNote("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function recordPayment(e: FormEvent) {
    e.preventDefault();
    const cents = parseCents(amount);
    if (!cents || cents > balance) {
      setError("Enter an amount greater than zero and no more than the outstanding balance.");
      return;
    }
    void act({ action: "payment", amountCents: cents, note });
  }

  return (
    <>
      <SlideOver open sharedHistory={history} onClose={() => { if (!busy) onClose(); }} title={doc.reference ?? "Document"} width="md:max-w-2xl">
        <div className="space-y-5">
          <div className="rounded-xl bg-sand/60 p-4">
            <p className="text-sm font-medium">{doc.kind === "QUOTE" ? "Quote" : "Invoice"} · {label(doc)}</p>
            <h3 className="mt-1 break-words text-xl font-semibold">{doc.subject}</h3>
            <p className="break-words">{doc.customer}</p>
            <p className="mt-2 font-semibold">Total {rand(doc.totalCents)}</p>
            {doc.kind === "INVOICE" && <p>Balance due {rand(balance)}</p>}
          </div>
          <FormError message={error} />
          <div className="flex flex-wrap gap-2">
            <a href={`${pdf}?preview`} target="_blank" rel="noreferrer" className={btnSecondary}>View PDF</a>
            <a href={pdf} className={btnPrimary}>Download PDF</a>
            {doc.kind === "QUOTE" && doc.status === "ISSUED" && <button type="button" disabled={busy} className={btnSecondary} onClick={() => setConfirm("accept")}>Mark accepted</button>}
            {doc.invoice && <button type="button" disabled={busy} className={btnSecondary} onClick={() => onOpen(doc.invoice!.id)}>Open {doc.invoice.reference}</button>}
            {doc.quote && <button type="button" disabled={busy} className={btnSecondary} onClick={() => onOpen(doc.quote!.id)}>Open quote {doc.quote.reference}</button>}
          </div>
          {doc.kind === "QUOTE" && doc.status === "ACCEPTED" && !doc.invoice && (
            <FormSection title="Create invoice">
              <Field label="Payment due (optional)" htmlFor="converted-deadline"><input id="converted-deadline" type="date" className={inputClass} value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>
              <button type="button" disabled={busy} className={btnPrimary} onClick={() => setConfirm("convert")}>Convert to invoice</button>
            </FormSection>
          )}
          {doc.kind === "INVOICE" && (
            <FormSection title="Payments">
              {doc.payments.length > 0 && <ul className="divide-y divide-brown/15">{doc.payments.map((p) => (
                <li className="py-2 text-sm" key={p.id}><strong>{rand(p.amountCents)}</strong> · {new Intl.DateTimeFormat("en-ZA", { dateStyle: "medium", timeZone: "Africa/Johannesburg" }).format(new Date(p.createdAt))}{p.note && <p className="break-words">{p.note}</p>}</li>
              ))}</ul>}
              {balance > 0 && <form className="space-y-3" onSubmit={recordPayment}>
                <Field label="Amount received (R)" htmlFor="payment-amount"><input id="payment-amount" className={inputClass} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} required /></Field>
                <Field label="Payment note (optional)" htmlFor="payment-note"><input id="payment-note" className={inputClass} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
                <button type="submit" disabled={busy} className={btnSecondary}>{busy ? "Saving…" : "Record payment"}</button>
              </form>}
            </FormSection>
          )}
        </div>
      </SlideOver>
      <ConfirmDialog open={confirm !== null} tone="neutral"
        title={confirm === "accept" ? "Mark this quote accepted?" : "Issue an invoice from this quote?"}
        message={confirm === "accept" ? "Use this once the customer has agreed to the quote." : "The invoice will use the accepted items, prices and terms and have its own invoice number."}
        confirmLabel={confirm === "accept" ? "Mark accepted" : "Issue invoice"}
        onConfirm={() => { if (confirm) void act({ action: confirm, deadline }); }} onCancel={() => setConfirm(null)} />
    </>
  );
}

const bankingFields: { key: keyof PaymentSettings; label: string; max: number }[] = [
  { key: "holder", label: "Account holder", max: 120 },
  { key: "bank", label: "Bank", max: 120 },
  { key: "account", label: "Account number", max: 40 },
  { key: "branch", label: "Branch code", max: 40 },
  { key: "accountType", label: "Account type", max: 80 },
];

function BankingEditor({ initial, onClose }: { initial: PaymentSettings; onClose: () => void }) {
  const [fields, setFields] = useState({ ...emptyPaymentSettings, ...initial });
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setBusy(true);
    setError("");
    try {
      await request(`${endpoint}/settings`, "PUT", fields);
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SlideOver open onClose={() => { if (!busy) onClose(); }} title="Banking details" dirty={dirty}
      footer={<div className="space-y-2"><FormError message={error} /><button type="button" className={btnPrimary} disabled={busy} onClick={save}>{busy ? "Saving…" : "Save banking details"}</button></div>}>
      <p className="mb-4 text-sm text-brown/80">Check these details before issuing your first document. They appear in the EFT section of new PDFs.</p>
      <fieldset disabled={busy} className="space-y-4">
        {bankingFields.map(({ key, label, max }) => <Field key={key} label={label} htmlFor={`banking-${key}`}>
          <input id={`banking-${key}`} className={inputClass} maxLength={max} value={fields[key]} onChange={(e) => {
            setFields({ ...fields, [key]: e.target.value });
            setDirty(true);
          }} />
        </Field>)}
      </fieldset>
    </SlideOver>
  );
}
