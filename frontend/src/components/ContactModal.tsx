"use client";

import React, { useEffect, useState } from "react";
import { X, CheckCircle2, AlertCircle, Send, Loader2 } from "lucide-react";

interface ContactModalProps {
  open: boolean;
  defaultResidence?: string;
  onClose: () => void;
}

function getApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (configured) return configured;
  if (
    typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    return "";
  }
  return "http://localhost:3001";
}

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toISOString().split("T")[0];
}

export function ContactModal({
  open,
  defaultResidence,
  onClose,
}: ContactModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState(getDefaultDate);
  const [residence, setResidence] = useState(defaultResidence || "");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    referenceId: string;
    visitorConfirmationSent: boolean;
  } | null>(null);

  useEffect(() => {
    if (defaultResidence) {
      setResidence(defaultResidence);
    }
  }, [defaultResidence]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const response = await fetch(`${getApiBase()}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          preferredDate,
          residence: residence || undefined,
          message,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        referenceId?: string;
        visitorConfirmationSent?: boolean;
      };

      if (!response.ok || !data.ok) {
        setErrorMsg(
          data.error || "Unable to submit your viewing request. Please check your details."
        );
        return;
      }

      setSuccessData({
        referenceId: data.referenceId || "AUR-CONFIRMED",
        visitorConfirmationSent: Boolean(data.visitorConfirmationSent),
      });
    } catch {
      setErrorMsg(
        "Could not connect to the booking server. Ensure the Elysia backend is running and reachable."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setSuccessData(null);
    setErrorMsg(null);
    onClose();
  };

  return (
    <div className="aurelia-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-md">
      <div className="aurelia-modal-in aurelia-scroll relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-[#12100d] p-6 sm:p-9 text-[#f4efe6] shadow-2xl">
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close contact form"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#1b1813] text-[#d8cfc0] transition hover:border-[#c8a46b] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[10px] uppercase tracking-[0.26em] text-[#c8a46b]">
          Private Sales Gallery · 740 Promenade Way
        </p>
        <h2 className="font-display mt-2 text-3xl text-[#f8f4ec]">
          Book a Private Viewing
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-[#b4a997]">
          Arrange a bespoke architectural presentation and scale-model tour with our senior advisory team.
        </p>

        {successData ? (
          <div className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-300" />
            <h3 className="font-display mt-3 text-2xl text-[#f8f4ec]">
              Viewing Request Received
            </h3>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#d7e5dc]">
              Thank you, <span className="font-semibold">{name}</span>. Your inquiry has been dispatched to The Aurelia Private Gallery.
              {successData.visitorConfirmationSent &&
                " A confirmation email has also been sent to your inbox."}
            </p>
            <div className="mt-4 inline-block rounded-xl border border-emerald-300/25 bg-[#0e1511] px-4 py-2 text-xs tracking-[0.14em] text-emerald-200 uppercase">
              Reference: {successData.referenceId}
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="rounded-xl bg-[#c8a46b] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#12100d] transition hover:bg-[#dcba80]"
              >
                Return to Residence Explorer
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {errorMsg && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="viewing-name"
                  className="block text-[10px] uppercase tracking-[0.18em] text-[#b4a997]"
                >
                  Full Name *
                </label>
                <input
                  id="viewing-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Vance"
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#f8f4ec] placeholder:text-[#6f675b] focus:border-[#c8a46b] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="viewing-email"
                  className="block text-[10px] uppercase tracking-[0.18em] text-[#b4a997]"
                >
                  Email Address *
                </label>
                <input
                  id="viewing-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@domain.com"
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#f8f4ec] placeholder:text-[#6f675b] focus:border-[#c8a46b] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="viewing-phone"
                  className="block text-[10px] uppercase tracking-[0.18em] text-[#b4a997]"
                >
                  Phone Number *
                </label>
                <input
                  id="viewing-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (415) 555-0194"
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#f8f4ec] placeholder:text-[#6f675b] focus:border-[#c8a46b] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="viewing-date"
                  className="block text-[10px] uppercase tracking-[0.18em] text-[#b4a997]"
                >
                  Preferred Viewing Date *
                </label>
                <input
                  id="viewing-date"
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#f8f4ec] focus:border-[#c8a46b] focus:outline-none [color-scheme:dark]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="viewing-residence"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#b4a997]"
              >
                Residence of Interest
              </label>
              <input
                id="viewing-residence"
                type="text"
                value={residence}
                onChange={(e) => setResidence(e.target.value)}
                placeholder="e.g. Solis Tower · Level 10 · Unit 10A (3 Bed Corner)"
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#f8f4ec] placeholder:text-[#6f675b] focus:border-[#c8a46b] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="viewing-message"
                className="block text-[10px] uppercase tracking-[0.18em] text-[#b4a997]"
              >
                Message & Preferences *
              </label>
              <textarea
                id="viewing-message"
                required
                rows={3}
                minLength={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your preferred time of day, bedroom requirements, or questions for our advisory team."
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#f8f4ec] placeholder:text-[#6f675b] focus:border-[#c8a46b] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#c8a46b] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#12100d] transition hover:bg-[#dcba80] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending Request...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Confirm Viewing Request</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
