"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

interface SearchBarProps {
  initialValue?: string;
  placeholder?: string;
  className?: string;
}

export default function SearchBar({
  initialValue = "",
  placeholder = "Search UI kits, templates, packaging, icons...",
  className = "",
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialValue);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/explore");
      return;
    }
    router.push(`/explore?search=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative flex items-center w-full max-w-2xl ${className}`}
    >
      <Search className="w-5 h-5 text-[var(--text-muted)] absolute left-4 pointer-events-none" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="w-full h-12 sm:h-13 pl-12 pr-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-xs focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
      />
      <button
        type="submit"
        className="absolute right-1.5 h-9 sm:h-10 px-4 sm:px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white cursor-pointer transition"
      >
        Search
      </button>
    </form>
  );
}
