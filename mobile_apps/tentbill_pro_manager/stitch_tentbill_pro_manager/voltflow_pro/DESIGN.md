# Design System Document

## 1. Overview & Creative North Star: "The Luminous Ledger"
Traditional utility apps often feel clinical and bureaucratic—a sea of data tables and rigid grids. This design system rejects that "utility-first" aesthetic in favor of **"The Luminous Ledger."** 

The Creative North Star for this system is a high-end editorial experience that treats electricity management with the same sophistication as a premium fintech or lifestyle brand. We achieve this through **Organic Precision**: a balance of structured data and soft, atmospheric depth. By utilizing intentional asymmetry, breathing room (negative space), and overlapping "frosted" layers, we transform mundane billing into a tactile, premium narrative. The goal is to make the user feel in total control of their energy "flow" rather than burdened by their consumption.

---

## 2. Colors: Tonal Architecture
The palette centers on the authoritative `primary` (#3525cd) and the growth-oriented `secondary` (#006e2f), anchored by a sophisticated neutral foundation.

### The "No-Line" Rule
To maintain an elite editorial feel, **1px solid borders are strictly prohibited** for sectioning or containment. Boundaries must be defined solely through:
- **Background Color Shifts:** Placing a `surface_container_low` element against a `surface` background.
- **Tonal Transitions:** Using subtle contrast between nested containers to imply structure.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers—like stacked sheets of fine paper. 
- **Base Layer:** `surface` (#f8f9fa) or `background` (#f8f9fa).
- **Secondary Narrative Layer:** `surface_container_low` for large content areas.
- **Focused Action Layer:** `surface_container_lowest` (#ffffff) for primary cards to create a natural, soft "pop."

### The "Glass & Gradient" Rule
Flat colors can feel static. To inject "soul" into the interface:
- **Glassmorphism:** Use semi-transparent versions of `surface_container_lowest` with a `backdrop-filter: blur(20px)` for floating navigation bars or high-level summaries.
- **Signature Textures:** Apply subtle gradients from `primary` (#3525cd) to `primary_container` (#4f46e5) for hero cards and main CTAs to simulate light passing through a high-end lens.

---

## 3. Typography: Editorial Authority
We utilize a dual-font strategy to balance character with legibility.

- **Headlines (Manrope):** Chosen for its geometric modernism. Use `display-lg` and `headline-md` to create a bold, editorial rhythm. High-contrast sizing between headers and body text is the key to breaking the "standard app" look.
- **Functional Text (Inter):** The workhorse for data. Inter provides exceptional readability for billing figures and consumption metrics. Use `label-md` for data headers and `body-lg` for primary information.

**Typography as Hierarchy:** Use `on_surface_variant` (#464555) for metadata to recede the "noise," and `on_primary_fixed` for high-importance numerical data to ensure the bill amount is always the hero of the screen.

---

## 4. Elevation & Depth: Tonal Layering
We move away from the "drop shadow" era into an era of **Atmospheric Depth.**

- **The Layering Principle:** Depth is achieved by stacking containers. A `surface_container_highest` card sitting on a `surface_container_low` background creates instant hierarchy without a single pixel of shadow.
- **Ambient Shadows:** When an element must "float" (e.g., a primary Action Button), use a shadow tinted with the `on_surface` color at 4-6% opacity. Shadows must have a large blur radius (24px+) to mimic natural, diffused light.
- **The "Ghost Border" Fallback:** If accessibility requires a stroke, use the `outline_variant` token at **15% opacity**. This creates a "breath" of a line rather than a hard boundary.
- **Glassmorphism:** Use `surface_tint` at extremely low opacities (2-3%) over glass layers to give them a premium, physical sheen.

---

## 5. Components: Tactile Utility

### Cards (The "Energy Tile")
Cards should never use dividers. 
- **Style:** Use `md` (0.75rem/12px) roundedness. 
- **Structure:** Separate consumption data from billing dates using vertical whitespace (24px) rather than a line. Use `surface_container_lowest` as the card background against a `surface_container` background.

### Action Buttons
- **Primary:** Use a gradient from `primary` to `primary_container`. Shape should be `full` (pill-shaped) for a modern, friendly touch.
- **Secondary:** Use `secondary_fixed` background with `on_secondary_fixed` text for high-visibility "Save" or "Pay Now" actions.

### Data Tables (The "Fluid Ledger")
- **Header:** Use `label-sm` in uppercase with letter-spacing (0.05em) for an editorial feel.
- **Rows:** Alternate row colors using `surface` and `surface_container_low`. Forbid the use of horizontal lines. 
- **Columns:** Use `title-md` for numerical values to ensure the "money" and "units" are the most legible elements.

### Specialized Components
- **Consumption Meter:** A custom linear progress bar using a gradient from `secondary_fixed_dim` to `secondary`.
- **Floating Summary Bar:** A glassmorphic bottom bar that summarizes the total due, using a backdrop blur to keep the background content visible but softened.

---

## 6. Do’s and Don'ts

### Do:
- **Do** use large `display-sm` typography for the "Amount Due" to make it the clear focal point.
- **Do** use `secondary` (#006e2f) sparingly to highlight positive actions or "Green Energy" savings.
- **Do** embrace asymmetrical margins (e.g., 24px left, 16px right) on certain headline elements to create an editorial flow.

### Don't:
- **Don't** use a divider line between list items; use 12px or 16px of vertical spacing instead.
- **Don't** use pure black (#000000) for text; always use the `on_surface` (#191c1d) or `on_surface_variant` (#464555) for a softer, premium look.
- **Don't** use the `none` roundedness scale; everything should have at least an `sm` radius to maintain the "Organic Precision" feel.