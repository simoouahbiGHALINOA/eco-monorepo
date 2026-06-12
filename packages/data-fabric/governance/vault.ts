import * as crypto from 'crypto';

export interface VaultOptions {
  masterKey: string;
  algorithm?: string;
  ivLength?: number;
}

export class SecretVault {
  private static instance: SecretVault;
  private secrets: Map<string, string> = new Map();
  private readonly algorithm: string;
  private readonly masterKey: Buffer;
  private readonly ivLength: number;

  private constructor(options: VaultOptions) {
    this.algorithm = options.algorithm || 'aes-256-cbc';
    this.ivLength = options.ivLength || 16;
    
    // Ensure master key is exactly 32 bytes for aes-256-cbc
    this.masterKey = crypto.createHash('sha256').update(options.masterKey).digest();
  }

  public static getInstance(options?: VaultOptions): SecretVault {
    if (!SecretVault.instance) {
      if (!options) {
        throw new Error('Vault options (masterKey) are required for first initialization');
      }
      SecretVault.instance = new SecretVault(options);
    }
    return SecretVault.instance;
  }

  public setSecret(key: string, value: string): void {
    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipheriv(this.algorithm, this.masterKey, iv);
    let encrypted = cipher.update(value, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Store as iv:encryptedValue
    this.secrets.set(key, `${iv.toString('hex')}:${encrypted}`);
  }

  public getSecret(key: string): string | undefined {
    const encryptedData = this.secrets.get(key);
    if (!encryptedData) return undefined;

    const [ivHex, encryptedValue] = encryptedData.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(this.algorithm, this.masterKey, iv);
    let decrypted = decipher.update(encryptedValue, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  public deleteSecret(key: string): boolean {
    return this.secrets.delete(key);
  }

  public listSecrets(): string[] {
    return Array.from(this.secrets.keys());
  }

  public clear(): void {
    this.secrets.clear();
  }
}
