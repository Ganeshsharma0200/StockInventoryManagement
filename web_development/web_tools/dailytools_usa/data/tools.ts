import {
  Beef,
  Calculator,
  Clock,
  CloudSun,
  DollarSign,
  Fuel,
  PackageSearch,
  ReceiptText,
  Router,
  Utensils,
} from "lucide-react";

export type ToolSlug =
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

export type Tool = {
  slug: ToolSlug;
  title: string;
  shortTitle: string;
  category: "Money and Work" | "Travel and Time" | "Home and Food" | "Weather and Internet" | "Everyday";
  description: string;
  benefit: string;
  icon: typeof Calculator;
  accent: string;
  lastReviewed: string;
  faqs: { question: string; answer: string }[];
  howItWorks: string[];
  example: string;
  notes: string[];
  related: ToolSlug[];
};

export const tools: Tool[] = [
  {
    slug: "weather-what-to-wear",
    title: "Tomorrow's Weather and What to Wear",
    shortTitle: "Weather and What to Wear",
    category: "Weather and Internet",
    description: "Get simple outfit guidance from a forecast you provide or a future weather provider.",
    benefit: "Turn tomorrow's forecast into a practical clothing checklist.",
    icon: CloudSun,
    accent: "sky",
    lastReviewed: "July 10, 2026",
    related: ["internet-quality-checker", "us-time-zone-planner", "road-trip-gas-calculator"],
    howItWorks: ["Enter a U.S. city or ZIP code for context.", "Use trusted forecast values for temperature, rain, wind, and humidity.", "The tool applies clear clothing and safety rules without inventing live weather data."],
    example: "If tomorrow is 52°F with a 45% rain chance, the result recommends layers, a medium jacket, and an umbrella.",
    notes: ["Live weather lookup is disabled until a server-side API key is configured.", "Weather can change quickly. Check official alerts before travel or outdoor work."],
    faqs: [
      { question: "Why do I need to enter forecast values?", answer: "The MVP does not include a configured weather provider, so it avoids showing made-up weather." },
      { question: "Can this replace official weather alerts?", answer: "No. Use the National Weather Service or local alerts for safety decisions." },
    ],
  },
  {
    slug: "paycheck-calculator",
    title: "USA Paycheck Calculator",
    shortTitle: "Paycheck Calculator",
    category: "Money and Work",
    description: "Estimate gross pay, common payroll deductions, and approximate take-home pay.",
    benefit: "Estimate take-home pay with a visible tax-year label.",
    icon: DollarSign,
    accent: "emerald",
    lastReviewed: "July 10, 2026",
    related: ["hourly-wage-calculator", "tip-tax-bill-split", "road-trip-gas-calculator"],
    howItWorks: ["Enter pay type, pay amount, schedule, state, and optional deductions.", "The calculator estimates FICA, federal withholding, and a simplified state withholding value.", "Results are rounded and shown as an informational estimate."],
    example: "A worker earning $25/hour for 40 hours weekly has $1,000 gross weekly pay before estimated deductions.",
    notes: ["Tax year: 2026 estimate model.", "This is not tax, payroll, legal, or financial advice.", "State withholding is simplified and should be reviewed before production tax use."],
    faqs: [
      { question: "Is this exact payroll tax advice?", answer: "No. It is a planning estimate and intentionally labels tax assumptions." },
      { question: "Does it store salary inputs?", answer: "No. Calculations run in your browser and are not stored by the app." },
    ],
  },
  {
    slug: "package-tracking",
    title: "Package Tracking Number Checker",
    shortTitle: "Package Tracking",
    category: "Everyday",
    description: "Identify the likely carrier from a tracking number pattern and open official tracking links.",
    benefit: "Find the likely carrier without storing the tracking number.",
    icon: PackageSearch,
    accent: "purple",
    lastReviewed: "July 10, 2026",
    related: ["road-trip-gas-calculator", "weather-what-to-wear", "internet-quality-checker"],
    howItWorks: ["Paste a tracking number.", "The checker compares it with common USPS, UPS, FedEx, DHL, and Amazon patterns.", "Use the official carrier link to check live status."],
    example: "A number beginning with 1Z commonly matches UPS tracking formats.",
    notes: ["This does not provide real-time package status.", "Tracking numbers are not sent to analytics by this app."],
    faqs: [
      { question: "Does this track the package live?", answer: "No. It identifies likely carriers and links to official tracking sites." },
      { question: "What if the carrier is unknown?", answer: "Try the merchant email or shipping confirmation for the official carrier." },
    ],
  },
  {
    slug: "road-trip-gas-calculator",
    title: "Road Trip Gas Cost Calculator",
    shortTitle: "Gas Cost Calculator",
    category: "Travel and Time",
    description: "Estimate gas needed, total fuel cost, and cost per traveler for a U.S. road trip.",
    benefit: "Budget gas by miles, MPG, price per gallon, and travelers.",
    icon: Fuel,
    accent: "orange",
    lastReviewed: "July 10, 2026",
    related: ["us-time-zone-planner", "weather-what-to-wear", "tip-tax-bill-split"],
    howItWorks: ["Enter trip miles, vehicle MPG, gas price, and traveler count.", "The calculator divides miles by MPG to estimate gallons.", "It multiplies gallons by gas price and splits the total when needed."],
    example: "A 300-mile trip at 30 MPG with $3.50 gas uses 10 gallons and costs about $35.",
    notes: ["Real costs vary by route, traffic, terrain, weather, and vehicle condition."],
    faqs: [
      { question: "Should I use highway or city MPG?", answer: "Use the MPG that best matches your route, or a blended value for mixed driving." },
      { question: "Does it include tolls?", answer: "No. Add tolls, parking, lodging, and food separately." },
    ],
  },
  {
    slug: "tip-tax-bill-split",
    title: "Tip, Tax and Bill Split Calculator",
    shortTitle: "Tip and Bill Split",
    category: "Money and Work",
    description: "Split a restaurant bill with sales tax, tip, and per-person totals.",
    benefit: "See subtotal, tax, tip, total, and each person's share.",
    icon: ReceiptText,
    accent: "teal",
    lastReviewed: "July 10, 2026",
    related: ["paycheck-calculator", "hourly-wage-calculator", "road-trip-gas-calculator"],
    howItWorks: ["Enter bill subtotal, tax rate, tip percentage, and number of people.", "Choose whether tip is calculated before or after tax.", "The tool splits the total evenly."],
    example: "A $60 bill with 8% tax and 20% pre-tax tip totals $76.80, or $19.20 each for four people.",
    notes: ["Local taxes and service charges vary. Check your receipt before paying."],
    faqs: [
      { question: "Should tip be before or after tax?", answer: "Many people tip on the pre-tax amount, but the tool supports both." },
      { question: "Can it split unevenly?", answer: "The MVP supports even splits only." },
    ],
  },
  {
    slug: "internet-quality-checker",
    title: "Internet Quality Checker",
    shortTitle: "Internet Quality",
    category: "Weather and Internet",
    description: "Classify a connection from speed, ping, jitter, packet loss, and usage needs.",
    benefit: "Understand whether a connection fits streaming, calls, gaming, or remote work.",
    icon: Router,
    accent: "indigo",
    lastReviewed: "July 10, 2026",
    related: ["us-time-zone-planner", "weather-what-to-wear", "package-tracking"],
    howItWorks: ["Enter measured download/upload speed and connection quality values.", "Choose the primary use case.", "The result scores the connection and names likely bottlenecks."],
    example: "25 Mbps down, 5 Mbps up, and 30 ms ping is usually fine for HD streaming and video calls.",
    notes: ["This does not run an actual speed test. Use measured values from your provider or a speed-test service."],
    faqs: [
      { question: "Why ask for ping and jitter?", answer: "Video calls and games can feel bad even when download speed is high." },
      { question: "Does this measure my internet?", answer: "No. It classifies values you enter." },
    ],
  },
  {
    slug: "us-time-zone-planner",
    title: "U.S. Time Zone Planner",
    shortTitle: "Time Zone Planner",
    category: "Travel and Time",
    description: "Compare local times across common U.S. time zones and plan a good meeting window.",
    benefit: "Convert time between U.S. locations with named time zones.",
    icon: Clock,
    accent: "violet",
    lastReviewed: "July 10, 2026",
    related: ["road-trip-gas-calculator", "weather-what-to-wear", "internet-quality-checker"],
    howItWorks: ["Select a source time zone, time, and destination time zone.", "The browser converts using IANA time-zone rules.", "The result flags whether the destination time is within typical working hours."],
    example: "9:00 AM in Los Angeles is 12:00 PM in New York for most dates.",
    notes: ["Daylight saving rules can vary. Confirm important meetings on your calendar."],
    faqs: [
      { question: "Does it handle daylight saving time?", answer: "Yes, it uses browser time-zone rules for the selected date." },
      { question: "Can I compare more than two zones?", answer: "The MVP compares two zones." },
    ],
  },
  {
    slug: "hourly-wage-calculator",
    title: "Hourly Wage Calculator",
    shortTitle: "Hourly Wage",
    category: "Money and Work",
    description: "Convert hourly pay and weekly hours into weekly, monthly, and annual estimates.",
    benefit: "Estimate income from hourly rate, weekly hours, and overtime.",
    icon: Calculator,
    accent: "green",
    lastReviewed: "July 10, 2026",
    related: ["paycheck-calculator", "tip-tax-bill-split", "road-trip-gas-calculator"],
    howItWorks: ["Enter hourly rate and weekly hours.", "Overtime hours use a 1.5x multiplier.", "The calculator estimates weekly, monthly, and yearly gross pay."],
    example: "$20/hour for 40 hours is $800 weekly and about $41,600 yearly before taxes.",
    notes: ["This estimates gross pay before taxes and deductions."],
    faqs: [
      { question: "Does it include taxes?", answer: "No. Use the paycheck calculator for estimated deductions." },
      { question: "How is monthly pay estimated?", answer: "Annual gross pay is divided by 12." },
    ],
  },
  {
    slug: "food-expiration-checker",
    title: "Food Storage and Expiration Checker",
    shortTitle: "Food Expiration",
    category: "Home and Food",
    description: "Check general refrigerator, freezer, and pantry storage times for common foods.",
    benefit: "Look up common food storage guidance with safety warnings.",
    icon: Beef,
    accent: "amber",
    lastReviewed: "July 10, 2026",
    related: ["recipe-substitute-finder", "weather-what-to-wear", "tip-tax-bill-split"],
    howItWorks: ["Search for a food item or alias.", "Choose how it was stored and when it was stored.", "The checker compares elapsed days with a conservative guidance range."],
    example: "Cooked chicken in the refrigerator is commonly kept 3 to 4 days.",
    notes: ["When in doubt, throw it out.", "Check active recalls separately.", "Do not rely only on sell-by dates."],
    faqs: [
      { question: "Can this tell if food is safe by smell?", answer: "No. It gives general storage guidance only." },
      { question: "What if food looks spoiled before the date?", answer: "Do not eat food that smells, looks, or feels unsafe." },
    ],
  },
  {
    slug: "recipe-substitute-finder",
    title: "Recipe Ingredient Substitute Finder",
    shortTitle: "Recipe Substitute",
    category: "Home and Food",
    description: "Find practical substitutes for missing cooking and baking ingredients.",
    benefit: "Get replacement ratios and notes for common ingredient swaps.",
    icon: Utensils,
    accent: "rose",
    lastReviewed: "July 10, 2026",
    related: ["food-expiration-checker", "tip-tax-bill-split", "weather-what-to-wear"],
    howItWorks: ["Search for an ingredient.", "Enter the required quantity and unit.", "The tool ranks substitutes and scales ratios when possible."],
    example: "For 1 cup buttermilk, use 1 cup milk plus 1 tablespoon lemon juice or vinegar.",
    notes: ["Substitutes are not identical, especially in baking where chemistry affects structure."],
    faqs: [
      { question: "Will a substitute taste the same?", answer: "No. The result lists likely flavor and texture effects." },
      { question: "Why are baking warnings stronger?", answer: "Baking depends on structure, moisture, fat, acid, and leavening balance." },
    ],
  },
];

export const toolMap = Object.fromEntries(tools.map((tool) => [tool.slug, tool])) as Record<ToolSlug, Tool>;

export const publicRoutes = [
  "",
  ...tools.map((tool) => tool.slug),
  "about",
  "contact",
  "privacy-policy",
  "terms",
  "disclaimer",
];
