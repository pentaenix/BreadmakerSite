/* Keep the long trip to Download brief, without an abrupt jump. */
(() => {
  const section = document.getElementById('download');
  if (!section) return;

  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
    root.classList.remove('download-scrolling');
  }

  function jump(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey
        || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    cancel();

    const start = scrollY;
    const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const top = Math.max(0, Math.min(
      section.getBoundingClientRect().top + start - offset,
      root.scrollHeight - innerHeight
    ));
    if (location.hash !== '#download') history.pushState(null, '', '#download');

    if (motion.matches) {
      window.scrollTo({top, behavior:'instant'});
      section.focus({preventScroll:true});
      return;
    }

    root.classList.add('download-scrolling');
    const started = performance.now();
    function step(now) {
      const progress = motion.matches ? 1 : Math.min(1, (now - started) / 420);
      const eased = 1 - (1 - progress) ** 3;
      window.scrollTo({top:start + (top - start) * eased, behavior:'instant'});
      if (progress < 1) frame = requestAnimationFrame(step);
      else {
        cancel();
        section.focus({preventScroll:true});
      }
    }
    frame = requestAnimationFrame(step);
  }

  document.querySelectorAll('a[href="#download"]').forEach(link => {
    link.addEventListener('click', jump);
  });
  addEventListener('wheel', cancel, {passive:true});
  addEventListener('touchstart', cancel, {passive:true});
  addEventListener('keydown', event => {
    if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)) cancel();
  });
  addEventListener('pagehide', cancel);
})();
