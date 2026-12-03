import { describe, expect, it } from "vitest";
import {
  buildEncryptedQrToken,
  generateQrDataUrl,
} from "../../src/utils/qr.util.ts";

describe("qr.util", () => {
  it("generates unique encrypted QR tokens per booking/nonce", () => {
    const tokenA = buildEncryptedQrToken({
      bookingId: "BK-101",
      showtime: "19:30",
      seats: ["A1", "A2"],
      nonce: "nonce-1",
    });
    const tokenB = buildEncryptedQrToken({
      bookingId: "BK-101",
      showtime: "19:30",
      seats: ["A1", "A2"],
      nonce: "nonce-2",
    });

    expect(tokenA).not.toBe(tokenB);
    expect(tokenA.split(".")).toHaveLength(3);
  });

  it("generates a valid base64 PNG data URL for the QR code", async () => {
    const token = buildEncryptedQrToken({
      bookingId: "BK-102",
      showtime: "21:00",
      seats: ["C5"],
      nonce: "nonce-3",
    });

    const dataUrl = await generateQrDataUrl(token);
    expect(dataUrl.startsWith("data:image/png;base64,")).toBe(true);
  });
});