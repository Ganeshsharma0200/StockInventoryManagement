"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AutomationForm() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(formData: FormData) {
    setLoading(true);
    setMessage("");
    const payload = {
      projectId: String(formData.get("projectId")),
      geminiAccountId: String(formData.get("geminiAccountId")),
      bloggerAccountId: String(formData.get("bloggerAccountId")),
      pinterestAccountId: String(formData.get("pinterestAccountId")),
      bloggerBlogId: String(formData.get("bloggerBlogId")),
      pinterestBoardId: String(formData.get("pinterestBoardId")),
      keywordList: String(formData.get("keywordList") ?? "").split(",").map((item) => item.trim()).filter(Boolean),
      topicSeed: String(formData.get("topicSeed") ?? ""),
      minSeoScore: Number(formData.get("minSeoScore") ?? 70),
      autoPublish: formData.get("autoPublish") === "on",
      draftMode: formData.get("draftMode") === "on"
    };
    const res = await fetch("/api/automation-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    setLoading(false);
    setMessage(json.ok ? "Automation order created." : json.error?.message ?? "Failed.");
  }

  return (
    <form action={submit} className="grid gap-4 sm:grid-cols-2">
      {[
        ["projectId", "Project ID"],
        ["geminiAccountId", "Gemini account ID"],
        ["bloggerAccountId", "Blogger account ID"],
        ["pinterestAccountId", "Pinterest account ID"],
        ["bloggerBlogId", "Blogger blog ID"],
        ["pinterestBoardId", "Pinterest board ID"],
        ["topicSeed", "Optional topic seed"],
        ["keywordList", "Keywords, comma-separated"],
        ["minSeoScore", "Minimum SEO score"]
      ].map(([name, label]) => (
        <div className="space-y-2" key={name}>
          <Label>{label}</Label>
          <Input name={name} defaultValue={name === "minSeoScore" ? "70" : ""} required={!["topicSeed", "keywordList"].includes(name)} />
        </div>
      ))}
      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" name="autoPublish" /> Auto-publish when ready
      </label>
      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" name="draftMode" defaultChecked /> Blogger draft mode
      </label>
      <div className="sm:col-span-2">
        <Button disabled={loading}>{loading ? "Creating..." : "Create automation order"}</Button>
        {message ? <p className="mt-2 text-sm text-slate-500">{message}</p> : null}
      </div>
    </form>
  );
}

