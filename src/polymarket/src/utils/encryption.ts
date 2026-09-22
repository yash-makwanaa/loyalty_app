import { createDecipheriv } from 'crypto';

const key = Buffer.from(process.env.ENCRYPT_KEY!, 'base64');

export function decrypt(base64: string) {
  const data = Buffer.from(base64, 'base64');
  const iv = data.subarray(0, 12);
  const tag = data.subarray(12, 28);
  const encrypted = data.subarray(28);
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  const decrypted = decipher.update(encrypted, undefined, 'utf8') + decipher.final('utf8');
  return decrypted;
}
