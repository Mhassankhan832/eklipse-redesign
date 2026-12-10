"use client";

import { useState, type FormEvent } from "react";
import { useT } from "@/lib/lang";

/** Contact form — POSTs to /api/contact; success only after a real write. */
export function ContactForm() {
  const t = useT();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !message.trim()) {
      setState("error");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) setState("done");
      else setState("error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="border border-teal-8/50 bg-accent-soft px-6 py-4 text-base text-accent">
        {t("contactSent")}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 space-y-5">
      <p className="text-sm text-muted">{t("contactNote")}</p>
      <div>
        <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-ink">
          {t("name")}
        </label>
        <input
          id="contact-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-hairline bg-paper px-4 py-3 text-base text-ink outline-none placeholder:text-muted focus:border-teal-8"
        />
      </div>
      <div>
        <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-ink">
          {t("email")}
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-hairline bg-paper px-4 py-3 text-base text-ink outline-none placeholder:text-muted focus:border-teal-8"
        />
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-ink">
          {t("message")}
        </label>
        <textarea
          id="contact-message"
          required
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full border border-hairline bg-paper px-4 py-3 text-base text-ink outline-none placeholder:text-muted focus:border-teal-8"
        />
      </div>
      <button
        type="submit"
        disabled={state === "sending"}
        className="bg-accent px-8 py-3 text-base font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
      >
        {t("send")}
      </button>
      {state === "error" && (
        <p role="alert" className="text-sm text-[#a02c2c]">
          {t("newsletterError")}
        </p>
      )}
    </form>
  );
}
