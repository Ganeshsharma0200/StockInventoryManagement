---
name: Shyam Aqua Pure
colors:
  surface: '#f9f9ff'
  surface-dim: '#c8dbff'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee8ff'
  surface-container-highest: '#d5e3ff'
  on-surface: '#001b3c'
  on-surface-variant: '#404751'
  inverse-surface: '#183153'
  inverse-on-surface: '#ecf1ff'
  outline: '#707882'
  outline-variant: '#c0c7d2'
  surface-tint: '#00629e'
  primary: '#005e97'
  on-primary: '#ffffff'
  primary-container: '#0077be'
  on-primary-container: '#f7f9ff'
  inverse-primary: '#9acbff'
  secondary: '#b7102a'
  on-secondary: '#ffffff'
  secondary-container: '#db313f'
  on-secondary-container: '#fffbff'
  tertiary: '#306163'
  on-tertiary: '#ffffff'
  tertiary-container: '#4a7a7c'
  on-tertiary-container: '#e1feff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#cfe5ff'
  primary-fixed-dim: '#9acbff'
  on-primary-fixed: '#001d34'
  on-primary-fixed-variant: '#004a79'
  secondary-fixed: '#ffdad8'
  secondary-fixed-dim: '#ffb3b1'
  on-secondary-fixed: '#410007'
  on-secondary-fixed-variant: '#92001c'
  tertiary-fixed: '#b9ecee'
  tertiary-fixed-dim: '#9ecfd1'
  on-tertiary-fixed: '#002021'
  on-tertiary-fixed-variant: '#1a4e50'
  background: '#f9f9ff'
  on-background: '#001b3c'
  surface-variant: '#d5e3ff'
typography:
  headline-xl:
    fontFamily: Manrope
    fontSize: 40px
    fontWeight: '800'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Manrope
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Public Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-bold:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 20px
  label-sm:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1200px
  gutter: 24px
  margin-mobile: 16px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style

The design system is built on the pillars of purity, reliability, and local accessibility. It targets homeowners and small business owners who prioritize health and seek a dependable service partner for their water purification needs.

The visual style is **Corporate / Modern** with a distinct **Tactile** influence. It uses soft gradients and subtle depth to mimic the clarity and fluidity of water. By combining a professional structural framework with welcoming, rounded elements, the design system builds immediate trust while remaining approachable for a local service-based business. The emotional response should be one of "refreshment" and "peace of mind."

## Colors

The palette is anchored by **Oceanic Blue**, representing clean water and professional stability. The **Light Aqua** tertiary color is used for large background sections to prevent the interface from feeling clinical or cold.

**Crimson Red** is reserved strictly for high-priority calls to action, urgent service alerts, and limited-time offers, providing a sharp contrast against the cool-toned base. Text is rendered in **Deep Navy** rather than pure black to maintain a softer, more premium aesthetic that integrates better with the blue-themed brand.

## Typography

The typography strategy pairs **Manrope** for headlines to provide a modern, geometric clarity with **Public Sans** for body text to ensure maximum readability and a neutral, institutional sense of trust.

Headlines should use tighter letter spacing to appear more "locked-in" and professional. Body text utilizes a generous line height to ensure that service descriptions and technical details are easy to scan for users of all ages.

## Layout & Spacing

This design system utilizes a **Fixed Grid** model for desktop (12 columns) and a fluid single-column model for mobile devices. The layout philosophy emphasizes vertical breathing room to reflect the "cleanliness" of the product.

Spacing follows a strict 8px base unit. Component groupings should use `stack-md` for related items (like a form field and its label) and `stack-lg` to separate distinct sections of a page. Large sections should be padded with ample whitespace to keep the focus on the Call to Action.

## Elevation & Depth

To simulate the appearance of water and high-quality hardware, this design system employs **Ambient Shadows** tinted with the primary blue color. Surfaces should not feel flat; they should feel like physical objects resting on a soft plane.

- **Low Elevation:** Used for cards and secondary buttons. A soft 4px blur with 5% opacity blue-tinted shadow.
- **High Elevation:** Used for "Book Now" floating buttons and sticky headers. A 16px blur with 10% opacity blue-tinted shadow.
- **Inner Depth:** Use subtle inner shadows on input fields to create a "molded" plastic feel, reminiscent of water purifier casings.

## Shapes

The shape language is defined by friendly, **Rounded** corners. This softens the "industrial" nature of RO systems and makes the brand feel more domestic and safe.

Full pill-shapes should be used for interactive chips and "Call" buttons to make them look "pressable." Larger cards, such as product displays or service testimonials, must use the `rounded-lg` (1rem) or `rounded-xl` (1.5rem) settings to maintain a modern, friendly container style.

## Components

### Buttons
Primary CTAs (like "Request Service") use the Secondary Red color with white text and a subtle gradient to appear prominent. Secondary actions use the Primary Blue. All buttons feature a 2px vertical offset shadow to provide a tactile, clickable feel.

### Cards
Cards are the primary content vessel. They feature a white background, a 1px border in a very light blue shade, and `rounded-lg` corners. For service highlights, use a Light Blue background with no border.

### Input Fields
Inputs use a white background with a subtle inner shadow. On focus, the border transitions to a 2px Primary Blue stroke. Labels are always placed above the field in `label-bold`.

### Chips & Badges
Use chips for "Service Status" (e.g., "In Progress," "Completed") and "Offer Tags." These should be pill-shaped with light pastel backgrounds and high-contrast text for visibility.

### Unique Component: "Purity Indicator"
A custom progress-bar style component used to show filter life or water quality levels. It should use a smooth blue-to-light-blue gradient and rounded end-caps.