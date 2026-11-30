---
name: Arc UI
url: https://uiarc.dev
colors:
  background: '#f8f7f5'
  surface: '#ffffff'
  text-primary: '#262931'
  text-secondary: '#5b626d'
  text-strong: '#353b47'
  text-muted: '#7b818b'
  text-inverse: '#f8f7f5'
  border: '#d7d6d8'
  button-primary-bg: '#262931'
  button-primary-text: '#f8f7f5'
  button-secondary-bg: '#ffffff'
  button-secondary-text: '#262931'
  button-ghost-text: '#262931'
typography:
  display:
    family: 'geist'
    size: 92px
    weight: 400
    line-height: 1.2
  heading-1:
    family: 'geist'
    size: 72px
    weight: 400
    line-height: 1.2
  heading-2:
    family: 'geist'
    size: 56px
    weight: 400
    line-height: 1.2
  heading-3:
    family: 'geist'
    size: 34px
    weight: 400
    line-height: 1.2
  body:
    family: 'inter'
    size: 15px
    weight: 400
    line-height: 1.4
  small:
    family: 'inter'
    size: 13px
    weight: 400
    line-height: 1.5
  caption:
    family: 'inter'
    size: 12px
    weight: 400
    line-height: 1.5
  caption-xs:
    family: 'inter'
    size: 11px
    weight: 400
    line-height: 1.33
  code:
    family: 'ui-monospace'
    size: 13px
    weight: 400
    line-height: 1.5
spacing:
  base: 4px
  scale: [4, 8, 12, 16, 20, 24, 32, 64]
radius:
  sm: 9px
  md: 14px
  lg: 20px
  xl: 24px
  full: 9999px
elevation:
  card: 'oklch(0 0 0 / 0.035) 0px 1px 2px 0px'
  hover: 'rgba(38, 41, 49, 0.07) 0px 1px 2px 0px, rgba(38, 41, 49, 0.05) 0px 6px 16px 0px'
  control-thumb: '0 0 0 .5px oklch(0% 0 0/.07),0 1px 2px oklch(0% 0 0/.14),0 2px 6px oklch(0% 0 0/.06)'
motion:
  duration-fast: '.1s'
  duration-base: '.2s'
  duration-spring: '.44s'
  easing-standard: 'cubic-bezier(.16,1,.3,1)'
  easing-exit: 'cubic-bezier(.7,0,.84,0)'
components:
  button-primary:
    bg: '{colors.button-primary-bg}'
    text: '{colors.button-primary-text}'
    radius: '{radius.md}'
    padding: '12px 20px'
    font-size: '13px'
    font-weight: '500'
  button-secondary:
    bg: '{colors.button-secondary-bg}'
    text: '{colors.button-secondary-text}'
    radius: '{radius.md}'
    padding: '12px 20px'
    font-size: '13px'
    font-weight: '500'
  button-ghost:
    bg: 'transparent'
    text: '{colors.button-ghost-text}'
    radius: '{radius.md}'
    padding: '12px 16px'
    font-size: '13px'
    font-weight: '500'
  card:
    bg: '{colors.surface}'
    radius: '{radius.lg}'
    shadow: '{elevation.card}'
    padding: '24px'
  input:
    bg: '{colors.surface}'
    border: '{colors.border}'
    text: '{colors.text-primary}'
    radius: '{radius.sm}'
    padding: '8px 12px'
    font-size: '15px'
    font-weight: '400'
  nav-link:
    color: '{colors.text-secondary}'
    hover-color: '{colors.text-primary}'
    font-size: '15px'
    font-weight: '400'
  link-primary:
    color: '{colors.text-primary}'
    hover-color: '{colors.text-secondary}'
    font-size: '15px'
    font-weight: '400'
  link-secondary:
    color: '{colors.text-secondary}'
    hover-color: '{colors.text-primary}'
    font-size: '15px'
    font-weight: '400'
---

# Design System Inspired by Arc UI

