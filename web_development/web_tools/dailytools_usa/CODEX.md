Bhai, neeche **complete Codex-ready PRD** hai. Project ke liye Next.js App Router suitable hai because it provides file-based routing, layouts, and server/client components. Vercel custom domain connect kar sakta hai through project Domain settings and registrar DNS configuration. ([Next.js][1])

SEO mein har tool ka separate URL, descriptive content, internal links, sitemap, metadata, and helpful user-first content rakha gaya hai. Google bhi clear site structure, crawlable links, useful content, and valid structured data recommend karta hai—lekin ranking guarantee nahi hoti. ([Google for Developers][2])

# PRODUCT REQUIREMENTS DOCUMENT

## Project Name

**DailyTools USA**

### Working Tagline

**Fast, free tools for everyday American life.**

### Suggested Domain Ideas

Domain availability must be checked before purchase.

* dailytoolsusa.com
* everydaytoolsusa.com
* quickusetools.com
* simpleusatools.com
* dailyhelpertools.com
* usadailytools.com
* everydayutility.com

Use a `.com` domain wherever possible.

---

# 1. Product Summary

DailyTools USA will be a modern utility website targeting users in the United States.

The website will contain ten independent tools. Every tool will have its own SEO-friendly page, URL, title, description, calculator interface, result section, explanatory content, FAQs, related tools, and disclaimer.

The site must be:

* Mobile-first
* Fast-loading
* Easy to understand
* Designed for a U.S. audience
* Accessible
* Search-engine friendly
* Ready for future Google AdSense integration
* Deployable on Vercel
* Easy to maintain
* Built without requiring user accounts

The website should feel like a reliable American utility product—not like a generic blog, unfinished template, or AI-generated landing page.

---

# 2. Main Product Goal

Help users complete common daily calculations and checks within 10–30 seconds.

The user should be able to:

1. Open a tool page.
2. Understand its purpose immediately.
3. Enter minimal information.
4. Receive an instant result.
5. Copy, share, reset, or modify the result.
6. Discover another relevant tool.

---

# 3. Target Audience

## Primary Audience

People living in the United States, including:

* Hourly workers
* Salaried employees
* Students
* Travelers
* Remote workers
* Restaurant customers
* Families
* Home cooks
* Online shoppers
* Delivery customers
* Budget-conscious users
* People planning road trips

## Geographic Focus

* United States
* All 50 states
* Washington, D.C.
* Major U.S. cities and time zones

## Language

Primary language:

* U.S. English

Use American terminology:

* ZIP code, not postal code
* Gas, not petrol
* Miles, not kilometers
* Fahrenheit, not Celsius by default
* Dollars, not rupees
* Paycheck, not salary slip
* Cell phone, not mobile number
* Vacation, not holiday
* Apartment, not flat

---

# 4. Product Scope

## Main Routes

The project must contain these public routes:

```text
/
 /weather-what-to-wear
 /paycheck-calculator
 /package-tracking
 /road-trip-gas-calculator
 /tip-tax-bill-split
 /internet-quality-checker
 /us-time-zone-planner
 /hourly-wage-calculator
 /food-expiration-checker
 /recipe-substitute-finder
 /about
 /contact
 /privacy-policy
 /terms
 /disclaimer
```

## Optional Future Routes

```text
/blog
/guides
/state-paycheck-calculators
/hourly-wage-examples
```

The future routes are not required in the first MVP.

---

# 5. Recommended Technology Stack

## Core Stack

* Latest stable Next.js
* App Router
* TypeScript
* React
* Tailwind CSS
* Vercel deployment

## UI Components

Use:

* shadcn/ui or accessible Radix-based components
* Lucide React icons
* CSS variables for themes
* Native HTML controls where practical

## Form Handling

* React Hook Form
* Zod validation

## Utility Libraries

* `date-fns`
* `date-fns-tz`, when necessary
* `clsx`
* `tailwind-merge`

Use native `Intl.DateTimeFormat`, `Intl.NumberFormat`, and browser APIs wherever possible.

## Analytics

Prepare optional support for:

* Google Analytics 4
* Google Search Console
* Vercel Analytics

Analytics must remain disabled until environment variables are added.

## Testing

* Vitest
* React Testing Library
* Playwright for essential user flows

## Code Quality

* ESLint
* Prettier
* TypeScript strict mode
* No TypeScript `any` unless justified
* No unresolved console errors
* No broken links

---

# 6. Product Architecture

## Rendering Strategy

Use server components by default.

Use client components only for:

* Calculator forms
* Interactive results
* Copy buttons
* Share buttons
* Tabs
* Theme controls
* User input
* API-dependent live results

Static explanatory content should be server-rendered for performance and SEO.

## Data Strategy

Store reusable static data in version-controlled files:

```text
/data
  us-states.ts
  sales-tax-data.ts
  time-zones.ts
  carriers.ts
  food-storage-data.ts
  ingredient-substitutes.ts
  clothing-rules.ts
  internet-quality-rules.ts
```

External data such as weather should be accessed through an API adapter.

Do not directly scatter API calls across components.

Use:

```text
/lib/services/weather-provider.ts
/lib/services/geocoding-provider.ts
```

This allows the provider to be changed later.

---

# 7. Recommended Folder Structure

