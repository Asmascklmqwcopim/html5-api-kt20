export function parseLimit(value) {
  if (!/^\d+$/.test(String(value).trim())) throw new Error('Введите целое число.');
  const limit = Number(value);
  if (!Number.isSafeInteger(limit) || limit < 2 || limit > 20_000_000) throw new Error('Число должно быть от 2 до 20 000 000.');
  return limit;
}

export function countPrimes(limit, progress = () => {}) {
  limit = parseLimit(limit);
  let count = 1;
  let sum = 2;
  for (let n = 3; n <= limit; n += 2) {
    let prime = true;
    for (let d = 3; d * d <= n; d += 2) {
      if (n % d === 0) {
        prime = false;
        break;
      }
    }
    if (prime) {
      count += 1;
      sum += n;
    }
    if (n % 50000 === 1) progress(Math.min(99, Math.floor(n / limit * 100)));
  }
  return { count, sum };
}
export function canvasPoint(event, rect, width, height) {
  return { x: (event.clientX - rect.left) * width / rect.width, y: (event.clientY - rect.top) * height / rect.height };
}
