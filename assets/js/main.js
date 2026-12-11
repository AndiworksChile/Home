/* Botones de navegación principal (hijos directos de #choice-list): cada uno
   tiene tema propio y entra en la coreografía de I18N.buttons por índice
   (mismo orden que en index.html). */
const buttons = [...document.querySelectorAll('#choice-list > .choice-btn')];
const langButtons = [...document.querySelectorAll('.lang-btn')];
const leftArrow = document.querySelector('#choice-list .hover-arrow-left');
const rightArrow = document.querySelector('#choice-list .hover-arrow-right');
const choiceList = document.querySelector('#choice-list');
const homeCard = document.querySelector('.home-card');
const bioPanel = document.querySelector('#bio-panel');
const bioBackBtn = document.querySelector('#bio-back');
const socialLinks = [...document.querySelectorAll('.social-link')];

/* Envoltorio de analítica: nunca debe poder romper la página (por eso el
   try/catch adentro de AW.trackEvent, en assets/js/analytics.js). Si ese
   script no cargó (bloqueador de anuncios, etc.) esto simplemente no hace nada. */
function trackEvent(name, params) {
  if (window.AW && typeof window.AW.trackEvent === 'function') window.AW.trackEvent(name, params);
}
const themes = ['theme-gray', 'theme-red', 'theme-blue', 'theme-green', 'theme-yellow', 'theme-purple'];
let bioActive = false;     /* mientras es true, el fondo atenuado del botón "Historia" queda fijo */
const prefersReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canAnimate = !prefersReduce && typeof document.createElement('div').animate === 'function';
const IS_TOUCH = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
if (IS_TOUCH) document.body.classList.add('is-touch');
/* Las flechas parten en el primer botón VISIBLE (hoy "Catálogo Paramétrico" va oculto). */
let lastIndex = Math.max(0, buttons.findIndex((b) => !b.hidden));