```text
dailytools-usa/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── sitemap.ts
│   ├── robots.ts
│   ├── manifest.ts
│   ├── not-found.tsx
│   ├── error.tsx
│   │
│   ├── weather-what-to-wear/
│   │   └── page.tsx
│   ├── paycheck-calculator/
│   │   └── page.tsx
│   ├── package-tracking/
│   │   └── page.tsx
│   ├── road-trip-gas-calculator/
│   │   └── page.tsx
│   ├── tip-tax-bill-split/
│   │   └── page.tsx
│   ├── internet-quality-checker/
│   │   └── page.tsx
│   ├── us-time-zone-planner/
│   │   └── page.tsx
│   ├── hourly-wage-calculator/
│   │   └── page.tsx
│   ├── food-expiration-checker/
│   │   └── page.tsx
│   ├── recipe-substitute-finder/
│   │   └── page.tsx
│   │
│   ├── about/
│   ├── contact/
│   ├── privacy-policy/
│   ├── terms/
│   └── disclaimer/
│
├── components/
│   ├── layout/
│   │   ├── site-header.tsx
│   │   ├── mobile-menu.tsx
│   │   ├── site-footer.tsx
│   │   └── breadcrumb.tsx
│   ├── tools/
│   │   ├── tool-shell.tsx
│   │   ├── calculator-card.tsx
│   │   ├── result-card.tsx
│   │   ├── input-field.tsx
│   │   ├── result-metric.tsx
│   │   ├── share-result.tsx
│   │   ├── related-tools.tsx
│   │   ├── faq-section.tsx
│   │   └── disclaimer-box.tsx
│   ├── ads/
│   │   └── ad-placeholder.tsx
│   └── ui/
│
├── features/
│   ├── weather/
│   ├── paycheck/
│   ├── tracking/
│   ├── road-trip/
│   ├── bill-split/
│   ├── internet-quality/
│   ├── time-zone/
│   ├── hourly-wage/
│   ├── food-expiration/
│   └── recipe-substitute/
│
├── data/
├── lib/
│   ├── calculations/
│   ├── services/
│   ├── validation/
│   ├── analytics/
│   ├── seo/
│   └── utils/
│
├── public/
│   ├── icons/
│   ├── logo/
│   ├── og/
│   └── illustrations/
│
├── tests/
├── .env.example
├── README.md
└── package.json
```

---

# 8. Brand and Visual Direction

## Brand Personality

The brand should feel:

* Useful
* Trustworthy
* Friendly
* Modern
* Calm
* Clear
* Efficient
* American without being overly patriotic

Do not use excessive American flags, eagles, red-white-blue gradients, or government-style imagery.

## Visual Style

Use a modern SaaS and consumer-finance inspired interface.

The design should include:

* Large readable headings
* Clean white or very light backgrounds
* Soft borders
* Rounded cards
* Subtle shadows
* Spacious layouts
* Clear result hierarchy
* Limited animations
* Friendly icons
* Strong mobile usability

## Color Palette

### Light Theme

```text
Page background: #F6F8FB
Card background: #FFFFFF
Primary text: #0F172A
Secondary text: #475569
Muted text: #64748B
Primary brand: #2563EB
Primary hover: #1D4ED8
Success: #15803D
Warning: #B45309
Error: #B91C1C
Border: #E2E8F0
Soft blue surface: #EFF6FF
```

### Optional Accent Colors by Tool

Each tool may have a subtle accent while retaining the main brand:

* Weather: Sky blue
* Paycheck: Emerald
* Package tracking: Purple
* Road trip: Orange
* Bill split: Teal
* Internet: Indigo
* Time zones: Violet
* Hourly wage: Green
* Food expiration: Amber
* Recipe substitute: Rose

Do not make every page appear to belong to a different website.

## Typography

Use:

* Geist, Inter, or another clean sans-serif font
* Maximum two font families
* Font loading through Next.js font optimization

Recommended sizes:

```text
Homepage H1: 48–64px desktop, 36–42px mobile
Tool page H1: 36–48px desktop, 30–36px mobile
H2: 28–34px desktop, 24–28px mobile
Body: 16–18px
Labels: 14–16px
Result number: 32–48px
```

## Spacing

Use an 8-point spacing system.

Common spacing values:

```text
4, 8, 12, 16, 24, 32, 48, 64, 80
```

## Border Radius

```text
Inputs: 10px
Buttons: 10px
Cards: 16px
Feature cards: 18–20px
Pills: 999px
```

---

# 9. Global Website Layout

## Header

Desktop header:

* Logo on left
* Tools dropdown
* “All Tools” link
* About link
* Search icon or tool search
* Optional dark-mode toggle

Mobile header:

* Logo
* Menu button
* Slide-down or drawer navigation

Header should become compact and slightly translucent when scrolling.

## Footer

Footer sections:

* Popular Tools
* Money Tools
* Travel Tools
* Everyday Tools
* Company
* Legal

Footer bottom:

```text
© [Current Year] DailyTools USA. All rights reserved.
Results are estimates and should not replace professional advice.
```

## Breadcrumbs

Every tool page should display:

```text
Home > Tools > Tool Name
```

## Related Tools

Display three relevant tools near the bottom of every page.

Example:

Paycheck Calculator related tools:

* Hourly Wage Calculator
* Tip and Bill Split Calculator
* Road Trip Gas Calculator

---

# 10. Homepage Requirements

## Homepage Goal

Introduce the brand and help users find a tool in under five seconds.

## Homepage Sections

### 10.1 Header

Use the global navigation.

### 10.2 Hero Section

Headline:

**Everyday answers, without the complicated math.**

Supporting text:

**Free calculators and quick tools built for work, travel, money, food, weather, and daily life in the United States.**

Primary CTA:

**Explore All Tools**

Secondary CTA:

**Try the Paycheck Calculator**

Add a compact search field:

```text
What do you need help with?
```

Search suggestions:

* Calculate my paycheck
* Split a restaurant bill
* Track a package
* Estimate gas cost
* Check food storage time

### 10.3 Popular Tools Grid

Display all ten tools as cards.

Each card should include:

* Icon
* Tool title
* One-line benefit
* Category tag
* Arrow icon

### 10.4 Why Use DailyTools USA

Three features:

* Fast and easy
* No account required
* Designed for U.S. users

### 10.5 Category Sections

Categories:

* Money and Work
* Travel and Time
* Home and Food
* Weather and Internet

