import { describe, it, expect } from 'vitest';
import { comparePassword, hashPassword } from '../../src/utils/password.util.ts';

// Prueba que venía en US-06 (apuntaba a un archivo que no existía)
describe('password.util', () => {
  it('genera un hash distinto a la contraseña y lo valida', async () => {
    const hash = await hashPassword('ClaveUno123!');
    expect(hash).not.toBe('ClaveUno123!');
    expect(await comparePassword('ClaveUno123!', hash)).toBe(true);
  });

  it('rechaza una contraseña incorrecta', async () => {
    const hash = await hashPassword('ClaveUno123!');
    expect(await comparePassword('ClaveDos456!', hash)).toBe(false);
  });

  it('dos hashes de la misma contraseña son distintos (sal aleatoria)', async () => {
    const [a, b] = await Promise.all([hashPassword('Igual123!'), hashPassword('Igual123!')]);
    expect(a).not.toBe(b);
  });
});
