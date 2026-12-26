import type { RouteObject } from 'react-router';
import { describe, expect, it } from 'vitest';
import { rute } from '../../app/router.js';

const semua = (daftar: RouteObject[], induk = ''): [string, RouteObject][] =>
  daftar.flatMap((r) => {
    const alamat = `${induk}/${r.path ?? ''}`.replaceAll('//', '/');
    return [[alamat, r] as [string, RouteObject], ...semua(r.children ?? [], alamat)];
  });

describe('rute', () => {
  // Tanpa HydrateFallback sendiri, unduhan halaman yang gagal menyisakan layar tanpa pesan.
  it.each(semua(rute).filter(([, r]) => r.lazy))(
    '%s punya status muat dan batas galat sendiri',
    (_alamat, r) => {
      expect(r.HydrateFallback).toBeTypeOf('function');
      expect(r.ErrorBoundary).toBeTypeOf('function');
    },
  );

  it('tiap halaman aplikasi punya judul tab sendiri', () => {
    const judul = semua(rute)
      .filter(([alamat, r]) => alamat.startsWith('/app') && !r.children)
      .map(([, r]) => (r.handle as { judul?: string } | undefined)?.judul);
    expect(judul.length).toBeGreaterThan(10);
    expect(judul.every(Boolean)).toBe(true);
    expect(new Set(judul).size).toBe(judul.length);
  });
});
