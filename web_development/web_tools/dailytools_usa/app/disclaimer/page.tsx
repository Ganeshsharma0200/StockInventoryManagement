import { StaticPage } from "@/components/layout/static-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ title: "Disclaimer", description: "Financial, weather, food-safety, internet, tracking, and recipe substitution disclaimers for DailyTools USA.", path: "/disclaimer" });

export default function Page() {
  return (
    <StaticPage title="Disclaimer" intro="DailyTools USA provides practical estimates and general guidance, not professional advice.">
      <h2 className="text-xl font-semibold text-slate-950">Financial and tax</h2>
      <p>Paycheck, wage, tip, and trip-cost results are estimates and are not tax, payroll, legal, or financial advice.</p>
      <h2 className="text-xl font-semibold text-slate-950">Weather</h2>
      <p>Weather recommendations do not replace official alerts, emergency guidance, or local forecasts.</p>
      <h2 className="text-xl font-semibold text-slate-950">Food safety</h2>
      <p>Food storage guidance is general. Do not eat food that smells, looks, or feels unsafe, and check recall notices separately.</p>
      <h2 className="text-xl font-semibold text-slate-950">Internet, tracking, and recipes</h2>
      <p>Internet quality classifications depend on values you enter. Package tracking identification is pattern-based and not live status. Recipe substitutions can change taste, texture, structure, and results.</p>
    </StaticPage>
  );
}