const I18N = {
  es: {
    eyebrow: '¡Hola, bienvenido!',
    title: '¿Qué quieres hacer?',
    subtitle: 'AndiWorks + Mueblería y diseño personalizado',
    open: 'Abierto ahora',
    closed: 'Cerrado ahora',
    soon: 'Próximamente',
    /* Textos que no se ven pero leen los lectores de pantalla (aria-label). */
    a11y: { nav: 'Navegación principal', bio: 'Historia de AndiWorks', socials: 'Redes sociales' },
    wa: {
      hello: 'Hola AndiWorks',
      idea: 'Hola AndiWorks, quiero hablar contigo',
      quote: '¡Hola! Quiero cotizar un trabajo de corte y grabado láser.\nAdjunto mi archivo en formato vectorial (.dxf, .dwg o .ai), diferenciando las líneas de corte y de grabado.\nQuedo atento a tu respuesta, ¡gracias!',
    },
    buttons: [
      { default: 'Catálogo Paramétrico', hover: 'Ver catálogo' },
      { default: 'Catálogo Láser', hover: 'Ver catálogo láser' },
      { default: 'Servicio de corte y grabado láser', hover: 'Cotiza tu trabajo' },
      { default: 'Diseñar una idea', hover: 'Hablemos' },
      { default: 'Historia', hover: 'Por dónde empezamos' },
    ],
    bio: {
      title: 'Historia',
      back: 'Volver al menú',
      text: [
        '<strong>Somos una gran empresa... compuesta por una persona.</strong>',
        'Soy Andrés Baeza Jordán, tengo {edad} años, soy arquitecto de profesión y desde siempre me ha apasionado diseñar y fabricar cosas.',
        'Hace {anios} años decidí dejar mi trabajo tradicional para emprender por mi cuenta. Comencé fabricando letreros, stands, exhibidores y otros productos personalizados para marcas y emprendimientos. Esa etapa me permitió mucho más que aprender a fabricar: aprendí a trabajar con clientes, materiales, proveedores, tiempos, entregas y todos esos detalles que aparecen cuando una idea deja de estar en el computador y se convierte en algo real. Poco a poco, fui construyendo AndiWorks mientras seguía aprendiendo y experimentando por mi cuenta.',
        'Hoy quiero volver a juntar dos cosas que han estado presentes durante toda mi vida: <strong>el diseño y la fabricación</strong>.',
        'Quiero diseñar y fabricar muebles que formen parte de nuestros espacios y de nuestra vida cotidiana: muebles bien diseñados, que puedas adaptar a tus necesidades y gustos sin tener que diseñarlos desde cero.',
        '<em>La idea es sencilla:</em> eliges un mueble, lo personalizas según como lo quieras —sus medidas, distribución, puertas, cajones, materiales o terminaciones—, ves en <em>tiempo real</em> cómo va quedando y, cuando estás conforme con el resultado, <em>lo mandas a fabricar.</em>',
        'Para hacer esto posible estoy desarrollando una experiencia de diseño desde el navegador, apoyada en diseño paramétrico, fabricación digital y automatización. La tecnología permite que muchas de las decisiones que normalmente requieren planos, programas especializados y varias conversaciones puedan convertirse en una experiencia mucho más simple y directa.',
        '<strong>No se trata solamente de elegir un mueble que ya existe. La idea es que puedas tomar un diseño, adaptarlo a tu espacio y terminar con un mueble que realmente sientas tuyo.</strong>',
        'Este es el comienzo de una nueva etapa para AndiWorks. Actualmente cuento con un nuevo espacio de trabajo en el sector sur de Barrio Matta, en Santiago de Chile, equipado con las herramientas y máquinas necesarias para desarrollar proyectos de distintas escalas, desde productos personalizados hasta mobiliario de mayor tamaño. Desde aquí estoy llevando toda la experiencia acumulada durante estos años hacia una nueva forma de diseñar y fabricar.',
        '<strong>Me encantaría que formes parte de esta historia.</strong> Puedes seguirme en Instagram para ver cómo va tomando forma AndiWorks, o escribirme si tienes una idea, un proyecto o simplemente algo que te gustaría fabricar. Quizás podamos diseñarlo y construirlo juntos.',
      ],
    },
  },
  en: {
    eyebrow: 'Hi, welcome!',
    title: 'What would you like to do?',
    subtitle: 'AndiWorks + Custom furniture and design',
    open: 'Open now',
    closed: 'Closed now',
    soon: 'Coming soon',
    a11y: { nav: 'Main navigation', bio: 'The AndiWorks story', socials: 'Social media' },
    wa: {
      hello: 'Hi AndiWorks',
      idea: "Hi AndiWorks, I'd like to talk with you",
      quote: "Hi! I'd like a quote for a laser cutting and engraving job.\nI'm attaching my file in vector format (.dxf, .dwg or .ai), with cutting and engraving lines kept separate.\nLooking forward to your reply, thanks!",
    },
    buttons: [
      { default: 'Parametric Catalogue', hover: 'See catalogue' },
      { default: 'Laser Catalogue', hover: 'See laser catalogue' },
      { default: 'Laser cutting & engraving service', hover: 'Get a quote' },
      { default: 'Design an idea', hover: "Let's talk" },
      { default: 'Story', hover: 'Where we start' },
    ],
    bio: {
      title: 'Story',
      back: 'Back to menu',
      text: [
        "<strong>We're a big company... made up of one person.</strong>",
        "I'm Andrés Baeza Jordán, I'm {edad}, an architect by training, and I've always been passionate about designing and making things.",
        '{anios} years ago I decided to leave my traditional job to start my own business. I began by making signs, stands, displays and other custom products for brands and small businesses. That stage taught me much more than how to build things: I learned to work with clients, materials, suppliers, timelines, deliveries and all those details that show up when an idea leaves the computer and becomes something real. Little by little, I built AndiWorks while I kept learning and experimenting on my own.',
        'Today I want to bring together two things that have been part of my whole life: <strong>design and fabrication</strong>.',
        'I want to design and make furniture that becomes part of our spaces and our everyday lives: well-designed furniture that you can adapt to your needs and taste without having to design it from scratch.',
        "<em>The idea is simple:</em> you choose a piece, customise it the way you want it —its dimensions, layout, doors, drawers, materials or finishes—, see how it's coming together in <em>real time</em> and, once you're happy with the result, <em>you send it off to be made.</em>",
        "To make this possible I'm building a design experience that runs in the browser, powered by parametric design, digital fabrication and automation. Technology lets many of the decisions that usually require drawings, specialised software and several conversations become a much simpler and more direct experience.",
        "<strong>It's not just about choosing a piece of furniture that already exists. The idea is that you can take a design, adapt it to your space and end up with furniture that truly feels like yours.</strong>",
        "This is the beginning of a new chapter for AndiWorks. I now have a new workshop in the south of Barrio Matta, in Santiago, Chile, equipped with the tools and machines needed to take on projects of different scales, from custom products to larger furniture. This is where I'm taking all the experience gathered over these years towards a new way of designing and making.",
        "<strong>I'd love for you to be part of this story.</strong> You can follow me on Instagram to see how AndiWorks is taking shape, or write to me if you have an idea, a project or simply something you'd like to have made. Maybe we can design and build it together.",
      ],
    },
  },
  zh: {
    eyebrow: '你好，欢迎！',
    title: '你想做什么？',
    subtitle: 'AndiWorks + 定制家具与设计',
    open: '现在营业',
    closed: '现在休息',
    soon: '敬请期待',
    a11y: { nav: '主导航', bio: 'AndiWorks 的故事', socials: '社交媒体' },
    wa: {
      hello: '你好 AndiWorks',
      idea: '你好 AndiWorks，我想和你聊聊',
      quote: '你好！我想为激光切割和雕刻工作询价。\n附上我的矢量格式文件（.dxf、.dwg 或 .ai），切割线和雕刻线已区分。\n期待你的回复，谢谢！',
    },
    buttons: [
      { default: '参数化产品目录', hover: '查看目录' },
      { default: '激光产品目录', hover: '查看激光产品目录' },
      { default: '激光切割与雕刻服务', hover: '获取报价' },
      { default: '设计一个想法', hover: '聊一聊' },
      { default: '故事', hover: '从哪里开始' },
    ],
    bio: {
      title: '故事',
      back: '返回菜单',
      text: [
        '<strong>我们是一家“大公司”……其实只有我一个人。</strong>',
        '我是安德烈斯·巴埃萨·霍尔丹（Andrés Baeza Jordán），{edad}岁，建筑师出身，一直热爱设计和制作各种东西。',
        '{anios}年前，我决定辞去传统工作，自己创业。最初为品牌和创业者制作招牌、展台、展示架以及其他定制产品。那段经历让我学到的远不止制作本身：我学会了如何与客户、材料、供应商、工期和交付打交道，以及处理一个想法从电脑走向现实时出现的种种细节。就这样，我一边学习、一边尝试，一点一点地建立起了 AndiWorks。',
        '如今，我想把贯穿我一生的两件事重新结合在一起：<strong>设计与制造</strong>。',
        '我想设计并制作能够融入我们空间和日常生活的家具：设计精良、可以根据你的需求和喜好调整，而无需从零开始设计。',
        '<em>想法很简单：</em>你选择一件家具，按自己的想法进行定制——尺寸、布局、门、抽屉、材料或表面处理——<em>实时</em>看到它的样子，满意之后，<em>就可以下单制作。</em>',
        '为了实现这一点，我正在开发一种在浏览器中进行设计的体验，基于参数化设计、数字化制造和自动化。技术可以让许多通常需要图纸、专业软件和多次沟通的决定，变成一种更简单、更直接的体验。',
        '<strong>这不仅仅是挑选一件现成的家具。而是让你可以拿一个设计，根据你的空间进行调整，最终得到一件真正属于你的家具。</strong>',
        '这是 AndiWorks 新阶段的开始。目前我在智利圣地亚哥 Barrio Matta 南区拥有一个新的工作空间，配备了所需的工具和机器，可以承接不同规模的项目，从定制产品到大型家具。正是在这里，我把这些年积累的经验带向一种全新的设计与制造方式。',
        '<strong>我很希望你能成为这个故事的一部分。</strong>欢迎在 Instagram 上关注我，看看 AndiWorks 是如何一步步成形的；如果你有想法、项目，或者只是想做点什么，也欢迎写信给我。也许我们可以一起设计、一起把它做出来。',
      ],
    },
  },
};
let currentLang = 'es';
let langGen = 0;

