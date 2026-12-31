const send = (path, headers = {}, body) => fetch(path, {method: 'POST', headers: {'X-AndroOS': '1', ...headers}, body}).catch(() => {});
const img = n => `<img class="ai" src="ico/${n}.png" alt="">`;
const set = (k, v) => { localStorage.setItem('hub_' + k, v); look(); };
const get = (k, d) => localStorage.getItem('hub_' + k) ?? d;

function look() {
  const b = document.body, css = (k, v) => b.style.setProperty(k, v);
  const w = get('wall', '1');
  const src = (w === 'own' && get('own')) || `wall/${w === 'own' ? 1 : w}.jpg`;
  b.style.setProperty('background', `url("${src}") center 60%/cover fixed`, 'important');
  css('--glass', get('glass', .68)); css('--blur', get('blur', 22) + 'px'); css('--radius', get('radius', 16) + 'px');
  const c = get('tint', '#ffffff');
  css('--tint', [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join(' '));
  b.classList.toggle('dock-top', get('dock') === 'top');
  b.classList.toggle('no-icons', get('icons') === 'no');
}

function power(btn, action) {
  if (btn.dataset.sure) return send('/' + action);
  btn.dataset.sure = 1;
  btn.textContent = 'Pulsa otra vez para confirmar';
}

const range = (label, k, min, max, step, d) => `<label>${label}<br><input type="range" min="${min}" max="${max}" step="${step}" value="${get(k, d)}" oninput="set('${k}',this.value)"></label>`;
function ownWall(input) {
  const file = input.files[0];
  if (!file) return;
  createImageBitmap(file).then(pic => {
    const k = Math.min(1, 1920 / Math.max(pic.width, pic.height));
    const c = Object.assign(document.createElement('canvas'), {width: pic.width * k, height: pic.height * k});
    c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height);
    set('own', c.toDataURL('image/jpeg', .85)); set('wall', 'own');
  });
}

const mouse = [['01_clic_izquierdo','Clic: abrir'],['02_clic_derecho','Clic derecho'],['03_clic_central','Clic central'],['04_doble_clic','Doble clic'],['05_arrastrar','Arrastrar ventanas'],['06_scroll_arriba','Subir'],['07_scroll_abajo','Bajar'],['08_mover_cursor','Mover']];

const extra = [
  {id: 'hub', name: 'Hub', category: 'Sistema', html: `<div class="hub"><b>Fondo</b><div>${[1, 2, 3].map(n => `<button class="th" style="background-image:url(wall/${n}.jpg)" onclick="set('wall',${n})" aria-label="Fondo ${n}"></button>`).join(' ')}</div>
    <input type="file" accept="image/*" onchange="ownWall(this)">
    ${range('Opacidad del cristal', 'glass', .35, .95, .05, .68)}${range('Desenfoque', 'blur', 0, 40, 2, 22)}${range('Esquinas', 'radius', 0, 30, 2, 16)}
    <label>Tinte <input type="color" value="${get('tint', '#ffffff')}" oninput="set('tint',this.value)"></label>
    <div><button onclick="set('dock',get('dock')==='top'?'':'top')">Mover dock</button> <button onclick="set('icons',get('icons')==='no'?'':'no')">Iconos del escritorio</button></div>
    <b>Ratón</b><div>${mouse.map(([f, t]) => `<figure style="display:inline-block;margin:4px;text-align:center"><img class="m" src="mouse/${f}.svg" alt="${t}"><figcaption>${t}</figcaption></figure>`).join('')}</div>
    <div><button onclick="power(this,'reboot')">Reiniciar</button> <button onclick="power(this,'poweroff')">Apagar</button></div></div>`},
  {id: 'terminal', name: 'Terminal', category: 'Sistema', html: `<div class="hub"><pre id="tOut">Terminal simulada. Comandos: fecha, info, limpiar</pre><input aria-label="Comando" onkeydown="term(event,this)"></div>`},
  {id: 'apk', name: 'Instalador APK', category: 'Sistema', html: `<div class="hub"><p>Experimental. Activa Android una vez por sesión y espera a que termine.</p><div><button onclick="send('/android-setup')">Activar Android</button> <button onclick="send('/android-open')">Abrir Android</button></div><input type="file" accept=".apk" onchange="if(this.files[0])send('/apk',{},this.files[0])"><pre id="apkLog" style="white-space:pre-wrap"></pre></div>`}
];
function term(e, inp) {
  if (e.key !== 'Enter') return;
  const out = document.getElementById('tOut'), c = inp.value.trim();
  if (c === 'limpiar') out.textContent = '';
  else out.textContent += `\n$ ${c}\n` + (c === 'fecha' ? new Date().toLocaleString('es') : c === 'info' ? 'AndroOS 2.5 x86_64' : 'Comando desconocido');
  inp.value = '';
}
function browse(value) {
  const t = value.trim();
  const url = /^https?:\/\//.test(t) ? t : /^\S+\.\S+$/.test(t) ? 'https://' + t : 'https://duckduckgo.com/?q=' + encodeURIComponent(t);
  send('/browse', {'X-URL': encodeURI(url)});
}

// Se ejecuta antes de DOMContentLoaded: el escritorio ya nace con estos cambios
apps.push(...extra);
const own = {hub: 'hub', terminal: 'terminal', browser: 'browser', settings: 'settings'};
for (const a of apps) {
  a.icon = own[a.id] ? img(own[a.id]) : `<span class="gl"><b>${a.name.slice(0, 2)}</b></span>`;
  if (a.id === 'browser') a.html = `<div class="hub"><input placeholder="Busca o escribe una dirección" onkeydown="if(event.key==='Enter')browse(this.value)"><button onclick="browse(this.previousElementSibling.value)">Abrir</button><p>Se abre en una ventana aparte. Ciérrala para volver.</p></div>`;
}

// Solo quedan las apps con icono propio. Las ventanas retiradas siguen ocultas
// para no romper el código interno del escritorio, pero ya no se pueden abrir.
const keep = Object.keys(own);
const openOriginal = window.openApp;
window.openApp = id => {
  if (id === 'browser') send('/firefox');
  else if (keep.includes(id)) openOriginal(id);
};
document.addEventListener('DOMContentLoaded', () => {
  const icons = [...document.getElementById('desktopIcons').children];
  for (let i = apps.length - 1; i >= 0; i--) {
    if (keep.includes(apps[i].id)) continue;
    icons[i]?.remove();
    apps.splice(i, 1);
  }
});

addEventListener('load', () => {
  look();
  const logo = document.querySelector('.dock-logo');
  if (logo) logo.innerHTML = img('home');
  setInterval(async () => {
    const el = document.getElementById('apkLog');
    if (!el || !el.offsetParent) return;
    const r = await fetch('/apk-log').then(x => x.json()).catch(() => null);
    if (r) el.textContent = r.log;
  }, 2000);
});

document.body.insertAdjacentHTML('beforeend', `<section id="start"><img src="ico/home.png" alt=""><h1>AndroOS</h1><button id="go">Iniciar</button><div><button onclick="power(this,'reboot')">Reiniciar</button> <button onclick="power(this,'poweroff')">Apagar</button></div></section>`);
document.getElementById('go').onclick = () => document.getElementById('start').classList.add('off');
document.getElementById('go').focus();
