import { canvasPoint } from './core.js';

export function initializeCanvas(document, status) {
  const drawing = document.getElementById('drawing');
  const motion = document.getElementById('motion');
  const drawingContext = drawing.getContext('2d');
  const motionContext = motion.getContext('2d');

  if (!drawingContext || !motionContext) {
    document.getElementById('canvas-tools').hidden = true;
    document.getElementById('canvases').hidden = true;
    document.getElementById('canvas-error').hidden = false;
    return () => {};
  }

  const color = document.getElementById('color');
  const thickness = document.getElementById('width');
  const toggle = document.getElementById('toggle-motion');
  const section = document.getElementById('canvas');
  let pointer = null;
  let previous;
  let target = { x: 700, y: 200 };
  const circle = { x: 100, y: 200 };
  let frame = 0;
  let previousTime = 0;
  let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  function point(event, canvas) {
    return canvasPoint(event, canvas.getBoundingClientRect(), canvas.width, canvas.height);
  }

  drawing.addEventListener('pointerdown', event => {
    if (pointer !== null || event.button !== 0) return;
    pointer = event.pointerId;
    drawing.setPointerCapture(pointer);
    previous = point(event, drawing);
    drawingContext.fillStyle = color.value;
    drawingContext.beginPath();
    drawingContext.arc(previous.x, previous.y, Number(thickness.value) / 2, 0, Math.PI * 2);
    drawingContext.fill();
  });

  drawing.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    const next = point(event, drawing);
    drawingContext.beginPath();
    drawingContext.moveTo(previous.x, previous.y);
    drawingContext.lineTo(next.x, next.y);
    drawingContext.strokeStyle = color.value;
    drawingContext.lineWidth = Number(thickness.value);
    drawingContext.lineCap = 'round';
    drawingContext.stroke();
    previous = next;
  });

  drawing.addEventListener('lostpointercapture', event => {
    if (pointer === event.pointerId) pointer = null;
  });

  document.getElementById('clear').addEventListener('click', () => {
    drawingContext.clearRect(0, 0, drawing.width, drawing.height);
    status('Холст очищен.');
  });

  function drawMotion() {
    motionContext.clearRect(0, 0, motion.width, motion.height);
    motionContext.beginPath();
    motionContext.arc(target.x, target.y, 14, 0, Math.PI * 2);
    motionContext.strokeStyle = '#555';
    motionContext.stroke();
    motionContext.beginPath();
    motionContext.arc(circle.x, circle.y, 20, 0, Math.PI * 2);
    motionContext.fillStyle = color.value;
    motionContext.fill();
  }

  function animate(time) {
    const elapsed = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    previousTime = time;
    const step = Math.min(1, elapsed * 2);
    circle.x += (target.x - circle.x) * step;
    circle.y += (target.y - circle.y) * step;

    if (Math.hypot(circle.x - target.x, circle.y - target.y) < 3) {
      target = { x: target.x < 400 ? 720 : 80, y: 80 + Math.random() * 240 };
    }

    drawMotion();
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    previousTime = 0;
    toggle.textContent = running ? 'Приостановить анимацию' : 'Запустить анимацию';
    if (section.hidden || document.hidden) return;
    drawMotion();
    if (running) frame = requestAnimationFrame(animate);
  }

  motion.addEventListener('pointerdown', event => {
    target = point(event, motion);
    drawMotion();
  });

  color.addEventListener('input', drawMotion);
  toggle.addEventListener('click', () => {
    running = !running;
    syncMotion();
  });
  document.addEventListener('visibilitychange', syncMotion);
  return syncMotion;
}