const FADE_OUT = [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(2.5px)' }];
const FADE_IN = [{ opacity: 0, filter: 'blur(2.5px)' }, { opacity: 1, filter: 'blur(0)' }];
let swapAnims = [];
function killSwap() {
  swapAnims.forEach((a) => a.cancel());
  swapAnims = [];
}

function setTheme(name) {
  document.body.classList.remove(...themes);
  document.body.classList.add(themes.includes(`theme-${name}`) ? `theme-${name}` : 'theme-gray');
}

/* Posiciona un par de flechas junto a un botón cualquiera dentro de `container`. */
function positionArrowsIn(container, left, right, button) {
  if (!button || !container || !left || !right) return;
  const list = container.getBoundingClientRect();
  const rect = button.getBoundingClientRect();
  const arrowH = left.offsetHeight || 24;
  const y = Math.max(0, rect.top - list.top + (rect.height - arrowH) / 2);
  left.style.transform = `translateY(${y}px)`;
  right.style.transform = `translateY(${y}px)`;
}
function positionArrowsAt(button) {
  positionArrowsIn(choiceList, leftArrow, rightArrow, button);
}
function moveArrows(index) {
  positionArrowsAt(buttons[index]);
}

const labelLogoTpl = document.querySelector('#tpl-label-logo');

function setLabel(button, label) {
  const el = button.querySelector('.choice-label');
  if (!el) return;
  el.textContent = label;
  /* Botones con data-hover-logo (hoy "Diseñar una idea" → "Hablemos"):
     el texto de hover va acompañado del logo de la app. */
  if (labelLogoTpl && button.hasAttribute('data-hover-logo') && label === button.dataset.labelHover) {
    el.appendChild(labelLogoTpl.content.cloneNode(true));
  }
}

/* Atenúa las cotas del fondo (assets/js/fondo-cotas.js) mientras se pasa
   sobre un botón o está abierta "Historia", para que el texto mande. */
function setBgDim(active) {
  document.body.classList.toggle('bg-dim', active);
}

/* Botón presionado: naranjo sólido (ver .is-pressed en styles.css). Un toque
   rápido dura muy poco para que :active alcance a verse, así que se sostiene
   un momento; si el botón navega, queda así hasta que la página se va. */
function pressFlash(button, stay) {
  button.classList.add('is-pressed');
  clearTimeout(button._pressTimer);
  if (!stay) button._pressTimer = setTimeout(() => button.classList.remove('is-pressed'), 380);
}
/* Safari en iOS sólo aplica :active si hay algún listener de toque. */
document.addEventListener('touchstart', () => {}, { passive: true });

function texts() {
  return I18N[currentLang] || I18N.es;
}

/* Hora actual EN SANTIAGO (no la del visitante): quien entra desde otro país
   debe ver si el taller está abierto según la hora de Chile. Intl ya conoce
   el horario de verano chileno. Devuelve { day: 0-6 (0 = domingo), minutes }. */
function santiagoNow() {
  const now = new Date();
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Santiago', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    }).formatToParts(now);
    const get = (type) => (parts.find((p) => p.type === type) || {}).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    const minutes = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
    if (day >= 0 && !Number.isNaN(minutes)) return { day, minutes };
  } catch (e) {}
  return { day: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };   /* navegador sin Intl: hora local */
}

