import { StaticPage } from "@/components/layout/static-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ title: "Terms", description: "Terms for using DailyTools USA calculators and utilities.", path: "/terms" });

export default function Page() {
  return (
    <StaticPage title="Terms" intro="By using DailyTools USA, you agree to use the tools for general informational purposes.">
      <p>Results are provided without warranties and may be incomplete, delayed, or inaccurate. You are responsible for confirming important decisions with appropriate professionals or official sources.</p>
      <p>You may not misuse the site, attempt to disrupt service, scrape at abusive rates, or use the tools for unlawful activity.</p>
      <p>External links are provided for convenience. DailyTools USA does not control third-party websites.</p>
    </StaticPage>
  );
}
