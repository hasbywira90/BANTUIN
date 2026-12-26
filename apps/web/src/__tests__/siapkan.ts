/** Persiapan uji komponen: matcher jest-dom, IndexedDB tiruan, serta pengganti gulir dan `<dialog>` untuk jsdom. */
import type {} from '@testing-library/jest-dom/vitest';
import * as matcher from '@testing-library/jest-dom/matchers';
import 'fake-indexeddb/auto';
import { cleanup } from '@testing-library/react';
import { afterEach, expect } from 'vitest';

// Didaftarkan ke `expect` milik berkas ini. `jest-dom/vitest` mengimpor vitest sendiri, dan di
// Windows itu menjadi salinan kedua bila terminal dibuka dari `c:\` alih-alih `C:\`.
expect.extend(matcher);

afterEach(() => {
  cleanup();
  localStorage.clear();
});

window.scrollTo = () => {};

const proto = HTMLDialogElement.prototype;
if (typeof proto.showModal !== 'function') {
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  proto.close = function (this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}