### 10.6 Trust Section

Show:

* Clear calculation explanations
* Privacy-first design
* Updated data labels
* No personal data sold message

Do not claim government approval, guaranteed accuracy, or professional certification.

### 10.7 Final CTA

Headline:

**Pick a tool and get your answer in seconds.**

Button:

**View All Tools**

---

# 11. Shared Tool Page Template

Every tool page should follow this sequence.

## Above the Fold

1. Breadcrumb
2. Category badge
3. H1 title
4. One-sentence explanation
5. “Last reviewed” or “Data updated” label when relevant
6. Calculator or checker card
7. Result card

## Below the Tool

1. How it works
2. Example calculation
3. Important notes
4. Frequently asked questions
5. Related tools
6. Disclaimer
7. Optional advertisement slot

## Desktop Layout

Use a two-column layout when suitable:

```text
Left: Input calculator
Right: Results
```

## Mobile Layout

Stack inputs and results vertically.

Result should appear immediately below the submit button.

## Shared Actions

Every tool should support appropriate actions:

* Calculate
* Reset
* Copy result
* Share
* Print where useful

Use the Web Share API when supported, with clipboard fallback.

## URL State

Non-sensitive calculator inputs may optionally be encoded in query parameters so users can share a calculation.

Never place sensitive personal details in URLs.

---

# 12. TOOL 1 — Weather and What to Wear

## Route

```text
/weather-what-to-wear
```

## Page Title

**Tomorrow’s Weather and What to Wear**

## Main Goal

Show tomorrow’s weather and translate it into simple clothing and activity recommendations.

## Inputs

* ZIP code or city
* Optional time of day:

  * Morning
  * Afternoon
  * Evening
  * Full day
* Temperature unit:

  * Fahrenheit default
  * Celsius optional

## Results

Display:

* Location
* Tomorrow’s date
* High temperature
* Low temperature
* Feels-like temperature
* Rain probability
* Wind speed
* Humidity
* Weather condition
* Clothing recommendation
* Umbrella recommendation
* Sunscreen recommendation
* Outdoor activity suggestion

## Clothing Rules

Example logic:

```text
Below 20°F:
Heavy winter coat, insulated gloves, warm hat and layered clothing.

20–39°F:
Winter coat, sweater and warm pants.

40–54°F:
Medium jacket or layered sweatshirt.

55–64°F:
Light jacket or sweater.

65–74°F:
T-shirt or light long-sleeve top.

75–84°F:
Light breathable clothing.

85°F and above:
Loose lightweight clothing, water and sun protection.
```

Additional rules:

* Rain probability above configured threshold: recommend umbrella.
* Strong wind: recommend wind-resistant outer layer.
* High UV: recommend sunscreen, hat and sunglasses.
* Snow or freezing rain: show safety warning.
* Large morning-evening temperature difference: recommend layers.

## UI Requirements

Results should have a visual outfit checklist:

* Top
* Outer layer
* Bottom
* Shoes
* Accessories

Use weather icons and a horizontal day timeline.

## API Handling

* Use a weather provider abstraction.
* Store API keys only in server environment variables.
* Never expose secret keys to client JavaScript.
* Cache results for a reasonable duration.
* Handle invalid ZIP codes and API failures.
* Provide a retry button.
* Do not show invented weather data.

## Error States

* Location not found
* Weather unavailable
* Network timeout
* Invalid ZIP code
* API request limit reached

## SEO

Title:

```text
Tomorrow’s Weather and What to Wear | DailyTools USA
```

Meta description:

```text
Check tomorrow’s weather and get simple clothing, umbrella and outdoor recommendations for your U.S. city or ZIP code.
```

---

# 13. TOOL 2 — USA Paycheck Calculator

## Route

```text
/paycheck-calculator
```

## Page Title

**USA Paycheck Calculator**

## Main Goal

Estimate gross pay, common payroll deductions, and approximate take-home pay.

## Important Product Rule

This page must clearly state that results are estimates and not tax, payroll, legal, or financial advice.

Do not claim exact tax accuracy unless verified tax tables and calculation rules have been implemented and reviewed.

## Inputs

* Pay type:

  * Hourly
  * Annual salary
* Hourly rate or annual salary
* Hours worked per week
* Overtime hours
* Pay frequency:

  * Weekly
  * Biweekly
  * Semimonthly
  * Monthly
* State
* Filing status
* Optional pre-tax deduction
* Optional post-tax deduction
* Optional additional withholding

## MVP Calculation Output

* Gross pay
* Estimated federal withholding
* Estimated Social Security contribution
* Estimated Medicare contribution
* Estimated state withholding
* Pre-tax deductions
* Post-tax deductions
* Estimated take-home pay
* Estimated annual take-home
* Effective deduction percentage

## Calculation Architecture

Create separate modules:

```text
calculateGrossPay()
calculateOvertimePay()
calculateFicaEstimate()
calculateFederalWithholdingEstimate()
calculateStateWithholdingEstimate()
calculateNetPay()
```

Tax configuration must be stored outside UI components.

Example:

```text
/data/tax/2026/federal.ts
/data/tax/2026/states/california.ts
/data/tax/2026/states/texas.ts
```

Include a visible tax-year label.

## Accuracy Gate

Before production launch:

* Verify federal tax brackets against official sources.
* Verify FICA limits and rates.
* Verify state rules.
* Record the source and reviewed date.
* Add automated tests for known examples.
* Never silently reuse old tax data for a new year.

## UI Requirements

Display a paycheck breakdown as:

* Main net-pay number
* Horizontal deduction breakdown
* Dollar values
* Percentages
* Gross-to-net explanation

Do not make the chart necessary to understand the result.

## SEO

Title:

```text
Free USA Paycheck Calculator | Estimate Take-Home Pay
```

Meta description:

```text
Estimate your weekly, biweekly or monthly paycheck, common deductions and take-home pay in the United States.
```

