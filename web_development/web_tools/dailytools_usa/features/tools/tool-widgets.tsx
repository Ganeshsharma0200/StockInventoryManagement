"use client";

import { useMemo, useState } from "react";
import { z } from "zod";
import { identifyCarrier } from "@/data/carriers";
import { foodStorageData } from "@/data/food-storage-data";
import { ingredientSubstitutes } from "@/data/ingredient-substitutes";
import { usStates } from "@/data/us-states";
import { checkInternetQuality } from "@/lib/calculations/internet";
import { calculateBillSplit, calculateHourlyWage, calculatePaycheck, type PayFrequency } from "@/lib/calculations/money";
import { calculateGasCost } from "@/lib/calculations/travel";
import { destinationHour, formatInZone, usTimeZones } from "@/lib/calculations/time-zone";
import { recommendClothing } from "@/lib/calculations/weather";
import { dollars, formatPercent, number, wholeDollars } from "@/lib/utils/format";
import { ResultActions } from "@/components/tools/result-actions";

type ToolSlug =
  | "weather-what-to-wear"
  | "paycheck-calculator"
  | "package-tracking"
  | "road-trip-gas-calculator"
  | "tip-tax-bill-split"
  | "internet-quality-checker"
  | "us-time-zone-planner"
  | "hourly-wage-calculator"
  | "food-expiration-checker"
  | "recipe-substitute-finder";

export function ToolWidget({ slug }: { slug: ToolSlug }) {
  if (slug === "hourly-wage-calculator") return <HourlyWageWidget />;
  if (slug === "road-trip-gas-calculator") return <RoadTripWidget />;
  if (slug === "tip-tax-bill-split") return <BillSplitWidget />;
  if (slug === "internet-quality-checker") return <InternetWidget />;
  if (slug === "us-time-zone-planner") return <TimeZoneWidget />;
  if (slug === "package-tracking") return <TrackingWidget />;
  if (slug === "food-expiration-checker") return <FoodWidget />;
  if (slug === "recipe-substitute-finder") return <SubstituteWidget />;
  if (slug === "paycheck-calculator") return <PaycheckWidget />;
  return <WeatherWidget />;
}

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-800">{label}</span>
      <div className="mt-1">{children}</div>
      {error ? <span className="mt-1 block text-sm text-red-700">{error}</span> : null}
    </label>
  );
}

const inputClass = "min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
const buttonClass = "min-h-11 w-full rounded-xl bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-200";

function parseForm<T>(schema: z.ZodType<T>, form: HTMLFormElement) {
  const data = Object.fromEntries(new FormData(form).entries());
  return schema.safeParse(data);
}

function ResultBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-live="polite" className="mt-5 rounded-2xl border border-blue-100 bg-blue-50 p-4">
      <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      <div className="mt-3 text-slate-700">{children}</div>
    </section>
  );
}

function HourlyWageWidget() {
  const [result, setResult] = useState<ReturnType<typeof calculateHourlyWage> | null>(null);
  const [error, setError] = useState("");
  const schema = z.object({
    hourlyRate: z.coerce.number().positive(),
    regularHours: z.coerce.number().min(0).max(168),
    overtimeHours: z.coerce.number().min(0).max(80),
  });
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      const parsed = parseForm(schema, event.currentTarget);
      if (!parsed.success) return setError("Enter valid pay and hours.");
      setError("");
      setResult(calculateHourlyWage(parsed.data));
    }}>
      <h2 className="text-xl font-semibold text-slate-950">Calculate gross hourly pay</h2>
      <div className="mt-4 grid gap-4">
        <Field label="Hourly rate"><input className={inputClass} name="hourlyRate" type="number" step="0.01" defaultValue="20" /></Field>
        <Field label="Regular hours per week"><input className={inputClass} name="regularHours" type="number" step="0.25" defaultValue="40" /></Field>
        <Field label="Overtime hours per week"><input className={inputClass} name="overtimeHours" type="number" step="0.25" defaultValue="0" /></Field>
      </div>
      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
      <button className={`${buttonClass} mt-5`}>Calculate</button>
      {result ? (
        <ResultBox title={`Weekly gross: ${dollars.format(result.weeklyGross)}`}>
          <dl className="grid gap-2 text-sm">
            <Row label="Monthly gross" value={dollars.format(result.monthlyGross)} />
            <Row label="Annual gross" value={dollars.format(result.annualGross)} />
            <Row label="Overtime pay" value={dollars.format(result.overtimePay)} />
          </dl>
          <ResultActions text={`Weekly gross ${dollars.format(result.weeklyGross)}`} onReset={() => setResult(null)} />
        </ResultBox>
      ) : null}
    </form>
  );
}

