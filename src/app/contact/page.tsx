"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Loader2,
  CheckCircle2,
  ShoppingBag,
  TrendingUp,
  Clock,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

const TOPICS = [
  "Buyer Order & Download Help",
  "Seller Onboarding & Approval",
  "Boost Sales & Featured Assets",
  "Licensing & Custom Request",
] as const;

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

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
      setSent(true);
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Support & Growth Info */}
        <div className="lg:col-span-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Marketplace Support
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Talk to PixelMart
            </h1>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Need help with a download, ready to launch your store, or looking
              to grow sales on the marketplace? Reach out directly.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <a
              href="mailto:joysoren4@gmail.com"
              className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[var(--text-primary)] hover:border-indigo-500/40 transition"
            >
              <Mail className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>joysoren4@gmail.com</span>
            </a>
            <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[var(--text-muted)]">
              <Phone className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
              <span>+880 1850794723</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[var(--text-muted)]">
              <MapPin className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>Rajshahi, Bangladesh</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--bg-tint)] border border-[var(--border-subtle)] p-4 space-y-2 text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
              <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Response Window
            </div>
            <p className="leading-relaxed">
              Order and seller approval inquiries are typically answered within
              one business day. Include your order ID or store name for faster
              resolution.
            </p>
          </div>
        </div>

        {/* Right Contact Form */}
        <div className="lg:col-span-7 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold">Send a Message</h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Select what you need help with so it reaches the right queue.
            </p>
          </div>

          {sent ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 space-y-4">
              <div className="flex items-start gap-3 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="font-semibold text-base">Message Received</h3>
                  <p className="text-sm opacity-90">
                    Thanks for contacting PixelMart. Our support team will
                    follow up via email shortly.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer transition"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="text-xs font-medium text-[var(--text-muted)]"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="text-xs font-medium text-[var(--text-muted)]"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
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
                <label
                  htmlFor="contact-topic"
                  className="text-xs font-medium text-[var(--text-muted)]"
                >
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) =>
                    setTopic(e.target.value as (typeof TOPICS)[number])
                  }
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-indigo-500"
                >
                  {TOPICS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="text-xs font-medium text-[var(--text-muted)]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your order details, store goals, or question..."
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
          )}
        </div>
      </div>

      {/* Buyer & Seller Quick Paths */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-semibold">
              <ShoppingBag className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Buyer Assistance</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Check your receipts, re-download purchased files, or browse new
              releases.
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
          >
            Explore <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-semibold">
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Grow as a Seller</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Apply for a creator store with 90% net earnings and transparent
              analytics.
            </p>
          </div>
          <Link
            href="/become-a-seller"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
          >
            Apply Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