---

# 14. TOOL 3 — Package Tracking Checker

## Route

```text
/package-tracking
```

## Page Title

**Package Tracking Checker**

## Main Goal

Detect the likely shipping carrier from a tracking number and direct users safely to the official tracking page.

## MVP Scope

The first version should not promise real-time tracking inside DailyTools USA unless an authorized tracking API is configured.

The MVP should:

1. Accept a tracking number.
2. Normalize spaces and hyphens.
3. Detect possible carrier formats.
4. Show likely carrier.
5. Provide an official tracking button.
6. Warn when multiple carriers match.
7. Never invent delivery status.

## Supported Carriers

Initial carriers:

* USPS
* UPS
* FedEx
* DHL
* Amazon Logistics

## Inputs

* Tracking number

## Results

* Detected carrier
* Confidence:

  * High
  * Possible match
  * Unknown
* Masked tracking number
* Official tracking button
* Copy number button
* Common status explanation

## Security

* Never redirect to untrusted tracking domains.
* Maintain an allowlist of official carrier domains.
* Escape all user-entered values.
* Do not render user input as HTML.
* Do not store tracking numbers in analytics.
* Do not place complete tracking numbers in page URLs.

## Unknown Carrier State

Message:

```text
We could not confidently identify this carrier. Check the shipping confirmation email or try the tracking number on the merchant’s website.
```

## SEO

Title:

```text
Package Tracking Number Checker | USPS, UPS, FedEx and DHL
```

Meta description:

```text
Enter a tracking number to identify the likely carrier and continue safely to its official tracking page.
```

---

# 15. TOOL 4 — Road Trip Gas Cost Calculator

## Route

```text
/road-trip-gas-calculator
```

## Page Title

**Road Trip Gas Cost Calculator**

## Goal

Estimate fuel cost for a U.S. road trip.

## Inputs

* Trip distance in miles
* Vehicle fuel economy in MPG
* Gas price per gallon
* One-way or round trip
* Number of travelers
* Optional toll cost
* Optional parking cost
* Optional additional driving percentage

## Calculations

```text
Adjusted Distance =
Base Distance × Trip Multiplier × (1 + Extra Driving Percentage)

Gallons Needed =
Adjusted Distance ÷ MPG

Fuel Cost =
Gallons Needed × Price Per Gallon

Total Trip Cost =
Fuel Cost + Tolls + Parking

Cost Per Person =
Total Trip Cost ÷ Number of Travelers
```

## Results

* Total distance
* Estimated gallons
* Fuel cost
* Tolls
* Parking
* Total trip cost
* Cost per person
* Estimated refill count

## Validation

* Distance must be greater than zero.
* MPG must be greater than zero.
* Gas price must be positive.
* Travelers must be at least one.
* Reject unrealistic infinite or excessively large input values.

## UI

Include quick presets:

* Small car: 32 MPG
* SUV: 24 MPG
* Pickup: 19 MPG
* Hybrid: 48 MPG

Clearly state that presets are examples, not exact vehicle ratings.

## SEO

Title:

```text
Road Trip Gas Cost Calculator | Fuel Cost by Miles and MPG
```

Meta description:

```text
Estimate road-trip fuel cost, gallons needed, round-trip expense and cost per traveler using miles, MPG and gas price.
```

---

# 16. TOOL 5 — Tip, Tax and Bill Split Calculator

## Route

```text
/tip-tax-bill-split
```

## Page Title

**Tip, Tax and Bill Split Calculator**

## Goal

Calculate restaurant tax, tip, total bill and individual shares.

## Inputs

* Bill subtotal
* Tax mode:

  * Enter tax rate
  * Enter tax amount
  * Bill already includes tax
* Tip percentage
* Tip calculation:

  * Before tax
  * After tax
* Number of people
* Rounding:

  * No rounding
  * Round each share up
  * Round total up
* Optional unequal split mode

## Quick Tip Buttons

* 15%
* 18%
* 20%
* 22%
* 25%
* Custom

## Calculations

```text
Tax Amount =
Subtotal × Tax Rate

Tip Base =
Subtotal or Subtotal + Tax, based on selected mode

Tip Amount =
Tip Base × Tip Percentage

Final Total =
Subtotal + Tax Amount + Tip Amount

Equal Share =
Final Total ÷ Number of People
```

## Unequal Split Mode

Allow users to add people and assign:

* Person name or label
* Individual order subtotal
* Shared item amount
* Shared tax
* Shared tip

Keep this mode optional because it increases complexity.

## Results

* Subtotal
* Tax
* Tip
* Final total
* Amount per person
* Rounded total
* Tip quality label

Do not judge or shame users for their chosen tip.

## SEO

Title:

```text
Tip, Tax and Bill Split Calculator
```

Meta description:

```text
Calculate restaurant tax, tip, total bill and each person’s share with an easy U.S. bill splitter.
```

---

# 17. TOOL 6 — Internet Quality Checker

## Route

```text
/internet-quality-checker
```

## Page Title

**Is My Internet Fast Enough?**

## MVP Goal

Let users enter existing speed-test results and receive clear recommendations for common activities.

This avoids expensive bandwidth usage during the first release.

## Inputs

* Download speed in Mbps
* Upload speed in Mbps
* Ping in milliseconds
* Number of simultaneous users or devices
* Connection type:

  * Fiber
  * Cable
  * DSL
  * Fixed wireless
  * Cellular
  * Satellite
  * Unknown

## Result Categories

Evaluate suitability for:

* Email and browsing
* HD video
* 4K video
* Video calls
* Online classes
* Competitive gaming
* Cloud backups
* Multiple-device household
* Remote work

## Result Format

Each activity receives:

* Great
* Good
* May struggle
* Not recommended

## Rule Engine

Create editable data rules:

```text
/data/internet-quality-rules.ts
```