/* Fechas que avanzan solas: la edad (nacimiento 17-03-1995) y los años desde
   que partió AndiWorks (2018), calculados con la fecha de Santiago. */
const BIRTH = { y: 1995, m: 3, d: 17 };
const START_YEAR = 2018;
function santiagoDate() {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Santiago', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
    const get = (type) => parseInt((parts.find((p) => p.type === type) || {}).value, 10);
    const y = get('year'); const m = get('month'); const d = get('day');
    if (y && m && d) return { y, m, d };
  } catch (e) {}
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
}
function bioVars() {
  const t = santiagoDate();
  const birthdayPassed = t.m > BIRTH.m || (t.m === BIRTH.m && t.d >= BIRTH.d);
  return { edad: t.y - BIRTH.y - (birthdayPassed ? 0 : 1), anios: t.y - START_YEAR };
}
/* Reemplaza {edad} y {anios} en los textos de la Historia. */
function fillBio(html) {
  const v = bioVars();
  return html.replace(/\{edad\}/g, v.edad).replace(/\{anios\}/g, v.anios);
}

function updateOpenStatus() {
  const line = document.querySelector('#status-line');
  const text = document.querySelector('#status-text-home');
  const { day, minutes } = santiagoNow();
  const open = (day >= 1 && day <= 5 && minutes >= 540 && minutes < 1080) || (day === 6 && minutes >= 600 && minutes < 840);
  line.classList.toggle('is-open', open);
  line.classList.toggle('is-closed', !open);
  text.textContent = open ? texts().open : texts().closed;
}