## 1. Visual Theme & Atmosphere
Arc UI presents a clean, modern aesthetic with a focus on polished UI components and subtle animations. The primary background is a soft off-white (`#f8f7f5`), providing a calm canvas for the dark primary text (`#262931`). A signature visual element is the hero section's soft, multi-color radial gradient, defined by `--arc-gradient-soft` as `linear-gradient(135deg,oklch(97.5% .016 300),oklch(98% .016 65))`, which creates a gentle, ethereal glow. The interface utilizes generous whitespace and rounded corners, particularly `14px` and `20px` radii, to convey an approachable yet sophisticated feel. Subtle CSS keyframe-animated accents and video elements (detected in 15 instances) enhance interactivity without being distracting.

The typography, featuring the 'geist' font for large display text and 'inter' for body copy, maintains excellent readability and a contemporary tone. Interactive elements like buttons and links use clear hover states with smooth transitions, often involving slight color changes or subtle transforms. The overall impression is one of precision and thoughtful design, optimized for clarity and user engagement, with a strong emphasis on component reusability.

**Key Characteristics**
- **Soft Background**: `#f8f7f5` provides a gentle, neutral base.
- **Display Typography**: Large 'geist' headings, up to `92px`, for impact.
- **Subtle Gradients**: Hero section features a `135deg` radial gradient.
- **Rounded Corners**: Prominent `14px` and `20px` radii on cards and buttons.
- **Dark Primary Text**: `#262931` ensures high contrast on light backgrounds.
- **CSS Animations**: Micro-interactions use `0.1s` and `0.2s` transitions.
- **Ample Whitespace**: `24px` and `32px` spacing create an airy layout.

## 2. Color Palette & Roles
The Arc UI color palette is built around a minimal set of neutrals, with a strong emphasis on readability and subtle interaction states.

- **Background**: `#f8f7f5` — The primary background color used across most content areas, providing a soft, warm base.
- **Surface**: `#ffffff` — Used for cards, modals, and other elevated surfaces, offering a crisp contrast to the background.
- **Text Primary**: `#262931` — The main text color for headings, body copy, and primary interactive elements, ensuring high readability.
- **Text Secondary**: `#5b626d` — Used for supporting text, descriptions, and less prominent information, offering a slightly softer tone than primary text.
- **Text Strong**: `#353b47` — A darker shade of secondary text, used for specific emphasis or slightly elevated text elements.
- **Text Muted**: `#7b818b` — Employed for disabled states, timestamps, and very subtle contextual information; designed for lower visual hierarchy.
- **Text Inverse**: `#f8f7f5` — Used for text placed on dark backgrounds, such as the primary call-to-action button.
- **Border**: `#d7d6d8` — A light, subtle border color used for separating elements, input fields, and outlines.
- **Button Primary Background**: `#262931` — The solid background color for the main call-to-action buttons.
- **Button Primary Text**: `#f8f7f5` — The text color used on primary buttons for high contrast.
- **Button Secondary Background**: `#ffffff` (inferred from screenshot) — The background for secondary action buttons, often paired with a light border.
- **Button Secondary Text**: `#262931` (inferred from screenshot) — The text color used on secondary buttons.
- **Button Ghost Text**: `#262931` (inferred from screenshot) — The text color for ghost buttons or text-only links that function as buttons.

## 3. Typography Rules
Arc UI employs a distinct typographic hierarchy, balancing impactful display fonts with highly readable body text.

- **Font Family**:
  - Primary Display: `'geist', 'geist Fallback', sans-serif`
  - Body Text: `'inter', 'inter Fallback', sans-serif`
  - Monospace: `'ui-monospace', SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`
- **Hierarchy**:
  - **Display**: `'geist'` `92px` `400` · line-height `1.2` · tracking `-.03em` · Used for hero headlines and impactful statements.
  - **Heading 1**: `'geist'` `72px` `400` · line-height `1.2` · tracking `-.03em` · Major section titles, commanding attention.
  - **Heading 2**: `'geist'` `56px` `400` · line-height `1.2` · tracking `-.03em` · Sub-section titles, maintaining strong visual presence.
  - **Heading 3**: `'geist'` `34px` `400` · line-height `1.2` · tracking `-.03em` · Component group titles and prominent labels.
  - **Body**: `'inter'` `15px` `400` · line-height `1.4` · Standard paragraph text for general content.
  - **Small**: `'inter'` `13px` `400` · line-height `1.5` · Used for secondary information, button labels, and metadata.
  - **Caption**: `'inter'` `12px` `400` · line-height `1.5` · Fine print, footnotes, and less critical details.
  - **Caption XS**: `'inter'` `11px` `400` · line-height `1.33` · Smallest text for very subtle hints or UI elements.
  - **Code/Mono**: `'ui-monospace'` `13px` `400` · line-height `1.5` · For code snippets and fixed-width text.
