"use client";

/**
 * Launch-lead capture form (Phase 2D) — renders on the preview page.
 *
 * Implements its own submission states on top of the four mandatory view
 * states (docs/AGENTS.md §6): idle -> submitting -> success | error, with an
 * offline banner that disables submit until connectivity returns.
 */

import { useState, type FormEvent, type ReactNode } from "react";
import type { LeadReceipt } from "@mintlaunch/shared";
import { apiRequest } from "@/lib/api";
import { useOnline } from "@/lib/useOnline";

type SubmitPhase = "idle" | "submitting" | "success" | "error";

export interface LeadFormProps {
  /** Slug of the site the lead is captured against. */
  siteSlug: string;
}

export function LeadForm({ siteSlug }: LeadFormProps): ReactNode {
  const [phase, setPhase] = useState<SubmitPhase>("idle");
  const [error, setError] = useState<string>("");
  const [receipt, setReceipt] = useState<LeadReceipt | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const online = useOnline();

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!online || phase === "submitting") {
      return;
    }

    setPhase("submitting");
    setError("");

    try {
      const result = await apiRequest<LeadReceipt>("/leads", {
        method: "POST",
        body: {
          siteSlug,
          name: name.trim(),
          email: email.trim(),
          ...(phone.trim().length > 0 ? { phone: phone.trim() } : {}),
          ...(message.trim().length > 0 ? { message: message.trim() } : {}),
          source: "preview",
        },
      });
      setReceipt(result);
      setPhase("success");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
      setPhase("error");
    }
  }

  function reset(): void {
    setPhase("idle");
    setReceipt(null);
    setError("");
    setName("");
    setEmail("");
    setPhone("");
    setMessage("");
  }

  const inputClass =
    "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-200";

  return (
    <section id="lead" className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold tracking-tight text-neutral-900">Get in touch</h2>
      <p className="mt-1 text-sm text-neutral-600">
        Leave your details and the site owner will get back to you.
      </p>

      {/* Offline — block submit and offer Retry (docs/AGENTS.md §6.4). */}
      {!online && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"
        >
          You appear to be offline — reconnect to send your enquiry.
        </div>
      )}

      {phase === "success" && receipt !== null ? (
        <div
          role="status"
          className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-4 text-sm text-emerald-900"
        >
          <p className="font-medium">Thanks — your enquiry has been sent.</p>
          <p className="mt-1">
            Reference <span className="font-mono text-xs">{receipt.id}</span> · status{" "}
            {receipt.status}
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-3 rounded-lg border border-emerald-400 px-3 py-1.5 text-xs font-medium hover:bg-emerald-100"
          >
            Send another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {phase === "error" && (
            <div
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-900"
            >
              {error}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="font-medium text-neutral-700">Name</span>
              <input
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={`mt-1 ${inputClass}`}
                placeholder="Your name"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-neutral-700">Email</span>
              <input
                type="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={`mt-1 ${inputClass}`}
                placeholder="you@example.com"
              />
            </label>
          </div>

          <label className="block text-sm">
            <span className="font-medium text-neutral-700">Phone (optional)</span>
            <input
              type="tel"
              maxLength={30}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className={`mt-1 ${inputClass}`}
              placeholder="+91 ..."
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-neutral-700">Message (optional)</span>
            <textarea
              rows={3}
              maxLength={2000}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className={`mt-1 ${inputClass}`}
              placeholder="What do you need?"
            />
          </label>

          <button
            type="submit"
            disabled={!online || phase === "submitting"}
            className="rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {phase === "submitting" ? "Sending…" : phase === "error" ? "Try again" : "Send enquiry"}
          </button>
        </form>
      )}
    </section>
  );
}
