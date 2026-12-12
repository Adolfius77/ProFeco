import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/common/api/cliente';
import { reportesService } from './reportesService';

describe('reportesService', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('traduce el 409 a un mensaje para la persona y conserva el estado', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 409 })));
    const error = await reportesService.validar(5).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).estado).toBe(409);
    expect((error as ApiError).message).toMatch(/ya fue revisado/);
  });
});