- **Principles**:
  - **Clarity and Modernity**: The combination of 'geist' and 'inter' creates a contemporary yet highly legible experience.
  - **Purposeful Weight**: A consistent `400` weight is used across most text roles, with `500` reserved for button labels, emphasizing interaction.
  - **Generous Line Height**: Body text uses a `1.4` line height, ensuring comfortable reading.
  - **Display Tracking**: Display headings utilize a slight negative tracking (`-.03em`) for a refined, spacious appearance.
  - **Hierarchical Scaling**: Font sizes are carefully scaled to establish a clear visual hierarchy from `92px` display to `11px` caption text.

## 4. Component Stylings

### Buttons

Arc UI buttons feature generous padding, rounded corners, and clear visual feedback on interaction. All button states utilize smooth transitions for a refined user experience.

#### Primary Button
The primary button is a solid dark background with light text, signifying the main action. On hover, it subtly darkens and lifts, while active states provide a tactile press effect. Disabled buttons are visually muted.

```css
.button-primary {
  background-color: var(--button-primary-bg, #262931);
  color: var(--button-primary-text, #f8f7f5);
  font-family: var(--font-body, "inter", sans-serif);
  font-size: 13px;
  font-weight: 500;
  padding: 12px 20px; /* inferred from visual height and text size */
  border: none;
  border-radius: var(--radius-md, 14px);
  cursor: pointer;
  transition: background-color var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1)),
              transform var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1));
}

.button-primary:hover {
  background-color: var(--text-strong, #353b47); /* inferred from screenshot */
  transform: translateY(-1px); /* inferred from screenshot */
}

.button-primary:active {
  background-color: var(--text-primary, #262931); /* inferred from screenshot */
  transform: none; /* from extracted pseudoStates */
}

.button-primary:disabled {
  opacity: 0.45; /* from extracted pseudoStates for docs_copy__At0Np */
  cursor: default; /* from extracted pseudoStates */
}
```

#### Secondary Button
Secondary buttons have a light background and dark text, used for less prominent actions or alternatives. They follow similar interaction patterns to the primary button.

```css
.button-secondary {
  background-color: var(--button-secondary-bg, #ffffff);
  color: var(--button-secondary-text, #262931);
  font-family: var(--font-body, "inter", sans-serif);
  font-size: 13px; /* inferred from primary button */
  font-weight: 500; /* inferred from primary button */
  padding: 12px 20px; /* inferred from visual height and text size */
  border: 1px solid var(--border, #d7d6d8);
  border-radius: var(--radius-md, 14px);
  cursor: pointer;
  transition: background-color var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1)),
              border-color var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1)),
              transform var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1));
}

.button-secondary:hover {
  background-color: var(--background, #f8f7f5); /* inferred from screenshot */
  border-color: var(--text-secondary, #5b626d); /* inferred from screenshot */
  transform: translateY(-1px); /* inferred from screenshot */
}

.button-secondary:active {
  background-color: var(--surface, #ffffff); /* inferred from screenshot */
  border-color: var(--border, #d7d6d8); /* inferred from screenshot */
  transform: none; /* inferred from screenshot */
}

.button-secondary:disabled {
  opacity: 0.5; /* inferred from input disabled state */
  cursor: default; /* from extracted pseudoStates */
}
```

#### Ghost Button
Ghost buttons are text-only, used for tertiary actions or navigation within a component. They provide visual feedback through text color changes on hover and active states.

