"use client";

import { createClient } from "@supabase/supabase-js";
import { useState, type FormEvent } from "react";
import { useLanguage } from "@/context/LanguageContext";

export function ContactSection() {
  const { language, t } = useLanguage();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) {
      setNotice({ type: "error", text: t.contact.configurationError });
      return;
    }

    setIsSending(true);
    try {
      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      const { error } = await supabase.functions.invoke("send-contact-message", {
        body: { ...form, language },
      });

      if (error) {
        throw new Error(t.contact.sendError);
      }

      setForm({ name: "", email: "", message: "" });
      setNotice({ type: "success", text: t.contact.sendSuccess });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : t.contact.sendError,
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-24 bg-light px-4 pb-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <form onSubmit={handleSubmit} className="mx-auto max-w-2xl">
          <h3 className="mb-6 text-center font-display text-2xl font-bold text-title">
            {t.contact.formHeading}
          </h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block font-button text-[10px] tracking-[0.12em] uppercase text-title/75">
              {t.contact.name} *
              <input
                required
                name="name"
                type="text"
                maxLength={100}
                autoComplete="name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="mt-2 block min-h-12 w-full border border-title/20 bg-white px-3 font-body text-base normal-case tracking-normal text-paragraph outline-none focus:border-title"
              />
            </label>
            <label className="block font-button text-[10px] tracking-[0.12em] uppercase text-title/75">
              {t.contact.emailAddress} *
              <input
                required
                name="email"
                type="email"
                maxLength={254}
                autoComplete="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                className="mt-2 block min-h-12 w-full border border-title/20 bg-white px-3 font-body text-base normal-case tracking-normal text-paragraph outline-none focus:border-title"
              />
            </label>
            <label className="block font-button text-[10px] tracking-[0.12em] uppercase text-title/75 sm:col-span-2">
              {t.contact.message} *
              <textarea
                required
                name="message"
                rows={5}
                maxLength={2000}
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
                className="mt-2 block w-full resize-y border border-title/20 bg-white px-3 py-3 font-body text-base normal-case tracking-normal text-paragraph outline-none focus:border-title"
              />
            </label>
          </div>

          {notice && (
            <p
              role="status"
              className={`mt-4 font-body text-sm ${notice.type === "success" ? "text-green-900" : "text-red-800"}`}
            >
              {notice.text}
            </p>
          )}

          <button
            type="submit"
            disabled={isSending}
            className="mt-5 min-h-12 w-full bg-title px-5 py-3 font-button text-xs tracking-[0.14em] uppercase text-white transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
          >
            {isSending ? t.contact.sending : t.contact.sendMessage}
          </button>
        </form>
      </div>
    </section>
  );
}