Rules should consider:

* Download requirement
* Upload requirement
* Ping requirement
* Number of users
* Safety margin

Do not say that performance is guaranteed.

## Future Enhancement

Phase two may add an actual speed test using a suitable provider and infrastructure.

Do not create a fake speed animation or random result.

## SEO

Title:

```text
Is My Internet Fast Enough? Internet Quality Checker
```

Meta description:

```text
Enter your download speed, upload speed and ping to check whether your connection is suitable for streaming, gaming, calls and remote work.
```

---

# 18. TOOL 7 — U.S. Time-Zone Meeting Planner

## Route

```text
/us-time-zone-planner
```

## Page Title

**U.S. Time-Zone Meeting Planner**

## Goal

Help people schedule calls across U.S. time zones.

## Supported Zones

* Eastern
* Central
* Mountain
* Pacific
* Alaska
* Hawaii
* Arizona
* Atlantic, optional for U.S. territories

Use named IANA time zones internally.

Examples:

```text
America/New_York
America/Chicago
America/Denver
America/Los_Angeles
America/Anchorage
Pacific/Honolulu
America/Phoenix
```

## Inputs

* Organizer city or time zone
* Participant city or time zone
* Optional third location
* Proposed date
* Proposed start time
* Meeting duration
* Preferred working hours

## Results

* Local time for every participant
* Day and date for each participant
* Working-hour overlap
* Suggested meeting windows
* Daylight-saving handling
* Copyable meeting message

Example copied text:

```text
Proposed meeting:
10:00 AM Eastern
9:00 AM Central
8:00 AM Mountain
7:00 AM Pacific
```

## UX

Use a horizontal timeline on desktop.

Use stacked time-zone cards on mobile.

Highlight:

* Business hours
* Early morning
* Evening
* Next-day date changes

## Technical Requirement

Never hard-code time offsets.

Use actual named time-zone conversion so daylight-saving changes are handled correctly.

## SEO

Title:

```text
U.S. Time-Zone Meeting Planner | ET, CT, MT and PT
```

Meta description:

```text
Compare Eastern, Central, Mountain, Pacific, Alaska and Hawaii time zones and find a better meeting time.
```

---

# 19. TOOL 8 — Hourly Wage Calculator

## Route

```text
/hourly-wage-calculator
```

## Page Title

**Hourly Wage to Salary Calculator**

## Goal

Convert hourly pay into daily, weekly, biweekly, monthly and annual income.

## Inputs

* Hourly wage
* Regular hours per week
* Workdays per week
* Paid weeks per year
* Overtime hours per week
* Overtime multiplier
* Unpaid time off
* Optional annual bonus

## Calculations

```text
Regular Weekly Pay =
Hourly Wage × Regular Weekly Hours

Overtime Pay =
Hourly Wage × Overtime Multiplier × Overtime Hours

Total Weekly Pay =
Regular Weekly Pay + Overtime Pay

Annual Pay =
Total Weekly Pay × Paid Weeks + Annual Bonus

Monthly Average =
Annual Pay ÷ 12

Biweekly Average =
Annual Pay ÷ 26

Daily Pay =
Regular Weekly Pay ÷ Workdays Per Week
```

## Results

* Daily pay
* Weekly pay
* Biweekly pay
* Monthly pay
* Annual pay
* Overtime contribution
* Effective hourly pay
* Before-tax notice

## Quick Examples

Provide clickable wage presets:

* $15/hour
* $18/hour
* $20/hour
* $25/hour
* $30/hour
* $40/hour

## SEO Strategy

This page should support query parameters or internally generated examples, but avoid creating thousands of thin pages automatically.

Initial content examples:

* $15 an hour yearly
* $20 an hour monthly
* $25 an hour biweekly
* $30 an hour with overtime

## SEO

Title:

```text
Hourly Wage to Salary Calculator | Weekly, Monthly and Yearly Pay
```

Meta description:

```text
Convert an hourly wage into daily, weekly, biweekly, monthly and annual income, including optional overtime.
```

---

# 20. TOOL 9 — Food Expiration Checker

## Route

```text
/food-expiration-checker
```

## Page Title

**Food Storage and Expiration Checker**

## Goal

Provide conservative food-storage guidance from reviewed data.

## Important Safety Rule

This tool must not guarantee that food is safe.

Show a visible safety statement:

```text
Storage times are general guidance. When in doubt, throw it out. Never taste food to determine whether it is safe.
```

## Inputs

* Food item search
* Storage method:

  * Refrigerator
  * Freezer
  * Pantry
  * Counter
* Condition:

  * Opened
  * Unopened
  * Cooked
  * Raw
* Storage start date, optional

## Initial Food Categories

* Dairy
* Eggs
* Raw meat
* Cooked meat
* Seafood
* Leftovers
* Bread
* Rice and pasta
* Fruits
* Vegetables
* Condiments
* Prepared meals

## Results

* Recommended storage range
* Approximate discard date
* Storage instructions
* Freezing suitability
* Spoilage warning signs
* Safety note
* Source label
* Reviewed date

## Data Requirements

Every item must contain:

```ts
{
  id: string;
  name: string;
  aliases: string[];
  category: string;
  storageMethod: string;
  condition: string;
  minDays: number;
  maxDays: number;
  guidance: string;
  warning: string;
  sourceName: string;
  sourceUrl: string;
  reviewedAt: string;
}
```

## Search UX

Support aliases:

* Ground beef / hamburger meat
* Bell pepper / capsicum
* Scallion / green onion
* Soda / soft drink, where relevant

## Safety Boundaries

* Do not provide diagnosis.
* Do not override recalls.
* Do not tell users to consume food that smells, looks, or feels unsafe.
* Recommend checking active recalls separately.
* Do not rely only on printed sell-by dates.

## SEO

Title:

```text
Food Storage and Expiration Checker
```

Meta description:

