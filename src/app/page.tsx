"use client";

import { useSession } from "@/lib/auth-client";

export default function Home() {
  const { data: session, isPending, error } = useSession();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 gap-4">
      <h1 className="text-3xl font-bold">PixelMart Client</h1>

      {isPending && <p className="text-gray-500">Checking server session...</p>}

      {error && (
        <div className="p-4 rounded border border-red-400 bg-red-50 text-red-700">
          Error: {error.message}
        </div>
      )}

      {!isPending && !error && (
        <div className="p-4 rounded border border-green-400 bg-green-50 text-green-800">
          {session
            ? `Logged in as: ${session.user.email}`
            : "Connected to server! (No user logged in yet)"}
        </div>
      )}
    </main>
  );
}