function applyLang(lang, animate) {
  currentLang = I18N[lang] ? lang : 'es';
  const t = texts();
  langGen += 1;
  const gen = langGen;
  document.documentElement.lang = currentLang;
  langButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.lang === currentLang));
  try { localStorage.setItem('aw-lang', currentLang); } catch (e) {}

  const eyebrow = document.querySelector('#home-eyebrow');
  const title = document.querySelector('#home-title');
  const subtitle = document.querySelector('#home-subtitle');
  const statusText = document.querySelector('#status-text-home');
  const bioTitleEl = document.querySelector('.bio-title');
  const bioTextEls = [...document.querySelectorAll('.bio-text')];
  const textEls = [eyebrow, title, subtitle, statusText, ...buttons.map((b) => b.querySelector('.choice-label'))].filter(Boolean);

  const applyAll = () => {
    eyebrow.textContent = t.eyebrow;
    title.textContent = t.title;
    subtitle.textContent = t.subtitle;
    buttons.forEach((button, i) => {
      const bt = t.buttons[i];
      if (!bt) return;
      button.dataset.labelDefault = bt.default;
      button.dataset.labelHover = bt.hover;
      if (!button.matches(':hover, :focus')) setLabel(button, bt.default);
    });
    /* Sección "Historia": no entra en la coreografía de fade/FLIP de arriba
       (solo se ve si esa sección está abierta) — basta con cambiar el texto. */
    if (bioTitleEl) bioTitleEl.textContent = t.bio.title;
    /* innerHTML (no textContent) para conservar <strong>/<em> del texto — el
       contenido viene solo del objeto I18N de arriba, nunca de input externo. */
    bioTextEls.forEach((el, i) => { if (t.bio.text[i] != null) el.innerHTML = fillBio(t.bio.text[i]); });
    if (bioBackBtn) bioBackBtn.textContent = t.bio.back;
    /* Mensajes de WhatsApp prellenados en el idioma de la página. */
    const waHref = (msg) => `https://wa.me/56953706307?text=${encodeURIComponent(msg)}`;
    const waLinks = { 'laser-cotizador': t.wa.quote, 'disenar-idea': t.wa.idea };
    buttons.forEach((b) => { if (waLinks[b.dataset.trackId]) b.href = waHref(waLinks[b.dataset.trackId]); });
    socialLinks.forEach((a) => { if (a.dataset.brand === 'whatsapp') a.href = waHref(t.wa.hello); });
    /* Etiquetas para lectores de pantalla (el HTML trae las de español). */
    homeCard.setAttribute('aria-label', t.a11y.nav);
    bioPanel.setAttribute('aria-label', t.a11y.bio);
    const socialsNav = document.querySelector('.socials');
    if (socialsNav) socialsNav.setAttribute('aria-label', t.a11y.socials);
    updateOpenStatus();
  };

  if (!animate || !canAnimate) {
    applyAll();
    moveArrows(lastIndex);
    return;
  }

  killSwap();
  /* .home-menu es display:contents (sin caja propia) salvo en el teléfono
     horizontal: en ese caso se animan sus hijos, si no, el bloque entero. */
  const flipEls = [...homeCard.children].flatMap((el) =>
    el.classList.contains('home-menu') && getComputedStyle(el).display === 'contents' ? [...el.children] : [el]);
  flipEls.forEach((el) => { el.style.transition = ''; el.style.transform = ''; });

  // 1. Fade every text out (opacity + blur only — position is handled by the FLIP below).
  swapAnims = textEls.map((el) => el.animate(FADE_OUT, { duration: 140, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }));
  Promise.allSettled(swapAnims.map((a) => a.finished)).then(() => {
    if (gen !== langGen) return;

    // 2. FLIP: with everything faded out, swap the text (one reflow), then invert
    //    the position change so elements can glide to their new spot instead of jumping.
    const first = flipEls.map((el) => el.getBoundingClientRect().top);
    applyAll();
    const last = flipEls.map((el) => el.getBoundingClientRect().top);
    const moved = flipEls.map((el, i) => first[i] - last[i]);
    flipEls.forEach((el, i) => {
      if (Math.abs(moved[i]) < 0.5) return;
      el.style.transition = 'none';
      el.style.transform = `translateY(${moved[i]}px)`;
    });
    void homeCard.offsetHeight;

    // 3. Glide to the final layout and fade the text back in.
    requestAnimationFrame(() => {
      if (gen !== langGen) return;
      flipEls.forEach((el, i) => {
        if (Math.abs(moved[i]) < 0.5) return;
        el.style.transition = 'transform 240ms cubic-bezier(.2,.9,.2,1)';
        el.style.transform = 'translateY(0)';
        const done = (e) => {
          if (e.propertyName !== 'transform') return;
          el.style.transition = '';
          el.style.transform = '';
          el.removeEventListener('transitionend', done);
        };
        el.addEventListener('transitionend', done);
      });
      const ins = textEls.map((el) => el.animate(FADE_IN, { duration: 240, easing: 'cubic-bezier(.2,.9,.2,1)' }));
      killSwap();
      swapAnims = ins;
      Promise.allSettled(ins.map((a) => a.finished)).then(() => { if (gen === langGen) killSwap(); });
      moveArrows(lastIndex);
    });
  });
}

