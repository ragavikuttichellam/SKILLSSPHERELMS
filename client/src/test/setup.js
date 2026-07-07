import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

if (!globalThis.DOMMatrix) {
  globalThis.DOMMatrix = class DOMMatrix {
    constructor() {
      this.is2D = true;
    }
  };
}

// Ensure fetch/request/abort types are consistent between jsdom and Node/undici.
if (typeof window !== 'undefined') {
  if (typeof global.Request === 'undefined' && typeof window.Request !== 'undefined') {
    global.Request = window.Request;
  }
  if (typeof global.Headers === 'undefined' && typeof window.Headers !== 'undefined') {
    global.Headers = window.Headers;
  }
  if (typeof global.Response === 'undefined' && typeof window.Response !== 'undefined') {
    global.Response = window.Response;
  }
  if (typeof global.AbortController === 'undefined' && typeof window.AbortController !== 'undefined') {
    global.AbortController = window.AbortController;
  }
  if (typeof global.AbortSignal === 'undefined' && typeof window.AbortSignal !== 'undefined') {
    global.AbortSignal = window.AbortSignal;
  }
}

afterEach(() => {
  cleanup();
  if (typeof localStorage !== 'undefined' && localStorage?.clear) {
    localStorage.clear();
  }
});
