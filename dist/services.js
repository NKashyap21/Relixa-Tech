(() => {
  const section = document.querySelector('#solutions');
  const panels = [...section.querySelectorAll('.service-panel')];
  const links = [...section.querySelectorAll('.service-index a')];
  const picker = section.querySelector('select');
  const mobile = matchMedia('(max-width:760px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let frame = 0;
  let current = -1;

  function update() {
    frame = 0;
    const rects = panels.map(panel => panel.getBoundingClientRect());
    const height = window.innerHeight;
    const marker = mobile.matches ? Math.min(175, height * .45) : height * .38;
    let active = 0;
    rects.forEach((rect, index) => {
      if (rect.top <= marker) active = index;
      if (rect.top < height && rect.bottom > 0) {
        const offset = (height / 2 - rect.top - rect.height / 2) * .045;
        const pan = reduced.matches ? 0 : Math.max(-12, Math.min(12, offset));
        panels[index].style.setProperty('--pan', pan + 'px');
      }
    });
    if (current === active) return;
    if (current >= 0) links[current].removeAttribute('aria-current');
    links[active].setAttribute('aria-current','location');
    picker.value = panels[active].id;
    current = active;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  picker.parentElement.hidden = false;
  picker.addEventListener('change', () => {
    const panel = document.getElementById(picker.value);
    panel.focus({preventScroll:true});
    panel.scrollIntoView({behavior:reduced.matches ? 'instant' : 'smooth'});
  });
  const visibility = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      window.addEventListener('scroll',schedule,{passive:true});
      schedule();
    } else {
      window.removeEventListener('scroll',schedule);
    }
  });
  visibility.observe(section);
  window.addEventListener('resize',schedule);
  reduced.addEventListener('change',schedule);
  update();
})();