function detectLang() {
  try {
    const saved = localStorage.getItem('aw-lang');
    if (saved && I18N[saved]) return saved;
  } catch (e) {}
  const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'es'];
  for (const raw of list) {
    const code = String(raw || '').toLowerCase();
    if (code.startsWith('zh')) return 'zh';
    if (code.startsWith('en')) return 'en';
    if (code.startsWith('es')) return 'es';
  }
  return 'es';
}

langButtons.forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.lang !== currentLang) { trackEvent('lang_change', { lang: b.dataset.lang }); applyLang(b.dataset.lang, true); }
}));

socialLinks.forEach((a) => a.addEventListener('click', () => {
  trackEvent('social_click', { network: a.dataset.brand, from: 'home' });
}));

function shakeOnce(button) {
  if (button.classList.contains('is-shaking')) return;
  button.classList.add('is-shaking');
  button.addEventListener('animationend', () => button.classList.remove('is-shaking'), { once: true });
}

/* Salida hacia el catálogo: los textos/botones se desvanecen (mismo criterio
   que ya usa el catálogo para "Volver al Home") antes de navegar. */
function leaveHome(href) {
  document.body.classList.add('leaving');
  if (!canAnimate) { window.location.href = href; return; }
  setTimeout(() => { window.location.href = href; }, 260);
}

/* `.leaving` nunca se saca por su cuenta (se agrega justo antes de navegar).
   Si el usuario vuelve con el botón "atrás" del navegador, algunos
   navegadores restauran la página desde caché (bfcache) sin volver a
   ejecutar este script — y la dejarían con todo en opacity:0 (pantalla
   negra) para siempre. `pageshow` con `persisted` detecta ese caso y
   deshace la clase. */
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    document.body.classList.remove('leaving');
    buttons.forEach((b) => b.classList.remove('is-pressed'));
  }
});

