import { StaticPage } from "@/components/layout/static-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ title: "Contact", description: "Contact DailyTools USA for corrections, feedback, or provider questions.", path: "/contact" });

export default function Page() {
  const email = process.env.CONTACT_EMAIL || "contact@example.com";
  return (
    <StaticPage title="Contact" intro="Send feedback, correction requests, or data-source questions.">
      <p>Email: <a className="text-blue-700 underline" href={`mailto:${email}`}>{email}</a></p>
      <p>Please do not send Social Security numbers, tracking numbers, bank details, health information, or other sensitive personal data.</p>
    </StaticPage>
  );
}
