import crypto from 'crypto';

/**
 * Sanitizes names for NATS JetStream streams and consumers.
 * NATS JetStream names should generally be alphanumeric with underscores and hyphens.
 * 
 * To prevent collisions (e.g., 'security.*' and 'security_' both becoming 'security_'),
 * this function uses a hashing approach to ensure uniqueness while maintaining 
 * a readable prefix.
 * 
 * @param name The original name to sanitize.
 * @returns The sanitized name compliant with NATS JetStream naming constraints.
 */
export function sanitizeNatsName(name: string): string {
  // Create a short hash of the original name to ensure uniqueness
  const hash = crypto.createHash('sha1').update(name).digest('hex').slice(0, 8);
  
  // Create a readable prefix by removing non-alphanumeric characters
  // We keep a reasonable length for the prefix to avoid overly long names
  const prefix = name
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 32);

  const sanitized = `${prefix}_${hash}`;

  if (sanitized !== name) {
    // Use debug level if available, otherwise warn
    console.debug(`[NATS-SANITIZATION] Name "${name}" was sanitized to "${sanitized}"`);
  }

  return sanitized;
}