/* Sección "Historia": el texto/botones del menú se desvanecen (igual que al
   ir al catálogo) pero el fondo atenuado se MANTIENE fijo durante toda la
   sección — por eso usa su propia clase ".menu-hiding"
   en vez de ".leaving" (esa sí apaga bg-stage, pensada para
   cuando de verdad se navega a otra página). "Volver al menú" hace el
   camino inverso y recién ahí vuelve el fondo gris por defecto. */
let bioTimer;
function openBio(button) {
  clearTimeout(bioTimer);
  bioActive = true;
  trackEvent('bio_open');
  /* El tema y las flechas son cosa del hover de escritorio; en táctil no se tocan. */
  if (button && !IS_TOUCH) { setTheme(button.dataset.theme); positionArrowsAt(button); }
  /* La atenuación del fondo se mantiene durante toda la sección para que el
     texto se lea mejor (en táctil, además, el tap es su único disparador). */
  setBgDim(true);
  document.body.classList.add('menu-hiding');
  const after = () => {
    document.body.classList.remove('menu-hiding');
    document.body.classList.add('bio-open');
    bioPanel.hidden = false;
    void bioPanel.offsetWidth;   // fuerza reflow para poder re-disparar la animación si se reabre
    requestAnimationFrame(() => document.body.classList.add('bio-ready'));
  };
  if (!canAnimate) { after(); return; }
  bioTimer = setTimeout(after, 260);
}
function closeBio() {
  clearTimeout(bioTimer);
  trackEvent('bio_close');
  /* Si se cierra apenas se abrió, la animación de entrada (riseIn, disparada
     por .bio-ready) puede seguir corriendo — y una animación activa siempre
     gana sobre una transición nueva, así que la salida no se vería. Sacar
     .bio-ready de inmediato la corta ahí mismo. */
  document.body.classList.remove('bio-ready');
  document.body.classList.add('bio-leaving');
  const after = () => {
    document.body.classList.remove('bio-open', 'bio-ready', 'bio-leaving');
    bioPanel.hidden = true;
    bioActive = false;
    setTheme('gray');
    setBgDim(false);
  };
  if (!canAnimate) { after(); return; }
  bioTimer = setTimeout(after, 220);
}
bioBackBtn.addEventListener('click', closeBio);


buttons.forEach((button, index) => {
  const show = () => {
    lastIndex = index;
    setTheme(button.dataset.theme);
    positionArrowsAt(button);   /* las flechas siguen a CUALQUIER botón */
    setLabel(button, button.dataset.labelHover || button.dataset.labelDefault);
    setBgDim(true);
  };
  const hide = () => {
    setLabel(button, button.dataset.labelDefault);
    if (!bioActive) setBgDim(false);   /* con "Historia" abierta la atenuación se queda */
  };

  if (!IS_TOUCH) {
    button.addEventListener('pointerenter', show);
    button.addEventListener('pointerleave', hide);
    button.addEventListener('focus', show);
    button.addEventListener('blur', hide);
  }

  button.addEventListener('click', (event) => {
    const locked = button.classList.contains('is-locked');
    const isBio = button.dataset.action === 'bio';
    const opensBlank = button.target === '_blank';

    if (locked) {
      event.preventDefault();
      /* Bloqueado: además del sacudido, el texto pasa a "Próximamente". En
         escritorio queda así hasta que el mouse sale del botón (pointerleave
         lo revierte); en táctil no hay ese paso, así que vuelve solo tras un
         momento, lo justo para alcanzar a leerlo. */
      setLabel(button, texts().soon);
      shakeOnce(button);
      if (IS_TOUCH) {
        clearTimeout(button._soonTimer);
        button._soonTimer = setTimeout(() => setLabel(button, button.dataset.labelDefault), 1600);
      }
      return;
    }

    if (!isBio && button.dataset.trackId) trackEvent('home_button_click', { button: button.dataset.trackId });

    /* En escritorio el hover ya atenuó el fondo para este botón. En táctil
       no existe ese paso: el tap solo dispara la animación de salida/entrada
       correspondiente, sin espera artificial de por medio. */
    pressFlash(button, !isBio && !opensBlank);
    if (isBio) { event.preventDefault(); openBio(button); return; }
    if (opensBlank) return;   // WhatsApp, etc.: sigue su click normal (nueva pestaña)
    event.preventDefault();
    leaveHome(button.getAttribute('href'));
  });
});