function RoadTripWidget() {
  const [result, setResult] = useState<ReturnType<typeof calculateGasCost> | null>(null);
  const schema = z.object({ miles: z.coerce.number().positive(), mpg: z.coerce.number().positive(), pricePerGallon: z.coerce.number().positive(), travelers: z.coerce.number().int().positive() });
  return (
    <BasicForm title="Estimate road trip gas cost" schema={schema} onValid={(data) => setResult(calculateGasCost(data))} defaults={{ miles: 300, mpg: 30, pricePerGallon: 3.5, travelers: 2 }} labels={{ miles: "Trip miles", mpg: "Vehicle MPG", pricePerGallon: "Gas price per gallon", travelers: "Travelers" }}>
      {result && <ResultBox title={`Estimated gas cost: ${dollars.format(result.totalCost)}`}><Row label="Gallons needed" value={`${number.format(result.gallons)} gal`} /><Row label="Cost per traveler" value={dollars.format(result.costPerTraveler)} /><ResultActions text={`Gas cost ${dollars.format(result.totalCost)}`} onReset={() => setResult(null)} /></ResultBox>}
    </BasicForm>
  );
}

function BillSplitWidget() {
  const [result, setResult] = useState<ReturnType<typeof calculateBillSplit> | null>(null);
  const schema = z.object({ subtotal: z.coerce.number().positive(), taxRate: z.coerce.number().min(0), tipRate: z.coerce.number().min(0), people: z.coerce.number().int().positive(), tipOn: z.enum(["preTax", "postTax"]) });
  return (
    <form onSubmit={(event) => { event.preventDefault(); const parsed = parseForm(schema, event.currentTarget); if (parsed.success) setResult(calculateBillSplit(parsed.data)); }}>
      <h2 className="text-xl font-semibold text-slate-950">Split a restaurant bill</h2>
      <div className="mt-4 grid gap-4">
        <Field label="Bill subtotal"><input className={inputClass} name="subtotal" type="number" step="0.01" defaultValue="60" /></Field>
        <Field label="Sales tax rate (%)"><input className={inputClass} name="taxRate" type="number" step="0.01" defaultValue="8" /></Field>
        <Field label="Tip rate (%)"><input className={inputClass} name="tipRate" type="number" step="0.5" defaultValue="20" /></Field>
        <Field label="People"><input className={inputClass} name="people" type="number" defaultValue="4" /></Field>
        <Field label="Tip basis"><select className={inputClass} name="tipOn" defaultValue="preTax"><option value="preTax">Before tax</option><option value="postTax">After tax</option></select></Field>
      </div>
      <button className={`${buttonClass} mt-5`}>Calculate split</button>
      {result && <ResultBox title={`Each person pays ${dollars.format(result.perPerson)}`}><Row label="Tax" value={dollars.format(result.tax)} /><Row label="Tip" value={dollars.format(result.tip)} /><Row label="Total" value={dollars.format(result.total)} /><ResultActions text={`Each person pays ${dollars.format(result.perPerson)}`} onReset={() => setResult(null)} /></ResultBox>}
    </form>
  );
}

function InternetWidget() {
  const [result, setResult] = useState<ReturnType<typeof checkInternetQuality> | null>(null);
  const schema = z.object({ download: z.coerce.number().min(0), upload: z.coerce.number().min(0), ping: z.coerce.number().min(0), jitter: z.coerce.number().min(0), packetLoss: z.coerce.number().min(0), useCase: z.enum(["streaming", "video-calls", "gaming", "remote-work", "general"]) });
  return (
    <form onSubmit={(event) => { event.preventDefault(); const parsed = parseForm(schema, event.currentTarget); if (parsed.success) setResult(checkInternetQuality(parsed.data)); }}>
      <h2 className="text-xl font-semibold text-slate-950">Classify connection quality</h2>
      <div className="mt-4 grid gap-4">
        <Field label="Download Mbps"><input className={inputClass} name="download" type="number" defaultValue="100" /></Field>
        <Field label="Upload Mbps"><input className={inputClass} name="upload" type="number" defaultValue="20" /></Field>
        <Field label="Ping ms"><input className={inputClass} name="ping" type="number" defaultValue="30" /></Field>
        <Field label="Jitter ms"><input className={inputClass} name="jitter" type="number" defaultValue="8" /></Field>
        <Field label="Packet loss %"><input className={inputClass} name="packetLoss" type="number" step="0.1" defaultValue="0" /></Field>
        <Field label="Primary use"><select className={inputClass} name="useCase" defaultValue="remote-work">{["streaming", "video-calls", "gaming", "remote-work", "general"].map((v) => <option key={v} value={v}>{v}</option>)}</select></Field>
      </div>
      <button className={`${buttonClass} mt-5`}>Check quality</button>
      {result && <ResultBox title={`${result.quality} connection (${result.score}/100)`}><ul className="list-disc space-y-1 pl-5 text-sm">{result.issues.map((issue) => <li key={issue}>{issue}</li>)}</ul><ResultActions text={`${result.quality} internet quality`} onReset={() => setResult(null)} /></ResultBox>}
    </form>
  );
}