```text
Check general refrigerator, freezer and pantry storage times for common foods and leftovers.
```

---

# 21. TOOL 10 — Recipe Substitute Finder

## Route

```text
/recipe-substitute-finder
```

## Page Title

**Recipe Ingredient Substitute Finder**

## Goal

Help home cooks replace a missing ingredient using common alternatives.

## Inputs

* Ingredient search
* Required quantity
* Unit
* Recipe type:

  * Baking
  * Cooking
  * Sauce
  * Dessert
  * Drink
* Dietary preference:

  * No preference
  * Vegan
  * Dairy-free
  * Egg-free
  * Gluten-free
  * Lower sugar

## Initial Ingredient Database

Include at least 50 common ingredients:

* Egg
* Butter
* Milk
* Heavy cream
* Buttermilk
* Sour cream
* Yogurt
* Baking powder
* Baking soda
* Cornstarch
* Flour
* Brown sugar
* White sugar
* Honey
* Maple syrup
* Lemon juice
* Vinegar
* Vanilla extract
* Tomato paste
* Soy sauce
* Worcestershire sauce
* Bread crumbs
* Vegetable oil
* Olive oil
* Garlic
* Onion
* Fresh herbs
* Chicken broth
* Beef broth
* Cocoa powder

## Results

Each substitute should include:

* Substitute name
* Replacement ratio
* Exact converted quantity
* Best use case
* Flavor effect
* Texture effect
* Dietary labels
* Confidence:

  * Best match
  * Good alternative
  * Emergency substitute

## Important Rule

Do not imply every substitution produces an identical result.

For baking, show a stronger warning because ingredient chemistry can affect structure.

## UI

Use ranked substitute cards.

Each card should have:

* Recommended badge
* Ratio
* “Works best for” label
* Dietary chips
* Expandable details

## SEO

Title:

```text
Recipe Ingredient Substitute Finder
```

Meta description:

```text
Find practical substitutes for missing cooking and baking ingredients, with replacement ratios and dietary options.
```

---

# 22. Search Engine Optimization Requirements

## Unique Metadata

Every page must have:

* Unique title
* Unique meta description
* Canonical URL
* Open Graph title
* Open Graph description
* Open Graph image
* Twitter card metadata

## Sitemap

Generate a sitemap using Next.js:

```text
/sitemap.xml
```

Include all public pages.

Exclude:

* Internal test pages
* Preview routes
* API endpoints
* Duplicate pages

## Robots

Create:

```text
/robots.txt
```

Allow public pages.

Reference the sitemap.

## Structured Data

Use valid JSON-LD where appropriate:

* `WebSite`
* `Organization`
* `BreadcrumbList`
* `WebApplication`
* `FAQPage` only when visible FAQs are actually present

Do not add fake ratings, fake reviews, or fake authors.

## Internal Linking

Every tool page must link to:

* Homepage
* Its category
* Three related tools
* One relevant explanation page when available

## Content Quality

Every tool page needs original explanatory content.

Avoid:

* Keyword stuffing
* Repeating the same paragraphs
* Automatically generated nonsense
* Hidden text
* Fake location pages
* Thousands of nearly identical pages
* Claims of guaranteed savings or accuracy

## Indexable Content

Calculator results may be client-side, but the page’s purpose, instructions, formula explanation, examples, and FAQs must be present in server-rendered HTML.

---

# 23. Accessibility Requirements

Target WCAG 2.2 AA practices.

Required:

* Full keyboard navigation
* Visible focus states
* Proper form labels
* Error messages connected with `aria-describedby`
* Color contrast
* No information conveyed only by color
* Minimum practical tap target around 44×44px
* Reduced-motion support
* Screen-reader-friendly result announcements
* Semantic headings
* Logical tab order
* Accessible dialogs and dropdowns

Use:

```html
aria-live="polite"
```

for calculator results where appropriate.

Do not automatically move focus unexpectedly.

---

# 24. Responsive Design Requirements

## Mobile

Primary design width:

```text
320px–767px
```

Requirements:

* Single-column calculator
* Full-width buttons
* Inputs at least 44px high
* Sticky calculate button only when it does not cover content
* No horizontal overflow
* No tiny charts
* Results positioned immediately after calculation

## Tablet

```text
768px–1023px
```

Use wider cards and selective two-column layouts.

## Desktop

```text
1024px and above
```

Use maximum content width around:

```text
1180px–1280px
```

Do not stretch text lines across the full screen.

---

# 25. Performance Requirements

Performance targets should aim for:

* LCP at or below 2.5 seconds
* INP at or below 200 milliseconds
* CLS at or below 0.1

These are Google’s current recommended “good” Core Web Vitals thresholds. ([web.dev][3])

Implementation rules:

* Minimize client JavaScript.
* Lazy-load non-critical components.
* Avoid heavy animation libraries.
* Optimize icons and images.
* Reserve space for ads and images.
* Use server rendering for static content.
* Use dynamic imports for heavy interactive features.
* Avoid render-blocking third-party scripts.
* Prevent layout shifts when result cards appear.
* Use skeletons only for genuinely loading content.
* Do not display fake loading animations for local calculations.

---

# 26. Privacy and Security

## Data Collection

The MVP must not require:

* Login
* Name
* Email
* Phone number
* Home address
* Social Security number
* Employer information
* Bank details

## Analytics Privacy

Do not send these values to analytics:

* Tracking numbers
* Exact salary values
* Exact paycheck input
* Food storage dates
* User-entered personal names

Analytics events should contain general event names only.

Example:

```text
tool_calculated
tool_reset
result_copied
related_tool_clicked
```

## Security Rules

* Validate all inputs with Zod.
* Escape user-generated values.
* Add rate limiting to external API routes.
* Keep secrets server-side.
* Add secure HTTP headers.
* Use HTTPS.
* Do not use `dangerouslySetInnerHTML` for user content.
* Add dependency scanning.
* Add error boundaries.
* Avoid open redirects.
* Use official allowlisted tracking URLs.