if (!IS_TOUCH) {
  choiceList.addEventListener('mouseleave', () => {
    if (bioActive) return;   /* su fondo se mantiene fijo mientras "Historia" está abierta */
    setTheme('gray');
    setBgDim(false);
    buttons.forEach((button) => setLabel(button, button.dataset.labelDefault));
  });
}

/* ── FONDO ──
   Las cotas de nivel viven en assets/js/fondo-cotas.js (archivo autónomo);
   acá sólo se atenúan con setBgDim(). */

window.addEventListener('resize', () => {
  moveArrows(lastIndex);
});

/* ── SELLO QUE SE INCLINA CON EL TELÉFONO ──
   En teléfonos con giroscopio el sello se inclina levemente (máx. ±14°, en
   3D, sin sombras) según cómo se mueve el equipo, y vuelve solo a quedar
   derecho cuando el teléfono se queda quieto: la posición "neutra" sigue de
   a poco a como se sostiene. Los navegadores sólo entregan el giroscopio en
   HTTPS (en un servidor local por http no hace nada).
   iPhone (iOS 13+) exige pedir permiso con un toque: se pide en el primer
   toque sobre el fondo (nunca sobre un botón o enlace, para no interrumpir
   la navegación). Android y otros lo entregan sin preguntar. */
(() => {
  const logo = document.querySelector('.home-logo-mark');
  if (!logo || prefersReduce || !IS_TOUCH || !window.isSecureContext || typeof DeviceOrientationEvent === 'undefined') return;
  const MAX = 14;
  const clamp = (v) => Math.max(-MAX, Math.min(MAX, v));
  let base = null, lastE = 0, tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, lastF = 0;

  function onOrient(e) {
    if (e.beta == null || e.gamma == null) return;
    /* ejes según cómo se sostiene el teléfono (vertical u horizontal) */
    const ang = (screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0;
    let x = e.beta, y = e.gamma;
    if (ang === 90) { x = -e.gamma; y = e.beta; }
    else if (ang === -90 || ang === 270) { x = e.gamma; y = -e.beta; }
    else if (ang === 180) { x = -e.beta; y = -e.gamma; }
    const dt = lastE ? Math.min(100, e.timeStamp - lastE) : 16; lastE = e.timeStamp;
    if (!base) base = { x, y };
    const k = 1 - Math.exp(-dt / 4000);   /* la posición neutra se reacomoda en ~4 s */
    base.x += (x - base.x) * k; base.y += (y - base.y) * k;
    tx = clamp((x - base.x) * 1.4); ty = clamp((y - base.y) * 1.4);   /* 1° de teléfono ≈ 1,4° de sello */
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    const dt = lastF ? Math.min(40, now - lastF) : 16; lastF = now;
    const k = 1 - Math.exp(-dt / 90);     /* suavizado: sin temblores del sensor */
    cx += (tx - cx) * k; cy += (ty - cy) * k;
    logo.style.transform = `perspective(700px) rotateX(${(-cx).toFixed(2)}deg) rotateY(${cy.toFixed(2)}deg)`;
    if (Math.abs(tx - cx) > 0.02 || Math.abs(ty - cy) > 0.02) raf = requestAnimationFrame(tick);
    else { raf = 0; lastF = 0; }
  }
  const listen = () => addEventListener('deviceorientation', onOrient, { passive: true });

  if (typeof DeviceOrientationEvent.requestPermission !== 'function') { listen(); return; }
  const ask = (ev) => {
    if (ev.target.closest && ev.target.closest('a,button')) return;
    document.removeEventListener('touchend', ask);
    DeviceOrientationEvent.requestPermission().then((r) => { if (r === 'granted') listen(); }).catch(() => {});
  };
  document.addEventListener('touchend', ask, { passive: true });
})();

setInterval(updateOpenStatus, 60000);
setTheme('gray');
applyLang(detectLang());
requestAnimationFrame(() => document.body.classList.add('page-ready'));
document.fonts?.ready.then(() => moveArrows(lastIndex));
