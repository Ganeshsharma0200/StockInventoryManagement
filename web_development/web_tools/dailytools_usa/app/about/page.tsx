import { StaticPage } from "@/components/layout/static-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ title: "About DailyTools USA", description: "Learn about DailyTools USA and its practical everyday calculators.", path: "/about" });

export default function Page() {
  return (
    <StaticPage title="About DailyTools USA" intro="DailyTools USA is a utility site for quick, everyday calculations and checks.">
      <p>Our tools are designed for common U.S. situations: paychecks, hourly wages, restaurant bills, road trips, time zones, food storage, packages, recipes, weather planning, and internet quality.</p>
      <p>The site avoids accounts, stores no calculator history, and keeps results clearly labeled as estimates.</p>
    </StaticPage>
  );
}
