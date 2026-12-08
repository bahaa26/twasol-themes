// Motion is optional. All navigation uses ordinary links.
(() => {
  const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const orb = document.querySelector('.orb');
  let frame = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;

  function hide() {
    cancelAnimationFrame(frame);
    frame = 0;
    orb.classList.remove('visible');
  }

  function draw() {
    x += (targetX - x) * 0.25;
    y += (targetY - y) * 0.25;
    orb.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    frame = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.5
      ? requestAnimationFrame(draw)
      : 0;
  }

  function follow(event) {
    if (!media.matches || event.pointerType !== 'mouse') {
      hide();
      return;
    }
    targetX = event.clientX + 12;
    targetY = event.clientY + 12;
    if (!orb.classList.contains('visible')) {
      x = targetX;
      y = targetY;
      orb.classList.add('visible');
    }
    if (!frame) draw();
  }

  document.addEventListener('pointermove', follow, { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
  document.addEventListener('keydown', hide);
  window.addEventListener('blur', hide);
  media.addEventListener('change', hide);
})();
