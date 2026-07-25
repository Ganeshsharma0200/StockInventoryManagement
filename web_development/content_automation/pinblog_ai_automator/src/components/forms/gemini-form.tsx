"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function GeminiForm() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(formData: FormData) {
    setLoading(true);
    setMessage("");
    const res = await fetch("/api/integrations/gemini/validate-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        apiKey: String(formData.get("apiKey")),
        model: String(formData.get("model") || "gemini-2.5-flash")
      })
    });
    const json = await res.json();
    setLoading(false);
    setMessage(json.ok ? "Gemini key saved." : json.error?.message ?? "Failed.");
  }

  return (
    <form action={submit} className="space-y-4">
      <div className="space-y-2">
        <Label>Gemini API key</Label>
        <Input name="apiKey" type="password" required placeholder="AIza..." />
      </div>
      <div className="space-y-2">
        <Label>Model</Label>
        <Input name="model" defaultValue="gemini-2.5-flash" />
      </div>
      <Button disabled={loading}>{loading ? "Saving..." : "Save and validate key"}</Button>
      {message ? <p className="text-sm text-slate-500">{message}</p> : null}
    </form>
  );
}

