"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function OAuthButton({ provider }: { provider: "blogger" | "pinterest" }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function start() {
    setLoading(true);
    setMessage("");
    const res = await fetch(`/api/integrations/${provider}/oauth/start`);
    const json = await res.json();
    setLoading(false);
    if (!json.ok) {
      setMessage(json.error?.message ?? "OAuth failed.");
      return;
    }
    window.location.href = json.data.redirectUrl;
  }

  return (
    <div className="space-y-2">
      <Button onClick={start} disabled={loading}>
        {loading ? "Connecting..." : `Connect ${provider === "blogger" ? "Blogger" : "Pinterest"}`}
      </Button>
      {message ? <p className="text-sm text-red-600">{message}</p> : null}
    </div>
  );
}

