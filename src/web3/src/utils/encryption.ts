import { createCipheriv, randomBytes } from 'crypto';

export function encrypt(text: string) {
  const key = Buffer.from(process.env.ENCRYPT_KEY!, 'base64');
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}
