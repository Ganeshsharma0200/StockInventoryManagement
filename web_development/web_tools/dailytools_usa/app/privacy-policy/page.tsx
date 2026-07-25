import { StaticPage } from "@/components/layout/static-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ title: "Privacy Policy", description: "How DailyTools USA handles analytics, calculator data, cookies, ads, and third-party providers.", path: "/privacy-policy" });

export default function Page() {
  return (
    <StaticPage title="Privacy Policy" intro="DailyTools USA is built to collect as little personal information as practical.">
      <h2 className="text-xl font-semibold text-slate-950">Calculator data</h2>
      <p>Calculator inputs run in the browser for local tools and are not stored by this app. Do not enter sensitive personal data unless a tool explicitly needs it.</p>
      <h2 className="text-xl font-semibold text-slate-950">Analytics</h2>
      <p>Analytics are disabled unless environment variables are configured. Events should use general names only, such as tool_calculated or result_copied, and must not include raw salary, tracking, food-date, or personal values.</p>
      <h2 className="text-xl font-semibold text-slate-950">Third parties and ads</h2>
      <p>Future weather, analytics, hosting, and advertising providers may process limited technical data. Ads are disabled in development until explicitly configured.</p>
      <h2 className="text-xl font-semibold text-slate-950">Cookies</h2>
      <p>The MVP does not require login cookies. Third-party analytics or ad cookies may apply only if those services are enabled.</p>
    </StaticPage>
  );
}
