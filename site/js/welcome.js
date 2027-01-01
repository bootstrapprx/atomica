import { atoms, bySymbol, chargeText } from '../data/chemistry.js';
import { inspect } from './deeplink.js';
import { toolsPage, worksheet } from './tools.js';
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const shell = $('#app-shell'),
  root = $('#app-root'),
  gate = $('#zperiod-onboarding-overlay');
const read = (k) => {
  try {
    return localStorage.getItem('atomica.' + k);
  } catch {
    return null;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem('atomica.' + k, v);
  } catch {}
};
const stored = (k, fallback) => {
  try {
    return JSON.parse(read(k)) ?? fallback;
  } catch {
    return fallback;
  }
};
const prefs = {
  speed: 0.6,
  playing: true,
  names: true,
  number: true,
  mass: true,
  density: 'Auto',
  ...stored('prefs', {}),
};
const languages = all('.lang-btn').map((b) => b.dataset.lang);
const query = new URLSearchParams(location.search);
let lang = query.get('lang') || read('lang') || 'en',
  screen = 'table',
  dispose,
  pt = false;
const tr = (en, br) => (pt ? br : en);
const menu = {
  en: 'Table|Ions|Tools|Worksheet|Settings',
  'pt-BR': 'Tabela|Íons|Ferramentas|Exercícios|Ajustes',
  es: 'Tabla|Iones|Herramientas|Ejercicios|Ajustes',
  fr: 'Tableau|Ions|Outils|Exercices|Réglages',
  de: 'Tabelle|Ionen|Werkzeuge|Übungen|Optionen',
  it: 'Tavola|Ioni|Strumenti|Esercizi|Opzioni',
  zh: '元素表|离子|工具|练习|设置',
  'zh-Hant': '元素表|離子|工具|練習|設定',
  ja: '周期表|イオン|ツール|練習|設定',
  ru: 'Таблица|Ионы|Инструменты|Задания|Настройки',
  ko: '주기율표|이온|도구|학습지|설정',
  ar: 'الجدول|أيونات|الأدوات|تمارين|إعدادات',
  fa: 'جدول|یون‌ها|ابزار|تمرین|تنظیمات',
  ur: 'جدول|آئن|اوزار|مشق|ترتیبات',
  tl: 'Talaan|Ion|Mga gamit|Pagsasanay|Mga setting',
  vi: 'Bảng|Ion|Công cụ|Bài tập|Cài đặt',
  tr: 'Tablo|İyonlar|Araçlar|Alıştırma|Ayarlar',
  hi: 'सारणी|आयन|उपकरण|अभ्यास|सेटिंग',
  id: 'Tabel|Ion|Alat|Latihan|Pengaturan',
  nl: 'Tabel|Ionen|Hulpmiddelen|Oefenen|Instellingen',
  pl: 'Tabela|Jony|Narzędzia|Ćwiczenia|Ustawienia',
  cs: 'Tabulka|Ionty|Nástroje|Cvičení|Nastavení',
  no: 'Tabell|Ioner|Verktøy|Øvelser|Innstillinger',
  th: 'ตาราง|ไอออน|เครื่องมือ|แบบฝึกหัด|ตั้งค่า',
  uk: 'Таблиця|Іони|Інструменти|Вправи|Параметри',
  hu: 'Táblázat|Ionok|Eszközök|Feladatok|Beállítások',
  sv: 'Tabell|Joner|Verktyg|Övningar|Inställningar',
  ro: 'Tabel|Ioni|Instrumente|Exerciții|Setări',
  el: 'Πίνακας|Ιόντα|Εργαλεία|Ασκήσεις|Ρυθμίσεις',
  da: 'Tabel|Ioner|Værktøjer|Øvelser|Indstillinger',
  fi: 'Taulukko|Ionit|Työkalut|Harjoitukset|Asetukset',
  he: 'טבלה|יונים|כלים|תרגול|הגדרות',
  sk: 'Tabuľka|Ióny|Nástroje|Cvičenia|Nastavenia',
  bg: 'Таблица|Йони|Инструменти|Упражнения|Настройки',
  hr: 'Tablica|Ioni|Alati|Vježbe|Postavke',
  sr: 'Табела|Јони|Алати|Вежбе|Подешавања',
  lt: 'Lentelė|Jonai|Įrankiai|Užduotys|Nuostatos',
  bn: 'সারণি|আয়ন|সরঞ্জাম|অনুশীলন|সেটিংস',
  ms: 'Jadual|Ion|Alat|Latihan|Tetapan',
  ta: 'அட்டவணை|அயனிகள்|கருவிகள்|பயிற்சி|அமைப்புகள்',
};
function sync() {
  save('prefs', JSON.stringify(prefs));
  shell.classList.toggle('night', !!prefs.dark);
}
function popup(title, html) {
  const d = document.createElement('dialog');
  d.className = 'popup';
  d.innerHTML = `<button class="dismiss" aria-label="Close">×</button><h2>${title}</h2>${html}`;
  document.body.append(d);
  d.showModal();
  d.querySelector('button').onclick = () => d.close();
  d.onclose = () => d.remove();
  return d;
}
function draft(title, partner = false) {
  const d = popup(
    title,
    `<form>${partner ? `<input aria-label="${tr('Name', 'Nome')}" placeholder="${tr('Name', 'Nome')}"><input aria-label="${tr('Company', 'Empresa')}" placeholder="${tr('Company', 'Empresa')}"><input type="email" placeholder="Email">` : ''}<textarea required maxlength="1500" placeholder="${tr('Write a note', 'Escreva sua mensagem')}"></textarea><p>${tr('Saved on this device only.', 'Salvo apenas neste dispositivo.')}</p><button class="action">${tr('Save draft', 'Salvar rascunho')}</button><output></output></form>`,
  );
  const k = partner ? 'partner' : 'suggestion',
    fields = [...d.querySelectorAll('input,textarea')];
  const old = stored(k, []);
  fields.forEach((el, i) => (el.value = old[i] || ''));
  d.querySelector('form').onsubmit = (ev) => {
    ev.preventDefault();
    const value = JSON.stringify(fields.map((el) => el.value));
    save(k, value);
    d.querySelector('output').textContent =
      read(k) === value
        ? tr('Draft saved.', 'Rascunho salvo.')
        : tr('Storage unavailable', 'Armazenamento indisponível');
  };
}
function close() {
  dispose = null;
  history.replaceState({}, '', '/?lang=' + encodeURIComponent(lang));
}
function open(e, q = 0, replace = false, showDensity = false) {
  dispose?.();
  const params = new URLSearchParams({ element: e.s, lang });
  if (q) params.set('charge', q);
  if (showDensity) params.set('view', 'density');
  history[replace ? 'replaceState' : 'pushState']({}, '', '/?' + params);
  dispose = inspect(e, q, pt, prefs, open, close, showDensity);
}
function restore() {
  dispose?.();
  dispose = null;
  const params = new URLSearchParams(location.search);
  const e = bySymbol(params.get('element'));
  if (!e) return;
  const q = +params.get('charge');
  open(e, e.charges.includes(q) ? q : 0, true, params.get('view') === 'density');
}
window.onpopstate = restore;
function table(ions = false) {
  const list = ions ? atoms.flatMap((e) => e.charges.map((q) => [e, q])) : atoms.map((e) => [e, 0]);
  const title = tr(ions ? 'Ions' : 'Periodic table', ions ? 'Íons' : 'Tabela periódica');
  root.innerHTML = `<section class="ptable-wrap"><div class="table-options"><h2>${title}</h2>
 <input autocomplete="off" type="search" id="element-search-input" aria-label="Search elements" placeholder="${tr('Search by name, symbol or number', 'Nome, símbolo ou número')}">
 <select aria-label="Category"><option value="">${tr('All categories', 'Todas as categorias')}</option>${[...new Set(list.map(([e]) => e.cat))].map((k) => `<option value="${k}">${atoms.find((a) => a.cat === k).category[+pt]}</option>`).join('')}</select></div>
 <div class="ptable ${ions ? 'ion-grid' : ''}" aria-label="${title}">${list
   .map(
     (
       [e, q],
       i,
     ) => `<button type="button" class="pt-cell cat-${e.cat}" data-index="${i}" style="--row:${e.r};--col:${e.c}" title="${pt ? e.pt : e.name} · ${e.category[+pt]}">
 <span class="pt-num">${prefs.number ? e.n : ''}</span>
 <b class="pt-sym">${e.s}${chargeText(q)}</b>
 ${prefs.names ? `<span class="pt-name">${pt ? e.pt : e.name}</span>` : ''}${prefs.mass ? `<small>${e.mass}</small>` : ''}</button>`,
   )
   .join('')}
 ${ions ? '' : '<span class="series" style="grid-column:3;grid-row:6">57–71</span><span class="series" style="grid-column:3;grid-row:7">89–103</span>'}</div>
 <p class="empty" hidden>${tr('No matching elements.', 'Nenhum elemento encontrado.')}</p></section>`;
  const cells = all('.pt-cell'),
    search = $('#element-search-input'),
    category = $('.table-options select');
  const norm = (s) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  function filter() {
    const value = norm(search.value);
    let matches = 0;
    list.forEach(([e], i) => {
      const match =
        (!category.value || e.cat === category.value) &&
        (!value ||
          (/^\d+$/.test(value) ? e.n === +value : [e.name, e.pt, e.s].some((x) => norm(x).includes(value))));
      cells[i].classList.toggle('muted', !match);
      cells[i].disabled = !match;
      if (match) matches++;
    });
    $('.empty').hidden = matches > 0;
    $('.ptable').classList.toggle('searching', !!value || !!category.value);
  }
  search.oninput = category.onchange = filter;
  search.onkeydown = (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      const exact = list.findIndex(([e], i) => !cells[i].disabled && norm(e.s) === norm(search.value));
      (exact >= 0 ? cells[exact] : cells.find((c) => !c.disabled))?.click();
    }
  };
  $('.ptable').onclick = (ev) => {
    const b = ev.target.closest('button');
    if (b) open(...list[+b.dataset.index]);
  };
}
function options() {
  const select = (key, label, items) =>
    `<label>${label}<select data-pref="${key}">${items.map((v) => `<option ${prefs[key] === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
  root.innerHTML = `<section class="workspace"><h2>${tr('Settings', 'Ajustes')}</h2><div class="tool-cards">
 <section class="paper"><h3>${tr('Electron Animation', 'Animação dos elétrons')}</h3>
 <label><input type="checkbox" data-pref="playing" ${prefs.playing ? 'checked' : ''}> ${tr('Play', 'Animar')}</label>
 <label><input type="checkbox" data-pref="orbital" ${prefs.orbital ? 'checked' : ''}> ${tr('Orbitals', 'Orbitais')}</label>
 <label>${tr('Speed', 'Velocidade')} <output>${prefs.speed}×</output><input type="range" min=".1" max="3" step=".1" value="${prefs.speed}" data-pref="speed"></label></section>
 <section class="paper"><h3>${tr('Global Units', 'Unidades')}</h3>${select('temp', 'Temp.', ['°C', '°F', 'K'])}${select('density', tr('Density', 'Densidade'), ['Auto', 'g/cm³', 'kg/m³', 'lb/ft³'])}${select('energy', tr('Energy', 'Energia'), ['kJ/mol', 'eV'])}</section>
 <section class="paper"><h3>${tr('Help', 'Ajuda')}</h3><button class="action" id="suggest">${tr('Send a Suggestion', 'Sugestão')}</button><p><a href="/privacy">${tr('Privacy Policy', 'Privacidade')}</a></p><button id="language">${tr('Change language', 'Mudar idioma')}</button></section>
 </div></section>`;
  all('[data-pref]').forEach(
    (el) =>
      (el.oninput = () => {
        prefs[el.dataset.pref] =
          el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
        sync();
        $('output').textContent = prefs.speed + '×';
      }),
  );
  $('#suggest').onclick = () => draft(tr('Suggestion', 'Sugestão'));
  $('#language').onclick = pick;
}
function navigate(page) {
  screen = page;
  all('[data-page]').forEach((el, i) => {
    el.textContent = (menu[lang] || menu.en).split('|')[i];
    el.classList.toggle('active', page === el.dataset.page);
  });
  root.scrollTop = 0;
  if (page === 'tools') toolsPage(root, tr);
  else if (page === 'worksheet') worksheet(root, tr);
  else if (page === 'settings') options();
  else table(page === 'ions');
}
function pick() {
  shell.inert = true;
  shell.setAttribute('aria-hidden', true);
  gate.style.display = '';
  gate.classList.remove('leaving');
  $('.lang-btn').focus({ preventScroll: true });
}
function enter(code, animate = false) {
  lang = languages.includes(code) ? code : 'en';
  pt = lang === 'pt-BR';
  save('lang', lang);
  document.documentElement.lang = lang;
  $('.nav-segmented').dir = ['he', 'ur', 'ar', 'fa'].includes(lang) ? 'rtl' : 'ltr';
  $('.nav-partner-btn span').textContent = tr('Partner', 'Parceria');
  const links = all('.shell-footer a');
  [
    tr('All elements', 'Elementos'),
    tr('iPhone app', 'App para iPhone'),
    tr('Privacy', 'Privacidade'),
  ].forEach((label, i) => (links[i].textContent = label));
  shell.inert = false;
  shell.setAttribute('aria-hidden', false);
  $('#choose-language').textContent = lang.split('-')[0].toUpperCase();
  $('#customize').textContent = tr('Customize Layout', 'Personalizar tabela');
  sync();
  navigate(screen);
  if (animate) {
    history.replaceState({}, '', '/?lang=' + encodeURIComponent(lang));
    gate.classList.add('leaving');
    setTimeout(() => {
      if (gate.classList.contains('leaving')) gate.style.display = 'none';
    }, 460);
  } else gate.style.display = 'none';
}
all('.lang-btn').forEach((el) => (el.onclick = () => enter(el.dataset.lang, true)));
all('[data-page]').forEach((btn) => (btn.onclick = () => navigate(btn.dataset.page)));
$('#choose-language').onclick = pick;
$('#theme').onclick = () => {
  prefs.dark = !prefs.dark;
  sync();
};
$('#full').onclick = async () => {
  try {
    await (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen());
  } catch {
    $('#full').title = 'Fullscreen unavailable';
  }
};
$('.nav-partner-btn').onclick = () => draft(tr('Partner', 'Parceria'), true);
$('#customize').onclick = () => {
  const d = popup(
    $('#customize').textContent,
    ['number', 'names', 'mass']
      .map(
        (k, i) =>
          `<label><input type="checkbox" name="${k}" ${prefs[k] ? 'checked' : ''}> ${tr(['Atomic number', 'Name', 'Mass'], ['Número atômico', 'Nome', 'Massa'])[i]}</label>`,
      )
      .join(''),
  );
  d.onchange = (ev) => {
    prefs[ev.target.name] = ev.target.checked;
    sync();
    if (['table', 'ions'].includes(screen)) navigate(screen);
  };
};
if (query.has('lang') || read('lang') || query.has('element')) {
  enter(lang);
  restore();
}
