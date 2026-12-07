import { countPrimes } from './core.js';
self.onmessage = ({ data }) => {
  const started = performance.now();
  try {
    const result = countPrimes(data.limit, value => self.postMessage({ type: 'progress', value }));
    self.postMessage({ type: 'success', ...result, elapsed: performance.now() - started });
  } catch (error) {
    self.postMessage({ type: 'error', message: error.message });
  }
};
