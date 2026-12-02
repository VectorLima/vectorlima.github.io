(() => {
  const projects = [
    { name: 'A Cidade ON', word: 'acidade on', type: 'Jornalismo local', url: 'https://www.acidadeon.com/campinas/', file: 'acidadeon', text: 'Trabalhei no EPTV, tema WordPress do A Cidade ON. Integrei serviços via API REST e trabalhei no carregamento de imagens e fontes. Usei Core Web Vitals para localizar mudanças de layout e avaliar a estabilidade das páginas.' },
    { name: 'Quatro Cinco Um', word: '451', type: 'A revista dos livros', url: 'https://www.quatrocincoum.com.br/', file: '451', text: 'Desenvolvi páginas e funcionalidades para atender às necessidades editoriais da Quatro Cinco Um. Também refatorei o código existente e trabalhei na performance e na estabilidade da plataforma.' },
    { name: 'Revista Fórum', word: 'Fórum', type: 'Jornalismo digital', url: 'https://revistaforum.com.br/', file: 'forum', text: 'Trabalhei na criação e evolução das interfaces responsivas da revista, acompanhando a leitura das páginas em diferentes tamanhos de tela.' },
    { name: 'Vida Simples', word: 'Vida Simples', type: 'Revista e plataforma editorial', url: 'https://vidasimples.co/', file: 'vidasimples', text: 'Atuei no front-end da Vida Simples, construindo e mantendo páginas, componentes e interfaces responsivas. Também contribuí com funcionalidades de back-end e integrações. Hoje continuo trabalhando na plataforma, com ajustes visuais, melhorias de usabilidade, otimizações e manutenção.' }
  ];
  const el = id => document.getElementById(id);
  const stage = el('stage');
  const viewer = el('viewer');
  const buttons = projects.map((project, index) => {
    const button = document.createElement('button');
    button.textContent = project.name;
    button.onclick = () => select(index);
    el('selectors').append(button);
    return button;
  });
  let selected = 0;
  let sequence = 0;
  function select(index) {
    selected = (index + projects.length) % projects.length;
    const project = projects[selected];
    const token = ++sequence;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === selected)));
    el('wordmark').textContent = project.word;
    el('domain').textContent = new URL(project.url).hostname;
    el('cover').textContent = project.word;
    el('medium').textContent = 'Carregando captura do site público…';
    el('page').textContent = (selected + 1) + ' / ' + projects.length;
    el('client').textContent = project.name;
    el('category').textContent = project.type;
    el('contribution').textContent = project.text;
    el('shot').hidden = true;
    el('zoom').disabled = true;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const entrance = { duration: 470, easing: 'cubic-bezier(.2,.75,.25,1)' };
      document.querySelector('.device-wrap').animate([
        { opacity: .2, transform: 'perspective(1000px) rotateY(-9deg) translateX(25px)' },
        { opacity: 1, transform: 'none' }
      ], entrance);
      el('wordmark').animate([{ translate: '-4% 0' }, { translate: '0 0' }], entrance);
      el('caption').animate([{ opacity: .25, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], entrance);
    }
    el('visit').href = project.url;
    el('visit').textContent = 'Abrir página original ↗';
    const sources = ['./captures/' + project.file + '.jpg'];
    function load(i) {
      if (token !== sequence) return;
      if (i === sources.length) {
        el('medium').textContent = 'Captura indisponível · site no link abaixo';
        return;
      }
      const img = new Image();
      img.onload = () => {
        if (token !== sequence) return;
        el('shot').src = img.src;
        el('shot').alt = 'Página inicial de ' + project.name;
        el('shot').hidden = false;
        el('zoom').disabled = false;
        el('medium').textContent = 'Página inicial · ampliar captura';
      };
      img.onerror = () => load(i + 1);
      img.src = sources[i];
    }
    load(0);
  }
  el('prev').onclick = () => select(selected - 1);
  el('next').onclick = () => select(selected + 1);
  el('zoom').onclick = () => {
    el('expanded').src = el('shot').src;
    el('expanded').alt = el('shot').alt;
    el('light-title').textContent = projects[selected].name;
    viewer.showModal();
    viewer.append(cursor);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const start = el('shot').getBoundingClientRect();
      const end = el('expanded').getBoundingClientRect();
      if (end.width) el('expanded').animate([
        { transformOrigin: '0 0', transform: 'translate(' + (start.left - end.left) + 'px,' + (start.top - end.top) + 'px) scale(' + start.width / end.width + ')' },
        { transformOrigin: '0 0', transform: 'none' }
      ], { duration: 340, easing: 'cubic-bezier(.2,.75,.25,1)' });
    }
  };
  el('close').onclick = () => viewer.close();
  viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
  select(0);

  const motion = matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)');
  const cursor = document.querySelector('.cursor');
  const symbol = cursor.querySelector('span');
  viewer.addEventListener('close', () => {
    if (!viewer.open) document.body.append(cursor);
  });
  let targetX = 0, targetY = 0, ringX = 0, ringY = 0;
  let frame = 0, lastTime = 0, visible = false;

  function drawRing(time) {
    const elapsed = lastTime ? time - lastTime : 16;
    const easing = 1 - Math.exp(-elapsed / 43);
    ringX += (targetX - ringX) * easing;
    ringY += (targetY - ringY) * easing;
    const settled = Math.hypot(targetX - ringX, targetY - ringY) < 0.3;
    if (settled) { ringX = targetX; ringY = targetY; }
    cursor.style.transform = 'translate3d(' + ringX + 'px,' + ringY + 'px,0)';
    lastTime = settled ? 0 : time;
    frame = settled ? 0 : requestAnimationFrame(drawRing);
  }

  function hideRing() {
    cancelAnimationFrame(frame);
    frame = lastTime = 0;
    visible = false;
    document.documentElement.classList.remove('custom-pointer');
    cursor.classList.remove('visible', 'pressed');
  }

  document.addEventListener('pointermove', e => {
    if (!motion.matches || e.pointerType !== 'mouse') {
      hideRing();
      return;
    }
    targetX = e.clientX;
    targetY = e.clientY;
    if (!visible) {
      ringX = targetX;
      ringY = targetY;
      cursor.style.transform = 'translate3d(' + ringX + 'px,' + ringY + 'px,0)';
      visible = true;
      document.documentElement.classList.add('custom-pointer');
    }
    const control = e.target.closest('button:enabled, a, summary');
    let glyph = '';
    if (control === el('close')) glyph = '×';
    else if (control === el('zoom')) glyph = '+';
    else if (control === el('prev')) glyph = '←';
    else if (control === el('next')) glyph = '→';
    else if (control?.closest('#selectors')) glyph = '↔';
    else if (control?.matches('summary')) glyph = control.parentElement.open ? '−' : '+';
    else if (control) glyph = '↗';
    if (symbol.textContent !== glyph) symbol.textContent = glyph;
    cursor.classList.toggle('active', Boolean(control));
    cursor.classList.add('visible');
    if (!frame) frame = requestAnimationFrame(drawRing);
  });
  document.addEventListener('pointerdown', () => {
    if (visible) cursor.classList.add('pressed');
  });
  document.addEventListener('pointerup', () => cursor.classList.remove('pressed'));
  document.addEventListener('pointercancel', hideRing);
  document.addEventListener('keydown', hideRing);
  document.documentElement.onpointerleave = hideRing;
  window.addEventListener('blur', hideRing);
  motion.addEventListener('change', hideRing);
  stage.onpointermove = e => {
    if (!motion.matches || e.pointerType === 'touch') return;
    const rect = stage.getBoundingClientRect();
    stage.style.setProperty('--lift', ((e.clientY - rect.top) / rect.height * -4 + 2) + 'deg');
    stage.style.setProperty('--tilt', ((e.clientX - rect.left) / rect.width * 5 - 2.5) + 'deg');
  };
  stage.onpointerleave = () => {
    stage.style.removeProperty('--tilt');
    stage.style.removeProperty('--lift');
  };
})();