---

# 27. Advertisement Strategy

Prepare advertisement placeholders, but do not place real ads in development.

Potential placements:

1. Below calculator result
2. Between explanation and FAQs
3. Desktop sidebar
4. After related tools

Rules:

* Ads must not resemble calculator buttons.
* Ads must not cause layout shift.
* Do not place ads between an input and its calculate button.
* Do not place ads over results.
* Reserve fixed space before ad scripts load.
* Keep the first user experience focused on completing the task.

Create a reusable component:

```tsx
<AdPlaceholder slot="tool-result-bottom" />
```

Keep it disabled using an environment flag:

```text
NEXT_PUBLIC_ADS_ENABLED=false
```

---

# 28. Analytics Events

Track privacy-safe product usage.

Recommended events:

```text
homepage_tool_search
tool_card_clicked
tool_calculated
tool_reset
result_copied
result_shared
faq_opened
related_tool_clicked
external_carrier_clicked
weather_lookup_success
weather_lookup_failed
```

Do not include raw user values in event properties.

Allowed properties:

* Tool slug
* Device type
* Result category
* Error category
* Carrier type
* General connection quality
* General weather category

---

# 29. Error Handling

## Global Errors

Build:

* `error.tsx`
* `not-found.tsx`
* API error responses
* User-friendly retry states

## Error Message Style

Bad:

```text
Error 500
```

Better:

```text
We couldn’t complete that request. Check your information and try again.
```

## Local Calculator Errors

Display errors directly below the relevant field.

Examples:

* Enter a value greater than zero.
* Enter a valid ZIP code.
* Select at least one time zone.
* Number of people cannot be zero.
* We could not identify this tracking number.

Do not clear all valid user inputs when one field has an error.

---

# 30. Loading States

For local calculations:

* Results should appear instantly.
* Do not use an artificial spinner.

For API calculations:

* Disable duplicate submissions.
* Show a short loading label.
* Preserve input values.
* Use a skeleton result card.
* Provide retry after failure.

Example button states:

```text
Check Tomorrow’s Weather
Checking Weather...
Try Again
```

---

# 31. Empty States

Examples:

## Package Tracking

```text
Enter a tracking number to identify the likely carrier.
```

## Recipe Substitute

```text
Search for an ingredient such as egg, butter or buttermilk.
```

## Time Zone Planner

```text
Select two U.S. locations to compare local times.
```

Empty states should include helpful examples.

---

# 32. Reusable Component Requirements

## ToolShell

Props:

```ts
type ToolShellProps = {
  title: string;
  description: string;
  category: string;
  icon: ReactNode;
  children: ReactNode;
  relatedTools: RelatedTool[];
  lastReviewed?: string;
};
```

## CalculatorCard

Should support:

* Title
* Description
* Form content
* Submit action
* Reset action
* Loading state
* Error summary

## ResultCard

Should support:

* Main result
* Secondary metrics
* Success, warning or neutral state
* Copy action
* Share action
* Print action
* Disclaimer

## FAQSection

Use accessible accordion behavior.

## RelatedTools

Show exactly three or four related tools.

---

# 33. Content Tone

Use plain American English.

Tone should be:

* Direct
* Helpful
* Neutral
* Friendly
* Non-judgmental
* Not overly playful

Avoid:

* “Unlock your financial destiny”
* “Revolutionary AI-powered calculator”
* “Guaranteed accurate”
* “Best tool on the internet”
* “You will save thousands”
* Excessive emojis
* Fake urgency
* Fake customer counts

Preferred style:

```text
Enter your hourly rate and weekly hours to estimate your pay before taxes.
```

---

# 34. Legal Pages

## Privacy Policy

Explain:

* What analytics may be collected
* What calculator data is not stored
* Third-party providers
* Cookies
* Advertising, when activated
* Contact method
* User rights

## Terms

Cover:

* Informational use
* No warranties
* User responsibility
* External links
* Service changes
* Prohibited misuse

## Disclaimer

Separate sections:

* Financial and tax disclaimer
* Weather disclaimer
* Food-safety disclaimer
* Internet-performance disclaimer
* Tracking disclaimer
* Recipe substitution disclaimer

---

# 35. Testing Requirements

## Unit Tests

Test calculation functions for:

* Zero values
* Decimal values
* Invalid values
* Large values
* Rounding
* Overtime
* One traveler
* Multiple travelers
* Different tip modes
* Time-zone conversion
* Storage date calculations

## Component Tests

Test:

* Form validation
* Result rendering
* Reset functionality
* Accessible labels
* Copy button
* Error messages
* Loading state

## End-to-End Tests

Required Playwright flows:

1. Open homepage and navigate to a tool.
2. Calculate hourly wage.
3. Calculate road-trip cost.
4. Split a restaurant bill.
5. Compare two time zones.
6. Search for an ingredient substitute.
7. Test invalid ZIP code.
8. Test unknown tracking number.
9. Open and close mobile navigation.
10. Verify legal links.

## Cross-Browser Testing

Test current versions of:

* Chrome
* Edge
* Firefox
* Safari
* Mobile Safari
* Android Chrome

---

# 36. Acceptance Criteria

The MVP is accepted when:

1. Homepage and all ten tools are available at separate URLs.
2. Every page works on mobile, tablet and desktop.
3. Local calculators produce correct results for tested cases.
4. API errors do not crash the website.
5. No fake data is displayed.
6. Tracking numbers are not stored or exposed.
7. All pages have unique metadata.
8. Sitemap and robots files are generated.
9. Navigation and footer links work.
10. Forms are keyboard accessible.
11. All public pages have an H1.
12. Each calculator has instructions and FAQs.
13. Each page contains related-tool links.
14. Legal pages exist.
15. The application builds successfully.
16. TypeScript has no build errors.
17. ESLint passes.
18. Critical automated tests pass.
19. No horizontal scrolling occurs at 320px.
20. The site deploys successfully to Vercel.
21. A custom domain can be connected.
22. The README includes local setup and deployment instructions.
23. No API secret appears in client bundles.
24. Empty, loading, error and success states are implemented.
25. Ad placeholders do not create layout shift.

