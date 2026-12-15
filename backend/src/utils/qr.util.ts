import crypto from 'crypto';
import QRCode from 'qrcode';
import { QR_SECRET } from '../config/env.ts';

export interface QrPayload {
  bookingId: string;
  showtime: string;
  seats: string[];
  nonce: string;
}

function getKey(): Buffer {
  return crypto.createHash('sha256').update(QR_SECRET).digest();
}

// Encrypts the QR content with AES-256-GCM (iv.authTag.data in base64url)
export function buildEncryptedQrToken(payload: QrPayload): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);

  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(payload), 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [
    iv.toString('base64url'),
    authTag.toString('base64url'),
    encrypted.toString('base64url'),
  ].join('.');
}

// Decrypts and verifies the token was not tampered with; null if it is invalid
export function decryptQrToken(token: string): QrPayload | null {
  const [iv, authTag, data] = token.split('.');
  if (!iv || !authTag || !data) {
    return null;
  }
  try {
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      getKey(),
      Buffer.from(iv, 'base64url'),
    );
    decipher.setAuthTag(Buffer.from(authTag, 'base64url'));
    const plain = Buffer.concat([
      decipher.update(Buffer.from(data, 'base64url')),
      decipher.final(),
    ]).toString('utf8');
    return JSON.parse(plain) as QrPayload;
  } catch {
    return null;
  }
}

export async function generateQrDataUrl(qrToken: string): Promise<string> {
  return QRCode.toDataURL(qrToken, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 280,
  });
}
