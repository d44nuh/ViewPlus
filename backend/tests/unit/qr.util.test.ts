import { describe, expect, it } from 'vitest';
import {
  buildEncryptedQrToken,
  decryptQrToken,
  generateQrDataUrl,
} from '../../src/utils/qr.util.ts';

describe('qr.util (US-06)', () => {
  it('genera tokens cifrados distintos por nonce', () => {
    const base = { bookingId: 'VP-000101', showtime: '19:30', seats: ['A1', 'A2'] };
    const tokenA = buildEncryptedQrToken({ ...base, nonce: 'nonce-1' });
    const tokenB = buildEncryptedQrToken({ ...base, nonce: 'nonce-2' });

    expect(tokenA).not.toBe(tokenB);
    expect(tokenA.split('.')).toHaveLength(3);
  });

  it('descifra un token válido y rechaza uno alterado', () => {
    const payload = { bookingId: 'VP-000102', showtime: '21:00', seats: ['C5'], nonce: 'n' };
    const token = buildEncryptedQrToken(payload);

    expect(decryptQrToken(token)).toEqual(payload);

    const [iv, tag, data] = token.split('.');
    const tampered = `${iv}.${tag}.${data!.slice(0, -2)}AA`;
    expect(decryptQrToken(tampered)).toBeNull();
    expect(decryptQrToken('no-es-un-token')).toBeNull();
  });

  it('genera una imagen PNG en base64 para el QR', async () => {
    const token = buildEncryptedQrToken({
      bookingId: 'VP-000103',
      showtime: '21:00',
      seats: ['C5'],
      nonce: 'nonce-3',
    });
    const dataUrl = await generateQrDataUrl(token);
    expect(dataUrl.startsWith('data:image/png;base64,')).toBe(true);
  });
});