---

# 37. Environment Variables

Create `.env.example`:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME="DailyTools USA"

WEATHER_API_KEY=
WEATHER_API_BASE_URL=

NEXT_PUBLIC_GA_MEASUREMENT_ID=
NEXT_PUBLIC_VERCEL_ANALYTICS_ENABLED=false
NEXT_PUBLIC_ADS_ENABLED=false

CONTACT_EMAIL=
```

Never commit the real `.env.local` file.

---

# 38. README Requirements

README must include:

* Product overview
* Technology stack
* Prerequisites
* Installation
* Environment configuration
* Local development
* Test commands
* Production build
* Vercel deployment
* Custom domain instructions
* Data update process
* Tax data warning
* Food-safety data review process
* API provider replacement instructions
* Folder structure
* License information

Commands:

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

---

# 39. Development Phases

## Phase 1 — Project Foundation

Build:

* Next.js project
* TypeScript
* Tailwind
* Layout
* Header
* Footer
* Theme tokens
* Shared tool components
* Metadata utilities
* Sitemap
* Robots
* Legal page shells

## Phase 2 — Easy Local Calculators

Build first:

1. Hourly Wage Calculator
2. Road Trip Gas Calculator
3. Tip, Tax and Bill Split Calculator
4. Internet Quality Checker
5. U.S. Time-Zone Planner

## Phase 3 — Static Data Tools

Build:

6. Package Tracking Checker
7. Recipe Substitute Finder
8. Food Expiration Checker

## Phase 4 — External Data and Financial Tools

Build:

9. Weather and What to Wear
10. USA Paycheck Calculator

These tools require the strongest validation and data-review processes.

## Phase 5 — SEO and Content

Add:

* Unique metadata
* Explanatory sections
* Examples
* FAQs
* Internal links
* JSON-LD
* Open Graph images

## Phase 6 — Testing and Deployment

Complete:

* Unit tests
* E2E tests
* Accessibility checks
* Performance checks
* Vercel deployment
* Domain connection
* Search Console setup

---

# 40. Out of Scope for MVP

Do not build these in the first release:

* User accounts
* Saved calculation history
* Paid subscriptions
* Native mobile apps
* Live chat
* AI chatbot
* Automatic bank connections
* Payroll filing
* Tax return filing
* Real-time package status without an authorized API
* Real internet speed testing infrastructure
* User-generated food advice
* Community forums
* Thousands of auto-generated SEO pages
* Multiple languages
* Location tracking in the background

---

# 41. Future Features

After the MVP receives traffic, consider:

* Favorites
* Recently used tools
* PWA installation
* Dark mode
* Spanish localization
* State-specific tax pages
* Shareable calculation links
* Printable result reports
* Live gas price integration
* Actual speed-test infrastructure
* Authorized multi-carrier tracking API
* Email-free browser storage
* Weekly wage comparison pages
* Additional calculators
* Editorial guides

---

# 42. Final Codex Implementation Instructions

Build the complete production-quality application described in this PRD.

Follow these rules:

1. Use Next.js App Router, TypeScript and Tailwind CSS.
2. Create every specified route.
3. Use server components by default.
4. Use client components only where interaction is required.
5. Build reusable shared components instead of duplicating page code.
6. Use strict TypeScript.
7. Use accessible form controls.
8. Implement real deterministic calculations.
9. Never generate random results.
10. Never invent external API data.
11. Use adapters for weather and other external providers.
12. Show honest fallback and error states.
13. Store static datasets in typed data files.
14. Add validation using Zod.
15. Add automated unit tests for calculation functions.
16. Add Playwright tests for major user journeys.
17. Add SEO metadata and JSON-LD.
18. Add responsive desktop and mobile layouts.
19. Add privacy, terms and disclaimer pages.
20. Add a complete README.
21. Add `.env.example`.
22. Ensure `npm run build` succeeds.
23. Do not leave placeholder `TODO` sections in core functionality.
24. Do not use lorem ipsum.
25. Do not use fake reviews, statistics, ratings or testimonials.
26. Keep the visual design consistent across all pages.
27. Use U.S. English and U.S. units by default.
28. Format currency using `Intl.NumberFormat`.
29. Format dates and times using correct U.S. locales and named time zones.
30. Provide a final implementation summary listing completed pages, commands and environment variables.

Start by creating the project architecture and shared design system. Then implement the tools in the development-phase order specified above.

---

# 43. Definition of Done

The project is complete only when:

* The application runs locally.
* The production build succeeds.
* Ten tools work on separate pages.
* Responsive design is complete.
* Input validation is complete.
* Error states are complete.
* Basic automated tests are complete.
* SEO metadata is complete.
* Legal pages are complete.
* Deployment documentation is complete.
* No fake calculation or external data is shown.
* The project is ready to push to GitHub and deploy on Vercel.

Is block ko project ke root mein **`PRD.md`** ya **`CODEX.md`** naam se save karo. Phir VS Code Codex ko command do: **“Read CODEX.md completely and implement the project phase by phase. Do not skip acceptance criteria.”**

[1]: https://nextjs.org/docs/app "Next.js Docs: App Router | Next.js"
[2]: https://developers.google.com/search/docs/fundamentals/seo-starter-guide "SEO Starter Guide: The Basics | Google Search Central  |  Documentation  |  Google for Developers"
[3]: https://web.dev/articles/vitals "Web Vitals  |  Articles  |  web.dev"
