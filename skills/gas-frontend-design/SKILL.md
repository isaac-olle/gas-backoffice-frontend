---
name: gas-frontend-design
description: Design and review the GAS backoffice UI, including its navigation, subscription context, resource lists, logs, forms, and login. Use for visual changes to the GAS React and Tailwind frontend.
---

# GAS frontend design

Give GAS the look of a focused technical console. Keep the gas station mark and the dark theme. Use the existing components under `src/pages/components` and the shared styles in `src/index.css` and `tailwind.config.js`.

## Visual language

- Use graphite for the canvas (`#101214`), a lighter graphite for panels (`#191c20`), and subtle borders (`#2a2f36`). Use changes in surface and spacing to show structure.
- Use GAS red for the mark, a slim active navigation indicator, and danger states. The login may use a subtle red glow. Use light buttons with dark text for primary actions and outlined controls for secondary actions.
- Use Geist with a system sans fallback. Reserve monospace for IDs, URLs, codes, and payloads. Keep secondary text legible, including timestamps and field hints.
- Align button, input, and dropdown heights around 40 px. Use a visible keyboard focus ring and keep status and selection identifiable through text, icons, or shape as well as color.

## Screen patterns

- Put the subscription switcher on the left of the top bar and the profile on the right. Make the current subscription easy to identify and give page titles about 28–30 px on desktop.
- On Clients & Protected Resources, show two peer panels with counts and creation actions. Each row leads with the name, then a smaller monospace ID, with a labeled status on the right. Use dividers and a hover surface for rows. Stack the panels when the available width makes them cramped.
- Use the same row rhythm in Events and Errors. Align timestamps in a consistent right-hand column where space permits. Keep native table structure for Users and Subscriptions.
- In details, use readable key/value spacing. Put JSON payloads and multiline trace data in left-aligned code blocks with overflow contained within the panel.
- Keep login centered and give the mark and provider actions clear visual priority.

## Review

Check the affected screens with narrow and wide layouts, long names and IDs, and loading, empty, error, and populated states. Use the keyboard to check visible focus and verify the existing subscription, detail, and form interactions.