function TimeZoneWidget() {
  const [result, setResult] = useState<{ destination: string; working: boolean } | null>(null);
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const date = new Date(`${form.get("date")}T${form.get("time")}:00`);
      const toZone = String(form.get("toZone"));
      const hour = destinationHour(date, toZone);
      setResult({ destination: formatInZone(date, toZone), working: hour >= 9 && hour <= 17 });
    }}>
      <h2 className="text-xl font-semibold text-slate-950">Compare U.S. time zones</h2>
      <div className="mt-4 grid gap-4">
        <Field label="Date"><input className={inputClass} name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} /></Field>
        <Field label="Time"><input className={inputClass} name="time" type="time" defaultValue="09:00" /></Field>
        <Field label="From time zone"><select className={inputClass} name="fromZone">{usTimeZones.map((zone) => <option key={zone.value} value={zone.value}>{zone.label}</option>)}</select></Field>
        <Field label="To time zone"><select className={inputClass} name="toZone" defaultValue="America/New_York">{usTimeZones.map((zone) => <option key={zone.value} value={zone.value}>{zone.label}</option>)}</select></Field>
      </div>
      <button className={`${buttonClass} mt-5`}>Convert time</button>
      {result && <ResultBox title={result.destination}><p>{result.working ? "This lands inside a typical workday." : "This may be outside typical working hours."}</p><ResultActions text={result.destination} onReset={() => setResult(null)} /></ResultBox>}
    </form>
  );
}

function TrackingWidget() {
  const [value, setValue] = useState("");
  const matches = useMemo(() => value.trim() ? identifyCarrier(value) : [], [value]);
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-950">Identify likely carrier</h2>
      <Field label="Tracking number"><input className={inputClass} value={value} onChange={(event) => setValue(event.target.value)} placeholder="1Z..." /></Field>
      <ResultBox title={value.trim() ? matches.length ? "Likely matches" : "Carrier not identified" : "Enter a tracking number"}>
        {matches.length ? matches.map((match) => <p key={match.name} className="mb-3"><strong>{match.name}</strong> ({match.confidence})<br /><span className="text-sm">{match.hint}</span><br /><a className="text-blue-700 underline" href={match.url} target="_blank" rel="noreferrer">Open official tracking</a></p>) : <p className="text-sm">Use the merchant confirmation email if the pattern is not recognized.</p>}
      </ResultBox>
    </div>
  );
}

function FoodWidget() {
  const [query, setQuery] = useState("");
  const [method, setMethod] = useState("refrigerator");
  const matches = foodStorageData.filter((item) => item.storageMethod === method && [item.name, ...item.aliases].some((name) => name.toLowerCase().includes(query.toLowerCase())));
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-950">Check food storage time</h2>
      <div className="mt-4 grid gap-4">
        <Field label="Food"><input className={inputClass} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="chicken, eggs, bell pepper" /></Field>
        <Field label="Storage method"><select className={inputClass} value={method} onChange={(event) => setMethod(event.target.value)}><option value="refrigerator">Refrigerator</option><option value="freezer">Freezer</option><option value="pantry">Pantry</option></select></Field>
      </div>
      <ResultBox title={matches.length ? "General guidance" : "Search for a food"}>
        {matches.map((item) => <div key={item.id} className="mb-4 rounded-xl bg-white p-3"><strong>{item.name}</strong><p>{item.minDays}-{item.maxDays} days in the {item.storageMethod}</p><p className="text-sm">{item.guidance}</p><p className="mt-1 text-sm font-medium text-amber-800">{item.warning}</p></div>)}
        {!matches.length && <p className="text-sm">Try cooked chicken, ground beef, eggs, milk, rice, pizza, bread, or bell pepper.</p>}
      </ResultBox>
    </div>
  );
}