```css
.button-ghost {
  background-color: transparent;
  color: var(--button-ghost-text, #262931);
  font-family: var(--font-body, "inter", sans-serif);
  font-size: 13px; /* inferred from other buttons */
  font-weight: 500; /* from extracted buttons array */
  padding: 12px 16px; /* inferred from button array padding */
  border: none;
  border-radius: var(--radius-md, 14px);
  cursor: pointer;
  transition: color var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1)),
              background-color var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1));
}

.button-ghost:hover {
  color: var(--text-secondary, #5b626d); /* inferred from reference-link hover */
  background-color: color-mix(in srgb, var(--background, #f8f7f5) 50%, transparent); /* inferred, subtle background */
}

.button-ghost:active {
  color: var(--text-primary, #262931); /* inferred from screenshot */
  background-color: transparent; /* inferred from screenshot */
}

.button-ghost:disabled {
  opacity: 1; /* from extracted pseudoStates */
  color: var(--text-muted, #7b818b); /* from extracted pseudoStates */
  cursor: default; /* from extracted pseudoStates */
}
```

### Cards & Containers

Arc UI cards are clean, elevated surfaces with rounded corners and subtle shadows, providing visual separation for content blocks. On hover, they gain a more pronounced shadow, indicating interactivity.

```css
.card {
  background-color: var(--surface, #ffffff);
  color: var(--text-primary, #262931);
  padding: var(--spacing-6, 24px); /* inferred from screenshot */
  border-radius: var(--radius-lg, 20px);
  box-shadow: var(--elevation-card, oklch(0 0 0 / 0.035) 0px 1px 2px 0px);
  transition: box-shadow var(--duration-base, .2s) var(--easing-standard, cubic-bezier(.16,1,.3,1));
}

.card:hover {
  box-shadow: var(--elevation-hover, rgba(38, 41, 49, 0.07) 0px 1px 2px 0px, rgba(38, 41, 49, 0.05) 0px 6px 16px 0px);
}
```

### Inputs & Forms

Arc UI inputs are designed for clarity and ease of use, featuring subtle borders and clear focus states.

#### Text Input
Standard text inputs are light-filled with a subtle border, providing ample space for user input. The focus state highlights the input with a distinct outline, and disabled states are visually muted.

```css
.input-text {
  background-color: var(--surface, #ffffff);
  color: var(--text-primary, #262931);
  font-family: var(--font-body, "inter", sans-serif);
  font-size: 15px; /* inferred from body text */
  font-weight: 400; /* inferred from body text */
  padding: 8px 12px; /* inferred from screenshot */
  border: 1px solid var(--border, #d7d6d8);
  border-radius: var(--radius-sm, 9px);
  transition: border-color var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1)),
              box-shadow var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1));
}

.input-text:focus {
  outline: 2px solid var(--text-primary, #262931); /* inferred from screenshot */
  outline-offset: 1px; /* inferred from screenshot */
  border-color: transparent; /* inferred from screenshot */
}

.input-text:disabled {
  cursor: not-allowed; /* from extracted pseudoStates */
  opacity: 0.5; /* from extracted pseudoStates */
  background-color: var(--background, #f8f7f5); /* inferred from screenshot */
}
```

#### Form Label
Form labels are clear and concise, using the primary text color and body font.

```css
.form-label {
  color: var(--text-primary, #262931);
  font-family: var(--font-body, "inter", sans-serif);
  font-size: 15px;
  font-weight: 400;
  display: block;
  margin-bottom: var(--spacing-1, 4px); /* inferred from screenshot */
}
```

#### Checkbox/Radio
(none observed in source)

### Navigation

Arc UI features a top navigation bar with clear links and a prominent call-to-action. Navigation links highlight on hover and indicate the active page.

#### Top Navigation Bar
The top navigation bar is a fixed element with a clean white background, providing quick access to key sections. It includes a logo, navigation links, and action buttons.

```css
.top-nav-bar {
  background-color: var(--surface, #ffffff);
  color: var(--text-primary, #262931);
  padding: var(--spacing-4, 16px) var(--spacing-8, 32px); /* inferred from screenshot */
  border-bottom: 1px solid var(--border, #d7d6d8); /* inferred from screenshot */
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 30; /* from extracted zIndexValues */
}
```

