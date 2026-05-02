"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PurchaseUnlock() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleUnlock(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/paywall", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
      });

      const payload = (await response.json()) as { success?: boolean; error?: string };

      if (!response.ok || !payload.success) {
        throw new Error(payload.error ?? "Could not verify purchase for this email.");
      }

      setMessage("Access unlocked. Redirecting to your dashboard...");
      router.push("/dashboard");
      router.refresh();
    } catch (unlockError) {
      setError(unlockError instanceof Error ? unlockError.message : "Unlock failed");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form className="mt-6 space-y-3" onSubmit={handleUnlock}>
      <label htmlFor="unlock-email" className="text-sm font-medium text-slate-200">
        Already purchased? Unlock with billing email
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id="unlock-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="cto@company.eu"
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Verifying..." : "Unlock Access"}
        </Button>
      </div>
      {message ? <p className="text-sm text-emerald-300">{message}</p> : null}
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
    </form>
  );
}
