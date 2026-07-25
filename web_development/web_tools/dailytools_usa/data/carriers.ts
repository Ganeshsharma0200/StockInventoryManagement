export type CarrierMatch = {
  name: string;
  confidence: "Likely" | "Possible";
  pattern: RegExp;
  url: string;
  hint: string;
};

export const carriers: CarrierMatch[] = [
  { name: "UPS", confidence: "Likely", pattern: /^1Z[0-9A-Z]{16}$/i, url: "https://www.ups.com/track", hint: "UPS numbers often start with 1Z." },
  { name: "USPS", confidence: "Likely", pattern: /^(9[2345]\d{20}|[A-Z]{2}\d{9}US)$/i, url: "https://tools.usps.com/go/TrackConfirmAction_input", hint: "USPS uses 20-22 digit formats and some international formats ending in US." },
  { name: "FedEx", confidence: "Possible", pattern: /^(\d{12}|\d{15}|\d{20}|\d{22})$/, url: "https://www.fedex.com/fedextrack/", hint: "FedEx commonly uses 12, 15, 20, or 22 digit numbers." },
  { name: "DHL", confidence: "Possible", pattern: /^(\d{10}|JD\d{18})$/i, url: "https://www.dhl.com/us-en/home/tracking.html", hint: "DHL often uses 10 digits or JD-prefixed numbers." },
  { name: "Amazon Logistics", confidence: "Possible", pattern: /^TBA\d{12}$/i, url: "https://www.amazon.com/progress-tracker/package", hint: "Amazon Logistics numbers often begin with TBA." },
];

export function identifyCarrier(raw: string) {
  const normalized = raw.replace(/\s|-/g, "");
  return carriers.filter((carrier) => carrier.pattern.test(normalized));
}