#### Navigation Link
Navigation links are subtle text elements that change color on hover and have a distinct active state.

```css
.nav-link {
  color: var(--nav-link-color, #5b626d);
  font-family: var(--font-body, "inter", sans-serif);
  font-size: 15px; /* inferred from screenshot */
  font-weight: 400; /* inferred from screenshot */
  text-decoration: none;
  padding: var(--spacing-2, 8px) var(--spacing-3, 12px); /* inferred from screenshot */
  border-radius: var(--radius-sm, 9px); /* inferred from screenshot */
  transition: color var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1)),
              background-color var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1));
}

.nav-link:hover {
  color: var(--nav-link-hover-color, #262931);
  background-color: color-mix(in srgb, var(--background, #f8f7f5) 50%, transparent); /* inferred, subtle background */
}

.nav-link.active,
.nav-link[aria-current="page"] {
  color: var(--text-primary, #262931);
  font-weight: 500; /* inferred from screenshot */
  background-color: var(--background, #f8f7f5); /* inferred from screenshot */
}
```

#### Dropdown Menu
(none observed in source)

### Links

Arc UI links are clear and provide visual feedback on interaction.

#### Standard Link
Standard links are typically the primary text color and change to a secondary text color on hover.

```css
.link-standard {
  color: var(--link-primary-color, #262931);
  font-family: var(--font-body, "inter", sans-serif);
  font-size: 15px; /* inferred from body text */
  font-weight: 400; /* inferred from body text */
  text-decoration: none;
  transition: color var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1));
}

.link-standard:hover {
  color: var(--link-primary-hover-color, #5b626d); /* from extracted pseudoStates for reference-link */
  text-decoration: underline; /* inferred from screenshot */
}

.link-standard:visited {
  color: var(--link-primary-color, #262931); /* inferred, no specific visited style */
}
```

#### Secondary Link
Secondary links use the secondary text color and become more prominent (primary text color) on hover.

```css
.link-secondary {
  color: var(--link-secondary-color, #5b626d);
  font-family: var(--font-body, "inter", sans-serif);
  font-size: 15px; /* inferred from body text */
  font-weight: 400; /* inferred from body text */
  text-decoration: none;
  transition: color var(--duration-fast, .1s) var(--easing-standard, cubic-bezier(.16,1,.3,1));
}

.link-secondary:hover {
  color: var(--link-secondary-hover-color, #262931); /* from extracted pseudoStates for reference-nav a */
  text-decoration: underline; /* inferred from screenshot */
}

.link-secondary:visited {
  color: var(--link-secondary-color, #5b626d); /* inferred, no specific visited style */
}
```

### Badges
Arc UI uses a "Pro" badge to highlight premium features.

#### Pro Badge
The Pro badge is a small, rounded label with dark text on a light background, indicating a premium feature.

```css
.pro-badge {
  background-color: var(--background, #f8f7f5); /* inferred from screenshot */
  color: var(--text-primary, #262931);
  font-family: var(--font-body, "inter", sans-serif);
  font-size: 11px; /* from extracted typography sizes */
  font-weight: 500; /* inferred from button weights */
  padding: 4px 8px; /* inferred from screenshot */
  border-radius: var(--radius-sm, 9px);
  border: 1px solid var(--border, #d7d6d8); /* inferred from screenshot */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-transform: uppercase;
  letter-spacing: 0.05em; /* inferred from screenshot */
}
```

## 5. Layout Principles

- **Spacing System**: Arc UI utilizes a consistent 4px base spacing unit, building a scale that ensures harmonious visual rhythm and clear separation of elements.
  - Base `4px` → `[4, 8, 12, 16, 20, 24, 32, 64]`
  - **Usage Context**:
    - `4px`: Smallest gaps, between icons and text, or inline elements.
    - `8px`: Minor separation, between form fields and labels, list items.
    - `12px`: Standard padding within smaller interactive components like dropdowns.
    - `16px`: Padding for buttons, horizontal spacing in navigation.
    - `20px`: Moderate spacing, between related content blocks.
    - `24px`: Vertical padding within cards, between major UI elements.
    - `32px`: Section breaks, significant vertical spacing between distinct content areas.
    - `64px`: Large section padding, hero banner vertical spacing.

