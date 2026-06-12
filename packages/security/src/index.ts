import * as crypto from 'crypto';
import { RBACEngine } from './rbac-engine.js';
import { PBACEngine } from './pbac-engine.js';

export { RBACEngine } from './rbac-engine.js';
export { PBACEngine } from './pbac-engine.js';

export class SecurityService {
  constructor(private masterKey: string) {}

  encrypt(text: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(this.masterKey), iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
  }

  decrypt(text: string): string {
    const [ivHex, encryptedHex] = text.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const encryptedText = Buffer.from(encryptedHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(this.masterKey), iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  }

  hash(text: string): string {
    return crypto.createHash('sha256').update(text).digest('hex');
  }
}