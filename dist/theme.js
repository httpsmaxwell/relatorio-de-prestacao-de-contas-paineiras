'use strict';
/* Sempre inicia no modo claro. A escolha vale só durante a visita (aba aberta). */
(function(){
  var root=document.documentElement,KEY='portal-tema';
  function read(){try{return sessionStorage.getItem(KEY)}catch(e){return null}}
  function save(v){try{sessionStorage.setItem(KEY,v)}catch(e){}}
  function apply(t){
    if(t==='dark')root.setAttribute('data-theme','dark');else root.removeAttribute('data-theme');
    var b=document.getElementById('theme-toggle');
    if(b){var d=t==='dark';b.setAttribute('aria-pressed',String(d));b.setAttribute('aria-label',d?'Mudar para o modo claro':'Mudar para o modo escuro');b.querySelector('.t-label').textContent=d?'Modo claro':'Modo escuro'}
  }
  const page = location.pathname.split('/').pop() || 'index.html';
  const legacyPages = {
    '#financeiro': 'mensal.html',
    '#pendencias': 'pendencias.html',
    '#documentos': 'documentos.html',
    '#revisao-integrada': 'revisao.html'
  };
  function moveLegacyLink() {
    if (page !== 'index.html') return;
    const hash = location.hash;
    const target = hash.startsWith('#pendencia-') ? 'pendencias.html' + hash : legacyPages[hash];
    if (target) location.replace(target);
  }
  moveLegacyLink();
  window.addEventListener('hashchange', moveLegacyLink);

  function installBottomNavigation() {
    const shortcuts = [
      ['Início', 'index.html#inicio'],
      ['Consumo', 'consumo.html'],
      ['Pendências', 'pendencias.html'],
      ['Buscar', 'lancamentos.html']
    ];
    const navigation = document.createElement('nav');
    navigation.className = 'bottom-nav';
    navigation.setAttribute('aria-label', 'Atalhos do portal');
    const home = page === 'index.html';
    const links = shortcuts.map(([label, href]) => {
      const link = document.createElement('a');
      link.textContent = label;
      link.href = href;
      navigation.append(link);
      return link;
    });
    function markCurrent() {
      const active = home ? 0 : page === 'consumo.html' ? 1 : page === 'pendencias.html' ? 2 : page === 'lancamentos.html' ? 3 : -1;
      links.forEach((link, index) => {
        if (index === active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    }
    document.querySelector('main').before(navigation);
    document.body.classList.add('has-bottom-nav');
    window.addEventListener('hashchange', markCurrent);
    markCurrent();
  }

  function installDesktopLayout(bar) {
    const desktop = matchMedia('(min-width: 1100px)');
    const index = document.querySelector('.home-index');
    const links = index ? [...index.querySelectorAll('a')] : [];
    const sections = links.map(link => document.querySelector(link.hash));
    let frame = 0;
    let compact = false;
    if (index) index.hidden = false;

    function update() {
      frame = 0;
      compact = desktop.matches && window.scrollY > (compact ? 40 : 95);
      bar.classList.toggle('compact-header', compact);
      if (!index || !desktop.matches) return;
      const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const headerBottom = bar.getBoundingClientRect().bottom;
      let current = 0;
      sections.forEach((section, position) => {
        const scrollMargin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
        const threshold = Math.max(headerBottom, scrollPadding + scrollMargin) + 2;
        if (section.getBoundingClientRect().top <= threshold) current = position;
      });
      const remaining = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      if (remaining <= 2) current = sections.length - 1;
      links.forEach((link, position) => {
        if (position === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    desktop.addEventListener('change', scheduleUpdate);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    update();
  }

  apply(read()==='dark'?'dark':'light');
  document.addEventListener('DOMContentLoaded',function(){
    var bar=document.querySelector('.top-inner');if(!bar)return;
    var nav=bar.querySelector('nav');
    if(nav){
      var menu=document.createElement('button');
      menu.type='button';
      menu.className='mobile-menu-toggle';
      menu.textContent='Menu';
      nav.id='menu-principal';
      menu.setAttribute('aria-controls',nav.id);
      menu.setAttribute('aria-expanded','false');
      bar.classList.add('has-mobile-menu');
      bar.insertBefore(menu,nav);
      function setMenu(open){menu.setAttribute('aria-expanded',String(open))}
      menu.addEventListener('click',function(){setMenu(menu.getAttribute('aria-expanded')!=='true')});
      nav.addEventListener('click',function(event){if(event.target.closest('a'))setMenu(false)});
      bar.addEventListener('keydown',function(event){
        if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'&&menu.offsetWidth){
          setMenu(false);
          menu.focus();
        }
      });
    }
    var b=document.createElement('button');b.type='button';b.id='theme-toggle';b.className='theme-toggle';
    b.innerHTML='<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><span class="t-label"></span>';
    var collapsibleHeader=matchMedia("(max-width:1280px)");
    function placeThemeButton(){
      var wasFocused=document.activeElement===b;
      if(nav&&collapsibleHeader.matches)nav.before(b);else bar.appendChild(b);
      if(wasFocused)b.focus({preventScroll:true});
    }
    placeThemeButton();
    collapsibleHeader.addEventListener("change",placeThemeButton);
    installBottomNavigation();
    installDesktopLayout(bar);
    if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      var items=document.querySelectorAll('.content>section,.home-document>section,.detail-main>section .panel,.metrics article,.topic-links a,.report-banner,.gap-card,.cards-two .panel,.insight');
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:0});
      items.forEach(function(el){if(el.closest('.reveal'))return;el.classList.add('reveal');io.observe(el)});
    }
    b.addEventListener('click',function(){var t=root.getAttribute('data-theme')==='dark'?'light':'dark';save(t);apply(t)});
    apply(root.getAttribute('data-theme')==='dark'?'dark':'light');
  });
})();