- **Grid & Container** *(Note: container widths and column counts are not extracted from the source. The values below are reasonable defaults inferred from the visible layout density.)*:
  - **Max Width**: `1280px` (inferred from screenshot)
  - **Columns**: `12` (inferred from common grid systems)
  - **Gutter**: `24px` (inferred from visual spacing)
  - **Section Padding**: `64px` vertical, `32px` horizontal (inferred from screenshot)

- **Whitespace Philosophy**: Arc UI embraces ample whitespace to create a clean, uncluttered, and breathable interface. Generous padding and margins around elements reduce visual noise, enhance readability, and draw focus to key content and interactive components. This deliberate use of negative space contributes to the overall sense of calm and sophistication.

- **Border Radius Scale**: A consistent set of border radii is applied across components, contributing to the brand's soft and modern aesthetic.
  - `sm`: `9px` — Used for input fields and smaller interactive elements.
  - `md`: `14px` — Applied to buttons and medium-sized containers.
  - `lg`: `20px` — Prominent on cards and larger content blocks.
  - `xl`: `24px` — Used for very large containers or specific feature sections.
  - `full`: `9999px` — For pill-shaped elements like badges or avatars.

## 6. Depth & Elevation

Arc UI employs a subtle elevation system using shadows and z-index values to create visual hierarchy and depth, guiding the user's attention without being overly intrusive.

- **Background Layer (z--1)**: `z-index: -1` — Used for decorative elements or backgrounds that appear behind main content, such as the segmented control selection.
- **Base Layer (z-1)**: `z-index: 1` — For elements that need to appear slightly above the background but below interactive components, like announcement banners.
- **Header Layer (z-30)**: `z-index: 30` — Reserved for sticky headers and primary navigation, ensuring they always remain visible above scrollable content.
- **Overlay Layer (z-100)**: `z-index: 100` — For critical UI elements like "skip to content" links or modals that need to overlay all other content.

**Shadow Philosophy**: Shadows in Arc UI are soft and diffused, designed to provide a gentle sense of lift rather than a harsh separation. The `oklch(0 0 0 / 0.035) 0px 1px 2px 0px` shadow for cards creates a subtle elevation, while interactive elements on hover utilize a more pronounced `rgba(38, 41, 49, 0.07) 0px 1px 2px 0px, rgba(38, 41, 49, 0.05) 0px 6px 16px 0px` shadow to indicate interactivity. This approach maintains a light and airy feel while clearly defining interactive and layered components.

## 7. Do's and Don'ts

### Do's
- **Do** use `#262931` for primary text on `#f8f7f5` backgrounds; measured ratio 13.58 passes AAA.
- **Do** apply `14px` border-radius to all Primary and Secondary Buttons for visual consistency.
- **Do** pair 'geist' `92px` `400` with 'inter' `15px` `400` for hero text and body copy.
- **Do** maintain `24px` vertical spacing between Cards to ensure visual separation.
- **Do** use `12px 20px` padding for Primary and Secondary Buttons for optimal touch targets.
- **Do** ensure all interactive elements, like the `input-text` field, have a `2px` `#262931` outline on `:focus`.
- **Do** use `#5b626d` for secondary text on `#ffffff` surfaces; measured ratio 6.15 passes AA.
- **Do** apply `oklch(0 0 0 / 0.035) 0px 1px 2px 0px` shadow to all `card` components.
- **Do** use `13px` font size and `500` weight for all button labels.
- **Do** ensure `nav-link` elements transition `color` over `0.1s` with `cubic-bezier(.16,1,.3,1)`.