function SubstituteWidget() {
  const [query, setQuery] = useState("egg");
  const [quantity, setQuantity] = useState(1);
  const matches = ingredientSubstitutes.filter((item) => [item.ingredient, ...item.aliases].some((name) => name.toLowerCase().includes(query.toLowerCase())));
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-950">Find ingredient substitutes</h2>
      <div className="mt-4 grid gap-4">
        <Field label="Ingredient"><input className={inputClass} value={query} onChange={(event) => setQuery(event.target.value)} /></Field>
        <Field label="Quantity"><input className={inputClass} type="number" step="0.25" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} /></Field>
      </div>
      <ResultBox title={matches.length ? "Ranked substitutes" : "Search for an ingredient"}>
        {matches.map((item) => <div key={`${item.ingredient}-${item.substitute}`} className="mb-4 rounded-xl bg-white p-3"><strong>{item.substitute}</strong><p className="text-sm">{item.ratio}</p><p className="text-sm">Scaled amount: {number.format(quantity * item.perUnitAmount)} {item.perUnit}</p><p className="mt-1 text-sm">{item.bestFor}</p><p className="mt-1 text-xs text-slate-500">{item.confidence} · {item.labels.join(", ")}</p></div>)}
        {!matches.length && <p className="text-sm">Try egg, butter, milk, buttermilk, soy sauce, tomato paste, or baking powder.</p>}
        <p className="mt-3 text-sm font-medium text-amber-800">Baking substitutions can change structure, rise, and texture.</p>
      </ResultBox>
    </div>
  );
}

function PaycheckWidget() {
  const [result, setResult] = useState<ReturnType<typeof calculatePaycheck> | null>(null);
  const schema = z.object({
    payType: z.enum(["hourly", "salary"]), hourlyRate: z.coerce.number().min(0), annualSalary: z.coerce.number().min(0), hoursPerWeek: z.coerce.number().min(0), overtimeHours: z.coerce.number().min(0),
    frequency: z.enum(["weekly", "biweekly", "semimonthly", "monthly"]), state: z.string(), filingStatus: z.enum(["single", "married"]), pretaxDeduction: z.coerce.number().min(0), posttaxDeduction: z.coerce.number().min(0), additionalWithholding: z.coerce.number().min(0),
  });
  return (
    <form onSubmit={(event) => { event.preventDefault(); const parsed = parseForm(schema, event.currentTarget); if (parsed.success) setResult(calculatePaycheck(parsed.data)); }}>
      <h2 className="text-xl font-semibold text-slate-950">Estimate take-home pay</h2>
      <p className="mt-1 text-sm text-amber-800">2026 estimate model. Not tax or payroll advice.</p>
      <div className="mt-4 grid gap-4">
        <Field label="Pay type"><select className={inputClass} name="payType"><option value="hourly">Hourly</option><option value="salary">Annual salary</option></select></Field>
        <Field label="Hourly rate"><input className={inputClass} name="hourlyRate" type="number" defaultValue="25" /></Field>
        <Field label="Annual salary"><input className={inputClass} name="annualSalary" type="number" defaultValue="60000" /></Field>
        <Field label="Hours per week"><input className={inputClass} name="hoursPerWeek" type="number" defaultValue="40" /></Field>
        <Field label="Overtime hours"><input className={inputClass} name="overtimeHours" type="number" defaultValue="0" /></Field>
        <Field label="Pay frequency"><select className={inputClass} name="frequency" defaultValue="biweekly">{(["weekly", "biweekly", "semimonthly", "monthly"] as PayFrequency[]).map((frequency) => <option key={frequency}>{frequency}</option>)}</select></Field>
        <Field label="State"><select className={inputClass} name="state" defaultValue="TX">{usStates.map(([abbr, name]) => <option key={abbr} value={abbr}>{name}</option>)}</select></Field>
        <Field label="Filing status"><select className={inputClass} name="filingStatus"><option value="single">Single</option><option value="married">Married filing jointly</option></select></Field>
        <Field label="Pre-tax deduction per check"><input className={inputClass} name="pretaxDeduction" type="number" defaultValue="0" /></Field>
        <Field label="Post-tax deduction per check"><input className={inputClass} name="posttaxDeduction" type="number" defaultValue="0" /></Field>
        <Field label="Additional withholding per check"><input className={inputClass} name="additionalWithholding" type="number" defaultValue="0" /></Field>
      </div>
      <button className={`${buttonClass} mt-5`}>Estimate paycheck</button>
      {result && <ResultBox title={`Estimated take-home: ${dollars.format(result.netPay)}`}><Row label="Gross pay" value={dollars.format(result.grossPay)} /><Row label="Federal estimate" value={dollars.format(result.federal)} /><Row label="Social Security" value={dollars.format(result.socialSecurity)} /><Row label="Medicare" value={dollars.format(result.medicare)} /><Row label="State estimate" value={dollars.format(result.state)} /><Row label="Annual take-home" value={wholeDollars.format(result.annualNet)} /><Row label="Deduction rate" value={formatPercent(result.deductionPercent)} /><ResultActions text={`Estimated take-home ${dollars.format(result.netPay)}`} onReset={() => setResult(null)} /></ResultBox>}
    </form>
  );
}

