import { parseLimit } from './core.js';
import { initializeHistory } from './history.js';
import { initializeCanvas } from './canvas.js';

const byId = id => document.getElementById(id);
const showStatus = text => { byId('status').textContent = text; };
const syncMotion = initializeCanvas(document, showStatus);
initializeHistory(document, () => {
  showStatus('');
  syncMotion();
});

const limitInput = byId('limit');
const calculate = byId('calculate');
const cancel = byId('cancel');
const progress = byId('progress');
const result = byId('result');
let worker = null;

function setBusy(busy) {
  limitInput.disabled = busy;
  calculate.disabled = busy;
  cancel.disabled = !busy;
}

function stopWorker() {
  worker?.terminate();
  worker = null;
  setBusy(false);
}

function showError(message) {
  stopWorker();
  progress.hidden = true;
  result.textContent = message;
  result.classList.add('error');
}

byId('worker-form').addEventListener('submit', event => {
  event.preventDefault();
  if (worker) return;
  let limit;
  result.classList.remove('error');
  limitInput.removeAttribute('aria-invalid');

  try {
    limit = parseLimit(limitInput.value);
  } catch (error) {
    showError(error.message);
    limitInput.setAttribute('aria-invalid', 'true');
    limitInput.focus();
    return;
  }

  try {
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  } catch {
    showError('Не удалось запустить Web Worker.');
    return;
  }

  setBusy(true);
  progress.hidden = false;
  progress.value = 0;
  result.textContent = 'Идёт вычисление. Можно перейти на Canvas и продолжить рисовать.';

  worker.onmessage = ({ data }) => {
    if (data.type === 'progress') {
      progress.value = data.value;
      return;
    }
    if (data.type === 'error') {
      showError(data.message);
      return;
    }
    progress.value = 100;
    const count = data.count.toLocaleString('ru-RU');
    const sum = data.sum.toLocaleString('ru-RU');
    const seconds = (data.elapsed / 1000).toLocaleString('ru-RU', { maximumFractionDigits: 2 });
    result.textContent = `Вычисление завершено. Простых чисел: ${count}. Сумма: ${sum}. Время: ${seconds} с.`;
    stopWorker();
  };

  worker.onerror = event => {
    event.preventDefault();
    showError('Не удалось выполнить вычисление. Проверьте запуск через HTTP и повторите попытку.');
  };
  worker.postMessage({ limit });
});

cancel.addEventListener('click', () => {
  stopWorker();
  progress.hidden = true;
  result.textContent = 'Вычисление отменено.';
});