### Don'ts
- **Don't** use `#7b818b` for body text on `#f8f7f5` backgrounds; measured ratio 3.66 only passes AA-large.
- **Don't** introduce custom spacing values; adhere strictly to the `[4, 8, 12, 16, 20, 24, 32, 64]` scale.
- **Don't** deviate from the `9px` radius for `input-text` fields or `20px` for `card` components.
- **Don't** use `text-decoration: underline` on `nav-link` elements in their base state.
- **Don't** apply any `box-shadow` to `button-ghost` components; they should remain flat.
- **Don't** use font weights other than `400` or `500` for any text element.
- **Don't** use `#262931` for text on dark backgrounds without ensuring sufficient contrast (e.g., in dark mode).
- **Don't** use `transform: none` on `button-primary:hover`; a `translateY(-1px)` lift is expected.
- **Don't** use `opacity: 1` for disabled `input-text` fields; `opacity: 0.5` is the standard.
- **Don't** use a `line-height` less than `1.4` for `body` text set in 'inter' `15px`.

## 8. Responsive Behavior *(Note: breakpoints below are industry-standard recommendations, not measurements from the source. Adjust to the brand's actual media queries when implementing.)*

- **Suggested Breakpoints**:
  - **Mobile Small** (~380px): `nav-link` text size scales down to `13px`.
  - **Mobile Large** (~520px): Primary navigation collapses into a hamburger menu.
  - **Tablet** (~760px): `card` components stack vertically, reducing column count.
  - **Desktop** (~900px): `heading-1` font size scales down to `56px` for better fit.
  - **Desktop Large** (~1100px): Main content area expands to `1280px` max-width.
- **Touch Targets**:
  - Minimum touch target size for interactive elements is `44px` by `44px` (inferred).
  - Maintain at least `8px` clear space between adjacent touch targets.
- **Collapsing Strategy**:
  - **Navigation**: Top navigation bar transitions to a full-screen or slide-out drawer on screens below `760px`.
  - **Cards**: Multi-column `card` layouts reflow to a single column on smaller viewports.
  - **Typography**: Display and heading font sizes are progressively scaled down to fit smaller screens.
  - **Padding**: Horizontal section padding reduces from `32px` to `16px` on mobile.
  - **Forms**: Input fields maintain full width, but their vertical spacing may be adjusted.
  - **Spacing**: Larger spacing values like `64px` may reduce to `32px` on mobile.

## 9. Agent Prompt Guide

- **Quick Color Reference**
  - `background`: `#f8f7f5`
  - `surface`: `#ffffff`
  - `text-primary`: `#262931`
  - `text-secondary`: `#5b626d`
  - `text-strong`: `#353b47`
  - `text-muted`: `#7b818b`
  - `text-inverse`: `#f8f7f5`
  - `border`: `#d7d6d8`
  - `button-primary-bg`: `#262931`
  - `button-primary-text`: `#f8f7f5`
  - `button-secondary-bg`: `#ffffff`
  - `button-secondary-text`: `#262931`
  - `button-ghost-text`: `#262931`

- **Iteration Guide**:
  1. Always use `button-primary-bg` (`#262931`) for main CTAs, with `button-primary-text` (`#f8f7f5`).
  2. Ensure all button heights are consistent with `12px` vertical padding, resulting in roughly `40px` height.
  3. Apply `13px` `500` weight 'inter' font for all button labels.
  4. Use `radius.md` (`14px`) for all buttons and `radius.lg` (`20px`) for cards.
  5. Stick to the `[4, 8, 12, 16, 20, 24, 32, 64]` spacing scale for all layout and component spacing.
  6. For headings, use 'geist' font family with `400` weight and `1.2` line-height; for body, 'inter' `15px` `400` with `1.4` line-height.
  7. All `input-text` fields must have a `1px` solid `border` (`#d7d6d8`) and a `2px` `#262931` outline on `:focus`.
  8. `card` components should use `surface` (`#ffffff`) background and `elevation.card` shadow.
  9. Implement `nav-link:hover` with `color: {colors.text-primary}` and `nav-link.active` with `font-weight: 500`.
  10. Use `link-standard` (`#262931`) for primary links and `link-secondary` (`#5b626d`) for supporting links.
  11. Ensure text contrast: `#262931` on `#f8f7f5` (13.58:1 AAA) and `#5b626d` on `#ffffff` (6.15:1 AA).
  12. Apply `motion.duration-fast` (`.1s`) and `motion.easing-standard` (`cubic-bezier(.16,1,.3,1)`) for all micro-interactions.