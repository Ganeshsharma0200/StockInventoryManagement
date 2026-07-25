"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function SubmitForm({
  endpoint,
  method = "POST",
  payload,
  label,
  onDone
}: {
  endpoint: string;
  method?: "POST" | "PATCH" | "DELETE";
  payload: Record<string, unknown>;
  label: string;
  onDone?: (data: unknown) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function submit() {
    setLoading(true);
    setMessage("");
    const res = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    setLoading(false);
    setMessage(json.ok ? "Done." : json.error?.message ?? "Failed.");
    onDone?.(json);
  }

  return (
    <div className="space-y-2">
      <Button type="button" onClick={submit} disabled={loading}>
        {loading ? "Working..." : label}
      </Button>
      {message ? <p className="text-sm text-slate-500">{message}</p> : null}
    </div>
  );
}

