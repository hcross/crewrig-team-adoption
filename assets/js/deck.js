/* Deck behaviour: chrome (act label, page number, act progress), theme,
   print options and the overflow audit used by scripts/check-slides.mjs. */
(function () {
  const params = new URLSearchParams(location.search);
  const root = document.documentElement;

  // ---- Theme: ?theme=dark|light, else last choice, else light. Key "T" toggles.
  const stored = (() => { try { return localStorage.getItem('deck-theme'); } catch (e) { return null; } })();
  const theme = params.get('theme') || stored || 'light';
  if (theme === 'dark') root.classList.add('theme-dark');
  function toggleTheme() {
    const dark = root.classList.toggle('theme-dark');
    try { localStorage.setItem('deck-theme', dark ? 'dark' : 'light'); } catch (e) { /* private mode */ }
  }
  window.addEventListener('storage', (e) => {
    if (e.key === 'deck-theme') root.classList.toggle('theme-dark', e.newValue === 'dark');
  });

  const isAudit = params.has('audit');
  if (isAudit) root.classList.add('audit');

  // ---- Chrome on every slide
  const ACTS = ['Ouverture', 'Acte 1', 'Acte 2', 'Acte 3', 'Clôture'];
  const sections = Array.from(document.querySelectorAll('.reveal .slides > section'));
  const total = sections.length;
  sections.forEach((s, i) => {
    const frame = s.querySelector('.frame');
    if (!frame) return;
    const act = Number(s.dataset.act || 0);
    const top = document.createElement('div');
    top.className = 'chrome-top';
    const label = s.dataset.label ? ' — ' + s.dataset.label : '';
    top.innerHTML = '<span class="act"><b>' + ACTS[act] + '</b>' + label + '</span>' +
      '<span>' + String(i + 1).padStart(2, '0') + ' / ' + total + '</span>';
    const bottom = document.createElement('div');
    bottom.className = 'chrome-bottom';
    bottom.innerHTML = '<span>crewrig · du bricolage individuel à l’équipe augmentée</span>' +
      '<span class="acts">' + ACTS.map((_, k) => '<i class="' + (k <= act ? 'on' : '') + '"></i>').join('') + '</span>';
    frame.appendChild(top);
    frame.appendChild(bottom);
  });

  const audit = isAudit || params.has('print-pdf');
  Reveal.initialize({
    width: 1280, height: 720, margin: 0, minScale: 0.1, maxScale: 3,
    center: false, hash: true, controls: !audit, progress: !audit, slideNumber: false,
    transition: audit ? 'none' : 'fade', transitionSpeed: 'fast', backgroundTransition: 'none',
    pdfSeparateFragments: false, pdfMaxPagesPerSlide: 1,
    showNotes: params.has('notes') ? 'separate-page' : false,
    keyboard: { 84: toggleTheme }, // T
    plugins: [RevealNotes]
  }).then(() => {
    if (!isAudit) return;
    // Overflow audit: any descendant whose box leaves the 1280×720 frame, or any
    // text block whose content is clipped, is reported.
    const report = [];
    sections.forEach((s, i) => {
      const frame = s.querySelector('.frame');
      if (!frame) return;
      Reveal.slide(i);
      const fr = frame.getBoundingClientRect();
      const sc = fr.width / 1280;
      frame.querySelectorAll('*').forEach((el) => {
        if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        const out = r.left < fr.left - 1 || r.top < fr.top - 1 || r.right > fr.right + 1 || r.bottom > fr.bottom + 1;
        const clipped = el.scrollHeight > el.clientHeight + 2 && getComputedStyle(el).overflow === 'hidden' && el !== frame;
        const sw = el.scrollWidth > el.clientWidth + 2 && /^(P|H1|H2|H3|H4|SPAN|DIV|LI)$/.test(el.tagName) && getComputedStyle(el).whiteSpace === 'nowrap';
        if (out || clipped || sw) {
          el.classList.add('overflow-flag');
          const cls = typeof el.className === 'string' ? el.className : '';
          report.push('slide ' + (i + 1) + ': <' + el.tagName.toLowerCase() + ' class="' + cls + '"> ' +
            (el.textContent || '').trim().slice(0, 50) + ' [' + Math.round((r.right - fr.left) / sc) + ',' + Math.round((r.bottom - fr.top) / sc) + ']');
        }
      });
      // SVG text must stay inside its own svg viewport
      frame.querySelectorAll('svg.dg').forEach((svg) => {
        const sr = svg.getBoundingClientRect();
        svg.querySelectorAll('text').forEach((t) => {
          const r = t.getBoundingClientRect();
          if (r.left < sr.left - 2 || r.right > sr.right + 2 || r.top < sr.top - 2 || r.bottom > sr.bottom + 2) {
            report.push('slide ' + (i + 1) + ': svg text outside viewport: ' + t.textContent.trim().slice(0, 50));
          }
          if (r.right > fr.right || r.bottom > fr.bottom) report.push('slide ' + (i + 1) + ': svg text outside frame: ' + t.textContent.trim());
        });
      });
    });
    const pre = document.createElement('pre');
    pre.id = 'audit-report';
    pre.textContent = report.length ? report.join('\n') : 'AUDIT-OK';
    pre.style.display = 'none';
    document.body.appendChild(pre);
    Reveal.slide(Number(params.get('slide') || 0));
  });
})();
