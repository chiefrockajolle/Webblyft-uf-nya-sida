/* =========================================================
   Webblyft UF – mobil
   På smala skärmar blir långa staplar till sveprader med prickar,
   och "Vad ingår" blir en lista man fäller ut. Datorn påverkas inte.
   ========================================================= */

(window.contentReady || Promise.resolve()).then(() => {
  const mq = window.matchMedia('(max-width: 860px)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Sveprader med prickar ---------- */
  document.querySelectorAll('.swipe').forEach((row) => {
    const items = () => [...row.children].filter((el) => el.offsetParent !== null);
    const dots = document.createElement('div');
    dots.className = 'swipe-dots';
    dots.setAttribute('aria-hidden', 'true');
    row.after(dots);

    // Visa korten i den ordning de syns (priserna har egen ordning på mobilen)
    const ordered = () => items().sort((a, b) => a.offsetLeft - b.offsetLeft);

    const build = () => {
      dots.replaceChildren(...ordered().map((el) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.tabIndex = -1;
        b.addEventListener('click', () => row.scrollTo({ left: el.offsetLeft - row.offsetLeft - parseFloat(getComputedStyle(row).paddingLeft), behavior: 'smooth' }));
        return b;
      }));
      update();
    };

    const update = () => {
      const list = ordered();
      if (!list.length) return;
      const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
      const x = row.scrollLeft + pad;
      let best = 0;
      list.forEach((el, i) => {
        if (Math.abs(el.offsetLeft - row.offsetLeft - x) < Math.abs(list[best].offsetLeft - row.offsetLeft - x)) best = i;
      });
      if (row.scrollLeft + row.clientWidth >= row.scrollWidth - 4) best = list.length - 1;
      [...dots.children].forEach((d, i) => d.classList.toggle('is-active', i === best));
    };

    let raf = 0;
    row.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    build();
    mq.addEventListener('change', build);

    // En liten vink första gången raden syns: den glider en bit och tillbaka
    if (!reduceMotion && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting || !mq.matches) return;
          io.disconnect();
          if (row.scrollLeft > 0) return;
          setTimeout(() => {
            row.scrollTo({ left: 56, behavior: 'smooth' });
            setTimeout(() => row.scrollTo({ left: 0, behavior: 'smooth' }), 520);
          }, 350);
        });
      }, { threshold: 0.6 });
      io.observe(row);
    }
  });

  /* ---------- "Vad ingår": tryck för att fälla ut ---------- */
  const incs = [...document.querySelectorAll('.inc')];
  incs.forEach((inc, i) => {
    const title = inc.querySelector('.inc__title');
    if (!title) return;
    const toggle = () => {
      if (!mq.matches) return;
      const open = !inc.classList.contains('is-open');
      incs.forEach((x) => { x.classList.remove('is-open'); x.querySelector('.inc__title')?.setAttribute('aria-expanded', 'false'); });
      inc.classList.toggle('is-open', open);
      title.setAttribute('aria-expanded', String(open));
    };
    const setRole = () => {
      if (mq.matches) {
        title.setAttribute('role', 'button');
        title.tabIndex = 0;
        title.setAttribute('aria-expanded', String(inc.classList.contains('is-open')));
      } else {
        title.removeAttribute('role');
        title.removeAttribute('tabindex');
        title.removeAttribute('aria-expanded');
      }
    };
    if (i === 0) inc.classList.add('is-open');
    title.addEventListener('click', toggle);
    title.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    setRole();
    mq.addEventListener('change', setRole);
  });
});