function WeatherWidget() {
  const [result, setResult] = useState<ReturnType<typeof recommendClothing> | null>(null);
  const schema = z.object({ location: z.string().min(2), high: z.coerce.number(), low: z.coerce.number(), rainChance: z.coerce.number().min(0).max(100), windMph: z.coerce.number().min(0), humidity: z.coerce.number().min(0).max(100) });
  return (
    <form onSubmit={(event) => { event.preventDefault(); const parsed = parseForm(schema, event.currentTarget); if (parsed.success) setResult(recommendClothing(parsed.data)); }}>
      <h2 className="text-xl font-semibold text-slate-950">What to wear tomorrow</h2>
      <p className="mt-1 text-sm text-slate-600">Live weather API is not configured, so enter trusted forecast values.</p>
      <div className="mt-4 grid gap-4">
        <Field label="ZIP code or city"><input className={inputClass} name="location" placeholder="Austin, TX" /></Field>
        <Field label="High temperature (F)"><input className={inputClass} name="high" type="number" defaultValue="72" /></Field>
        <Field label="Low temperature (F)"><input className={inputClass} name="low" type="number" defaultValue="55" /></Field>
        <Field label="Rain probability (%)"><input className={inputClass} name="rainChance" type="number" defaultValue="20" /></Field>
        <Field label="Wind speed (mph)"><input className={inputClass} name="windMph" type="number" defaultValue="8" /></Field>
        <Field label="Humidity (%)"><input className={inputClass} name="humidity" type="number" defaultValue="55" /></Field>
      </div>
      <button className={`${buttonClass} mt-5`}>Get recommendation</button>
      {result && <ResultBox title={result.summary}><Row label="Top" value={result.top} /><Row label="Outer layer" value={result.outer} /><Row label="Bottom" value={result.bottom} /><Row label="Shoes" value={result.shoes} /><Row label="Accessories" value={result.accessories.join(", ") || "None"} /><ResultActions text={result.summary} onReset={() => setResult(null)} /></ResultBox>}
    </form>
  );
}

function BasicForm<T extends Record<string, number>>({ title, schema, onValid, defaults, labels, children }: { title: string; schema: z.ZodType<T>; onValid: (data: T) => void; defaults: Record<string, number>; labels: Record<string, string>; children: React.ReactNode }) {
  const [error, setError] = useState("");
  return (
    <form onSubmit={(event) => { event.preventDefault(); const parsed = parseForm(schema, event.currentTarget); if (!parsed.success) return setError("Enter valid positive numbers."); setError(""); onValid(parsed.data); }}>
      <h2 className="text-xl font-semibold text-slate-950">{title}</h2>
      <div className="mt-4 grid gap-4">
        {Object.entries(defaults).map(([name, value]) => <Field key={name} label={labels[name]}><input className={inputClass} name={name} type="number" step="0.01" defaultValue={value} /></Field>)}
      </div>
      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
      <button className={`${buttonClass} mt-5`}>Calculate</button>
      {children}
    </form>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-blue-100 py-2 last:border-0">
      <dt className="text-slate-600">{label}</dt>
      <dd className="text-right font-semibold text-slate-950">{value}</dd>
    </div>
  );
}
