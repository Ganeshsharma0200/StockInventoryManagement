"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { slugify, toArray } from "@/lib/utils";

export function ProjectForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(formData: FormData) {
    setLoading(true);
    setMessage("");
    const payload = {
      name,
      slug: String(formData.get("slug") || slugify(name)),
      niche: String(formData.get("niche")),
      targetAudience: String(formData.get("targetAudience")),
      language: String(formData.get("language") || "English"),
      tone: String(formData.get("tone") || "Helpful"),
      defaultKeywords: toArray(String(formData.get("defaultKeywords") ?? "")),
      excludedTopics: toArray(String(formData.get("excludedTopics") ?? ""))
    };
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    setLoading(false);
    if (!json.ok) {
      setMessage(json.error?.message ?? "Project creation failed.");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <form action={submit} className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        <div className="space-y-2">
          <Label>Project name</Label>
          <Input name="name" value={name} onChange={(event) => setName(event.target.value)} required placeholder="Home Decor Blog" />
        </div>
        <div className="space-y-2">
          <Label>Slug</Label>
          <Input name="slug" placeholder={slugify(name) || "home-decor-blog"} />
        </div>
        <div className="space-y-2">
          <Label>Niche</Label>
          <Input name="niche" required placeholder="Home decor" />
        </div>
        <div className="space-y-2">
          <Label>Target audience</Label>
          <Textarea name="targetAudience" required placeholder="Beginners decorating small apartments on a budget" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Language</Label>
            <Input name="language" defaultValue="English" />
          </div>
          <div className="space-y-2">
            <Label>Tone</Label>
            <Input name="tone" defaultValue="Helpful" />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Default keywords</Label>
          <Input name="defaultKeywords" placeholder="small apartment decor, budget decor" />
        </div>
        <div className="space-y-2">
          <Label>Excluded topics</Label>
          <Input name="excludedTopics" placeholder="luxury renovation, unrelated products" />
        </div>
      </div>
      <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-950">Automation defaults</h2>
        <p className="mt-2 text-sm text-slate-500">Runs daily at 9:00 AM IST after Gemini, Blogger, and Pinterest are connected.</p>
        <div className="mt-5 space-y-2 text-sm text-slate-600">
          <p>Schedule: 09:00 Asia/Kolkata</p>
          <p>Destination: Blogger post URL to Pinterest Pin</p>
          <p>Mode: setup required before activation</p>
        </div>
        {message ? <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">{message}</p> : null}
        <Button className="mt-5 w-full" disabled={loading}>
          {loading ? "Creating..." : "Create project"}
        </Button>
      </aside>
    </form>
  );
}

