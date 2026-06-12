# @eco/ui-system

This package manages the design tokens for the entire ECO platform. It ensures visual consistency across all applications by providing a centralized set of CSS variables and TypeScript definitions.

## Features

- **Color Palette**: Support for Light and Dark modes with surface levels (0, 1, 2) for depth.
- **Spacing System**: A consistent 4px-based scale.
- **Typography**: Standardized font sizes, weights, and families.
- **Visual Depth**: Pre-defined border radii and box shadows.

## Usage

### CSS Integration

Import the tokens CSS file into your global styles:

\`\`\`css
@import "@eco/ui-system/tokens.css";
\`\`\`

Then use the variables in your components:

\`\`\`css
.card {
  background-color: var(--color-surface-0);
  padding: var(--spacing-4);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  color: var(--color-text-base);
}
\`\`\`

### TypeScript Integration

If you need to access tokens within your TS logic:

\`\`\`typescript
import { tokens } from "@eco/ui-system";

const primaryColor = tokens.colors.primary;
\`\`\`

### Dark Mode

To enable dark mode, add the `data-theme="dark"` attribute to the HTML root element:

\`\`\`html
<html data-theme="dark">
...
</html>
\`\`\`
