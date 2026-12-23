"use client";

import { useState, type FormEvent } from "react";
import { Mail, Phone, MapPin, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim() || sending) return;
    setSending(true);
    toast.loading("Sending message...", { id: "contact-form" });

    try {
      await new Promise((r) => setTimeout(r, 450));
      toast.success("Message received. We will reply shortly.", {
        id: "contact-form",
      });
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      toast.error("Could not send message.", { id: "contact-form" });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Support
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold">Contact PixelMart</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Questions about licensing, seller onboarding, or checkout support?
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <a
            href="mailto:joysoren4@gmail.com"
            className="flex items-center gap-3 text-[var(--text-muted)] hover:text-indigo-600 transition"
          >
            <Mail className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            joysoren4@gmail.com
          </a>
          <p className="flex items-center gap-3 text-[var(--text-muted)]">
            <Phone className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            +880 1850794723
          </p>
          <p className="flex items-center gap-3 text-[var(--text-muted)]">
            <MapPin className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            Rajshahi, Bangladesh
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--text-muted)]">
              Your Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Joy Soren"
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--text-muted)]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Message
          </label>
          <textarea
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us how we can help..."
            className="w-full p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={sending}
          aria-busy={sending}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white disabled:opacity-60 cursor-pointer transition"
        >
          {sending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          {sending ? "Sending..." : "Send Message"}
        </button>
      </form>
    </div>
  );
}
