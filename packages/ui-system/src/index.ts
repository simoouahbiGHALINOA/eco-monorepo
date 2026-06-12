export interface DesignTokens {
  colors: {
    surface0: string;
    surface1: string;
    surface2: string;
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    danger: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
}

// This is a TS representation of the CSS variables for use in JS/TS logic if needed.
export const tokens = {
  colors: {
    surface0: 'var(--color-surface-0)',
    surface1: 'var(--color-surface-1)',
    surface2: 'var(--color-surface-2)',
    primary: 'var(--color-primary)',
    secondary: 'var(--color-secondary)',
    success: 'var(--color-success)',
    warning: 'var(--color-warning)',
    danger: 'var(--color-danger)',
  },
  spacing: {
    xs: 'var(--spacing-1)',
    sm: 'var(--spacing-2)',
    md: 'var(--spacing-4)',
    lg: 'var(--spacing-6)',
    xl: 'var(--spacing-10)',
  }
} as const;
