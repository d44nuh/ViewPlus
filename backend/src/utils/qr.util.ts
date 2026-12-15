import crypto from "crypto";
import QRCode from "qrcode";

const qrSecret = process.env.QR_SECRET || "viewplus-default-qr-secret";

export interface QrPayload {
  bookingId: string;
  showtime: string;
  seats: string[];
  nonce: string;
}

export function buildEncryptedQrToken(payload: QrPayload): string {
  const key = crypto.createHash("sha256").update(qrSecret).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  const plainText = JSON.stringify(payload);
  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export async function generateQrDataUrl(qrToken: string): Promise<string> {
  return QRCode.toDataURL(qrToken, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 280,
  });
}