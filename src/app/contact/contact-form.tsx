"use client";

import { useState, type FormEvent } from "react";
import { useT } from "@/lib/lang";
import { CONTACT_EMAIL } from "@/data/site";

// Contact form — POSTs to /api/contact, which stores the message in
// data/messages.json. The page states plainly that no email is sent.
export default function ContactForm() {
  const t = useT();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done" | "busy">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      name.trim().length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ||
      message.trim().length < 10
    ) {
      setState("error");
      return;
    }
    setState("busy");
    try {
      const res = await fetch("/api/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <p role="status" className="border-2 border-accent p-6 text-base leading-relaxed">
        {t("contactSent")}
      </p>
    );
  }

  const inputCls =
    "min-h-12 w-full border border-ink/30 bg-paper px-4 text-sm outline-none focus:border-accent";
  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div>
        <label htmlFor="contact-name" className="mb-1 block text-xs font-semibold tracking-[0.2em] uppercase">
          {t("name")}
        </label>
        <input id="contact-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoComplete="name" />
      </div>
      <div>
        <label htmlFor="contact-email" className="mb-1 block text-xs font-semibold tracking-[0.2em] uppercase">
          {t("email")}
        </label>
        <input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} autoComplete="email" />
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-1 block text-xs font-semibold tracking-[0.2em] uppercase">
          {t("message")}
        </label>
        <textarea
          id="contact-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={6}
          className="w-full border border-ink/30 bg-paper px-4 py-3 text-sm outline-none focus:border-accent"
        />
      </div>
      {state === "error" && (
        <p role="alert" className="text-sm font-semibold text-accent">
          {t("newsletterError")} — {t("name")}, {t("email")} et {t("message")} (10 caractères minimum) sont requis.
        </p>
      )}
      <button
        type="submit"
        disabled={state === "busy"}
        className="min-h-12 bg-accent px-8 text-xs font-semibold tracking-[0.25em] text-white uppercase transition-colors hover:bg-accent-strong disabled:opacity-60"
      >
        {t("send")}
      </button>
    </form>
  );
}
