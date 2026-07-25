from __future__ import annotations

import csv
import os
import queue
import subprocess
import sys
import threading
import webbrowser
from pathlib import Path
from tkinter import BooleanVar, IntVar, StringVar, Tk, messagebox
from tkinter import ttk
import tkinter as tk

if __package__ in {None, ""}:
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    from jingle_automation.config import Settings
    from jingle_automation.storage import load_niches
else:
    from .config import Settings
    from .storage import load_niches


PROJECT_ROOT = Path(__file__).resolve().parents[1]
NICHES_PATH = PROJECT_ROOT / "data" / "niches.csv"
MARKETS_PATH = PROJECT_ROOT / "data" / "markets.csv"
OUTPUT_DIR = PROJECT_ROOT / "output"
LEADS_CSV = OUTPUT_DIR / "leads.csv"
LEADS_XLSX = OUTPUT_DIR / "leads.xlsx"
AI_STUDIO_PROMPTS_DIR = OUTPUT_DIR / "ai_studio_prompts"
AI_STUDIO_URL = "https://aistudio.google.com/prompts/new_chat"


class LeadAutomationGui:
    def __init__(self, root: Tk) -> None:
        self.root = root
        self.root.title("Jingle Lead Automation")
        self.root.geometry("1120x720")
        self.root.minsize(980, 640)

        self.settings = Settings.from_env()
        self.log_queue: queue.Queue[str | None] = queue.Queue()
        self.process: subprocess.Popen[str] | None = None
        self.worker: threading.Thread | None = None

        self.niches = self._load_niches()
        self.markets = self._load_markets()
        self.market_lookup = {self._market_label(row): row for row in self.markets}

        self.mode_var = StringVar(value="Manual niche + market")
        self.source_var = StringVar(value=self._source_label(self.settings.default_lead_source))
        self.niche_var = StringVar(value=self.niches[0] if self.niches else "")
        self.market_var = StringVar(value=self._market_label(self.markets[0]) if self.markets else "")
        self.limit_var = IntVar(value=50)
        self.delay_var = StringVar(value="1")
        self.gemini_var = BooleanVar(value=True)
        self.skip_email_var = BooleanVar(value=False)
        self.status_var = StringVar(value="Ready")

        self._build_style()
        self._build_layout()
        self._refresh_preview()
        self._poll_logs()

    def _build_style(self) -> None:
        style = ttk.Style()
        try:
            style.theme_use("clam")
        except tk.TclError:
            pass
        style.configure("TFrame", background="#f7f8fa")
        style.configure("Panel.TFrame", background="#ffffff", relief="solid", borderwidth=1)
        style.configure("TLabel", background="#f7f8fa", foreground="#1d2433", font=("Segoe UI", 10))
        style.configure("Panel.TLabel", background="#ffffff", foreground="#1d2433", font=("Segoe UI", 10))
        style.configure("Title.TLabel", background="#f7f8fa", foreground="#111827", font=("Segoe UI", 16, "bold"))
        style.configure("Hint.TLabel", background="#ffffff", foreground="#657184", font=("Segoe UI", 9))
        style.configure("Run.TButton", font=("Segoe UI", 10, "bold"))
        style.configure("Treeview", rowheight=30, font=("Segoe UI", 9))
        style.configure("Treeview.Heading", font=("Segoe UI", 9, "bold"))

    def _build_layout(self) -> None:
        outer = ttk.Frame(self.root, padding=14)
        outer.grid(row=0, column=0, sticky="nsew")
        self.root.columnconfigure(0, weight=1)
        self.root.rowconfigure(0, weight=1)
        outer.columnconfigure(1, weight=1)
        outer.rowconfigure(2, weight=1)

        ttk.Label(outer, text="Jingle Lead Automation", style="Title.TLabel").grid(row=0, column=0, columnspan=2, sticky="w")
        ttk.Label(
            outer,
            text="Collect Business Name, Website, and Emails using free maps plus optional Gemini cleaning.",
        ).grid(row=1, column=0, columnspan=2, sticky="w", pady=(2, 12))

        controls = ttk.Frame(outer, style="Panel.TFrame", padding=14)
        controls.grid(row=2, column=0, sticky="nsw", padx=(0, 12))
        controls.columnconfigure(0, weight=1)

        self._add_controls(controls)

        right = ttk.Frame(outer)
        right.grid(row=2, column=1, sticky="nsew")
        right.rowconfigure(1, weight=1)
        right.columnconfigure(0, weight=1)

        self._add_log(right)
        self._add_preview(right)

    def _add_controls(self, parent: ttk.Frame) -> None:
        row = 0
        ttk.Label(parent, text="Run Mode", style="Panel.TLabel").grid(row=row, column=0, sticky="w")
        row += 1
        mode = ttk.Combobox(
            parent,
            textvariable=self.mode_var,
            state="readonly",
            values=["Manual niche + market", "Random niche + market", "Daily rotate niche + market"],
            width=30,
        )
        mode.grid(row=row, column=0, sticky="ew", pady=(4, 12))
        mode.bind("<<ComboboxSelected>>", lambda _event: self._sync_mode_controls())
        row += 1

        ttk.Label(parent, text="Map Source", style="Panel.TLabel").grid(row=row, column=0, sticky="w")
        row += 1
        ttk.Combobox(
            parent,
            textvariable=self.source_var,
            state="readonly",
            values=["Free Overpass", "Auto", "Google Places"],
            width=30,
        ).grid(row=row, column=0, sticky="ew", pady=(4, 12))
        row += 1

        ttk.Label(parent, text="Niche", style="Panel.TLabel").grid(row=row, column=0, sticky="w")
        row += 1
        self.niche_combo = ttk.Combobox(parent, textvariable=self.niche_var, state="readonly", values=self.niches, width=30)
        self.niche_combo.grid(row=row, column=0, sticky="ew", pady=(4, 12))
        row += 1

        ttk.Label(parent, text="Market", style="Panel.TLabel").grid(row=row, column=0, sticky="w")
        row += 1
        self.market_combo = ttk.Combobox(
            parent,
            textvariable=self.market_var,
            state="readonly",
            values=list(self.market_lookup.keys()),
            width=30,
        )
        self.market_combo.grid(row=row, column=0, sticky="ew", pady=(4, 12))
        row += 1

        limits = ttk.Frame(parent, style="Panel.TFrame")
        limits.grid(row=row, column=0, sticky="ew", pady=(0, 12))
        limits.columnconfigure(0, weight=1)
        limits.columnconfigure(1, weight=1)
        ttk.Label(limits, text="Daily Limit", style="Panel.TLabel").grid(row=0, column=0, sticky="w")
        ttk.Label(limits, text="Delay Sec", style="Panel.TLabel").grid(row=0, column=1, sticky="w", padx=(8, 0))
        ttk.Spinbox(limits, from_=1, to=50, textvariable=self.limit_var, width=10).grid(row=1, column=0, sticky="ew", pady=(4, 0))
        ttk.Spinbox(limits, from_=0, to=10, increment=0.5, textvariable=self.delay_var, width=10).grid(
            row=1, column=1, sticky="ew", padx=(8, 0), pady=(4, 0)
        )
        row += 1

        ttk.Checkbutton(parent, text="Use Gemini cleaning", variable=self.gemini_var).grid(row=row, column=0, sticky="w", pady=3)
        row += 1
        ttk.Checkbutton(parent, text="Skip email scan", variable=self.skip_email_var).grid(row=row, column=0, sticky="w", pady=3)
        row += 1

        ttk.Label(
            parent,
            text="Only leads with real emails are saved. Gemini never guesses emails; it only cleans emails already found on the site.",
            style="Hint.TLabel",
            wraplength=250,
        ).grid(row=row, column=0, sticky="ew", pady=(6, 14))
        row += 1

        buttons = ttk.Frame(parent, style="Panel.TFrame")
        buttons.grid(row=row, column=0, sticky="ew")
        buttons.columnconfigure(0, weight=1)
        buttons.columnconfigure(1, weight=1)
        self.run_button = ttk.Button(buttons, text="Run", style="Run.TButton", command=self._run)
        self.run_button.grid(row=0, column=0, sticky="ew", padx=(0, 6))
        self.stop_button = ttk.Button(buttons, text="Stop", command=self._stop, state="disabled")
        self.stop_button.grid(row=0, column=1, sticky="ew", padx=(6, 0))
        row += 1

        self.assets_button = ttk.Button(parent, text="Generate Jingle Assets", command=self._generate_assets)
        self.assets_button.grid(row=row, column=0, sticky="ew", pady=(10, 0))
        row += 1

        ai_studio_buttons = ttk.Frame(parent, style="Panel.TFrame")
        ai_studio_buttons.grid(row=row, column=0, sticky="ew", pady=(10, 0))
        ai_studio_buttons.columnconfigure(0, weight=1)
        ai_studio_buttons.columnconfigure(1, weight=1)
        self.export_prompts_button = ttk.Button(ai_studio_buttons, text="Export AI Studio Prompts", command=self._export_ai_studio_prompts)
        self.export_prompts_button.grid(row=0, column=0, sticky="ew", padx=(0, 6))
        ttk.Button(ai_studio_buttons, text="Open AI Studio", command=lambda: webbrowser.open(AI_STUDIO_URL)).grid(
            row=0, column=1, sticky="ew", padx=(6, 0)
        )
        self.paste_prompt_button = ttk.Button(parent, text="Paste Latest Prompt 1", command=self._paste_latest_prompt)
        self.paste_prompt_button.grid(row=row + 1, column=0, sticky="ew", pady=(10, 0))
        self.paste_run_button = ttk.Button(parent, text="Paste + Run Latest Prompt 1", command=self._paste_and_run_latest_prompt)
        self.paste_run_button.grid(row=row + 2, column=0, sticky="ew", pady=(10, 0))
        row += 3

        file_buttons = ttk.Frame(parent, style="Panel.TFrame")
        file_buttons.grid(row=row, column=0, sticky="ew", pady=(12, 0))
        file_buttons.columnconfigure(0, weight=1)
        ttk.Button(file_buttons, text="Refresh Preview", command=self._refresh_preview).grid(row=0, column=0, sticky="ew", pady=3)
        ttk.Button(file_buttons, text="Open CSV", command=lambda: self._open_path(LEADS_CSV)).grid(row=1, column=0, sticky="ew", pady=3)
        ttk.Button(file_buttons, text="Open Excel", command=lambda: self._open_path(LEADS_XLSX)).grid(row=2, column=0, sticky="ew", pady=3)
        ttk.Button(file_buttons, text="Open Output Folder", command=lambda: self._open_path(OUTPUT_DIR)).grid(row=3, column=0, sticky="ew", pady=3)
        ttk.Button(file_buttons, text="Open AI Prompt Folder", command=lambda: self._open_path(AI_STUDIO_PROMPTS_DIR)).grid(
            row=4, column=0, sticky="ew", pady=3
        )
        row += 1

        ttk.Label(parent, textvariable=self.status_var, style="Hint.TLabel", wraplength=250).grid(row=row, column=0, sticky="ew", pady=(14, 0))
        self._sync_mode_controls()

    def _add_log(self, parent: ttk.Frame) -> None:
        frame = ttk.Frame(parent, style="Panel.TFrame", padding=10)
        frame.grid(row=0, column=0, sticky="nsew", pady=(0, 12))
        frame.columnconfigure(0, weight=1)
        ttk.Label(frame, text="Run Log", style="Panel.TLabel").grid(row=0, column=0, sticky="w")
        self.log_text = tk.Text(frame, height=12, wrap="word", borderwidth=0, font=("Consolas", 9), bg="#0f172a", fg="#e5edf8")
        self.log_text.grid(row=1, column=0, sticky="nsew", pady=(8, 0))
        scrollbar = ttk.Scrollbar(frame, orient="vertical", command=self.log_text.yview)
        scrollbar.grid(row=1, column=1, sticky="ns", pady=(8, 0))
        self.log_text.configure(yscrollcommand=scrollbar.set)

    def _add_preview(self, parent: ttk.Frame) -> None:
        frame = ttk.Frame(parent, style="Panel.TFrame", padding=10)
        frame.grid(row=1, column=0, sticky="nsew")
        frame.rowconfigure(1, weight=1)
        frame.columnconfigure(0, weight=1)
        ttk.Label(frame, text="Leads Preview", style="Panel.TLabel").grid(row=0, column=0, sticky="w")

        columns = ("Business Name", "Website", "Emails")
        self.tree = ttk.Treeview(frame, columns=columns, show="headings")
        widths = {"Business Name": 210, "Website": 350, "Emails": 420}
        for column in columns:
            self.tree.heading(column, text=column)
            self.tree.column(column, width=widths[column], minwidth=140, stretch=True)
        self.tree.grid(row=1, column=0, sticky="nsew", pady=(8, 0))
        scrollbar = ttk.Scrollbar(frame, orient="vertical", command=self.tree.yview)
        scrollbar.grid(row=1, column=1, sticky="ns", pady=(8, 0))
        self.tree.configure(yscrollcommand=scrollbar.set)

    def _run(self) -> None:
        if self.process and self.process.poll() is None:
            messagebox.showinfo("Already Running", "Lead collection is already running.")
            return

        if self.skip_email_var.get():
            if not messagebox.askyesno("Email Scan Skipped", "Rows without emails are not saved. If you skip email scan, this run will not add leads. Continue?"):
                return

        if self.gemini_var.get() and not self.settings.gemini_api_key:
            if not messagebox.askyesno("Gemini Key Missing", "Gemini key is missing. Run without Gemini cleaning?"):
                return
            self.gemini_var.set(False)

        command = self._build_command()
        self.log_text.delete("1.0", "end")
        self._append_log("> " + " ".join(command) + "\n")
        self.status_var.set("Running...")
        self.run_button.configure(state="disabled")
        self.stop_button.configure(state="normal")

        self.worker = threading.Thread(target=self._run_subprocess, args=(command,), daemon=True)
        self.worker.start()

    def _export_ai_studio_prompts(self) -> None:
        if self.process and self.process.poll() is None:
            messagebox.showinfo("Already Running", "A job is already running.")
            return
        command = [
            sys.executable,
            "-m",
            "jingle_automation",
            "export-ai-studio-prompts",
            "--input",
            "output/leads.csv",
            "--output-dir",
            "output/ai_studio_prompts",
            "--limit",
            str(max(1, min(50, int(self.limit_var.get())))),
        ]
        self.log_text.delete("1.0", "end")
        self._append_log("> " + " ".join(command) + "\n")
        self.status_var.set("Exporting AI Studio prompts...")
        self.run_button.configure(state="disabled")
        self.assets_button.configure(state="disabled")
        self.export_prompts_button.configure(state="disabled")
        self.stop_button.configure(state="normal")
        self.worker = threading.Thread(target=self._run_subprocess, args=(command,), daemon=True)
        self.worker.start()

    def _generate_assets(self) -> None:
        if self.process and self.process.poll() is None:
            messagebox.showinfo("Already Running", "A job is already running.")
            return
        if not self.settings.gemini_api_key:
            messagebox.showerror("Gemini Key Missing", "Gemini key is required for jingle asset generation.")
            return

        command = [
            sys.executable,
            "-m",
            "jingle_automation",
            "generate-assets",
            "--input",
            "output/leads.csv",
            "--output",
            "output/jingle_assets.csv",
            "--limit",
            str(max(1, min(50, int(self.limit_var.get())))),
            "--start-at",
            "1",
            "--delay-seconds",
            self.delay_var.get().strip() or "1",
        ]
        self.log_text.delete("1.0", "end")
        self._append_log("> " + " ".join(command) + "\n")
        self.status_var.set("Generating jingle assets...")
        self.run_button.configure(state="disabled")
        self.assets_button.configure(state="disabled")
        self.stop_button.configure(state="normal")
        self.worker = threading.Thread(target=self._run_subprocess, args=(command,), daemon=True)
        self.worker.start()

    def _paste_latest_prompt(self) -> None:
        self._paste_prompt(submit=False)

    def _paste_and_run_latest_prompt(self) -> None:
        self._paste_prompt(submit=True)

    def _paste_prompt(self, *, submit: bool) -> None:
        prompt_file = self._latest_prompt_file()
        if not prompt_file:
            messagebox.showinfo("No Prompt Found", "Export AI Studio prompts first.")
            return
        if submit and not messagebox.askyesno("Paste And Run", "This will paste the prompt into AI Studio and click Run. Continue?"):
            return
        command = [
            sys.executable,
            "-m",
            "jingle_automation",
            "paste-ai-studio",
            "--prompt-file",
            str(prompt_file),
        ]
        if submit:
            command.extend(["--submit", "--submit-mode", "both"])
        self.log_text.delete("1.0", "end")
        self._append_log("> " + " ".join(command) + "\n")
        self.status_var.set("Pasting prompt into AI Studio..." if not submit else "Pasting and running prompt in AI Studio...")
        self.worker = threading.Thread(target=self._run_subprocess, args=(command,), daemon=True)
        self.worker.start()

    def _build_command(self) -> list[str]:
        command = [sys.executable, "-m", "jingle_automation", "collect-leads"]
        command.extend(["--source", self._source_code(self.source_var.get())])
        command.extend(["--limit", str(max(1, min(50, int(self.limit_var.get()))))])
        command.extend(["--delay-seconds", self.delay_var.get().strip() or "1"])

        mode = self.mode_var.get()
        if mode == "Random niche + market":
            command.extend(["--random-niche", "--random-market"])
        elif mode == "Daily rotate niche + market":
            command.append("--auto-market")
        else:
            command.extend(["--niche", self.niche_var.get()])
            market = self.market_lookup.get(self.market_var.get(), {})
            if market:
                command.extend(["--city", market.get("city", "")])
                command.extend(["--country", market.get("country", "")])
                if market.get("region_code"):
                    command.extend(["--region-code", market["region_code"]])

        if self.gemini_var.get():
            command.append("--use-gemini-cleaning")
        if self.skip_email_var.get():
            command.append("--skip-email-finder")
        return command

    def _run_subprocess(self, command: list[str]) -> None:
        try:
            env = os.environ.copy()
            env["PYTHONUNBUFFERED"] = "1"
            self.process = subprocess.Popen(
                command,
                cwd=str(PROJECT_ROOT),
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1,
                env=env,
            )
            assert self.process.stdout is not None
            for line in self.process.stdout:
                self.log_queue.put(line)
            return_code = self.process.wait()
            self.log_queue.put(f"\nFinished with exit code {return_code}\n")
        except Exception as exc:
            self.log_queue.put(f"\nError: {exc}\n")
        finally:
            self.log_queue.put(None)

    def _stop(self) -> None:
        if self.process and self.process.poll() is None:
            self.process.terminate()
            self.status_var.set("Stopping...")

    def _poll_logs(self) -> None:
        try:
            while True:
                item = self.log_queue.get_nowait()
                if item is None:
                    self.process = None
                    self.run_button.configure(state="normal")
                    self.assets_button.configure(state="normal")
                    self.export_prompts_button.configure(state="normal")
                    self.paste_prompt_button.configure(state="normal")
                    self.paste_run_button.configure(state="normal")
                    self.stop_button.configure(state="disabled")
                    self.status_var.set("Ready")
                    self._refresh_preview()
                else:
                    self._append_log(item)
        except queue.Empty:
            pass
        self.root.after(150, self._poll_logs)

    def _append_log(self, text: str) -> None:
        self.log_text.insert("end", text)
        self.log_text.see("end")

    def _refresh_preview(self) -> None:
        for item in self.tree.get_children():
            self.tree.delete(item)
        if not LEADS_CSV.exists():
            return
        with LEADS_CSV.open("r", encoding="utf-8", newline="") as handle:
            rows = list(csv.DictReader(handle))
        for row in rows[-100:]:
            self.tree.insert(
                "",
                "end",
                values=(row.get("Business Name", ""), row.get("Website", ""), row.get("Emails", "")),
            )

    def _open_path(self, path: Path) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        if path.exists():
            os.startfile(str(path))
        elif path == OUTPUT_DIR:
            path.mkdir(parents=True, exist_ok=True)
            os.startfile(str(path))
        else:
            messagebox.showinfo("Not Found", f"{path} does not exist yet.")

    def _sync_mode_controls(self) -> None:
        manual = self.mode_var.get() == "Manual niche + market"
        state = "readonly" if manual else "disabled"
        self.niche_combo.configure(state=state)
        self.market_combo.configure(state=state)

    def _latest_prompt_file(self) -> Path | None:
        if not AI_STUDIO_PROMPTS_DIR.exists():
            return None
        folders = [path for path in AI_STUDIO_PROMPTS_DIR.iterdir() if path.is_dir()]
        if not folders:
            return None
        latest = max(folders, key=lambda path: path.stat().st_mtime)
        prompt = latest / "01_prompt_business_description.txt"
        return prompt if prompt.exists() else None

    def _load_niches(self) -> list[str]:
        if not NICHES_PATH.exists():
            return []
        rows = load_niches(NICHES_PATH)
        return [row.get("niche", "") for row in rows if row.get("niche")]

    def _load_markets(self) -> list[dict[str, str]]:
        if not MARKETS_PATH.exists():
            return []
        with MARKETS_PATH.open("r", encoding="utf-8", newline="") as handle:
            return list(csv.DictReader(handle))

    @staticmethod
    def _market_label(row: dict[str, str]) -> str:
        city = row.get("city", "")
        state = row.get("state_or_region", "")
        country = row.get("country", "")
        region = row.get("region_code", "")
        location = ", ".join(part for part in [city, state, country] if part)
        return f"{location} ({region})".strip()

    @staticmethod
    def _source_label(source: str) -> str:
        return {"overpass": "Free Overpass", "google": "Google Places", "auto": "Auto"}.get(source, "Free Overpass")

    @staticmethod
    def _source_code(label: str) -> str:
        return {"Free Overpass": "overpass", "Google Places": "google", "Auto": "auto"}.get(label, "overpass")


def main() -> None:
    root = Tk()
    LeadAutomationGui(root)
    root.mainloop()


if __name__ == "__main__":
    main()
