import { limits, types, sections, bases, briefProblem, imageData, publicLink } from './shared.js';
import { openDemo } from './demo.js';

const $ = selector => document.querySelector(selector);
const fresh = () => ({ version: 1, stage: 1, brief: { language: 'hrvatski' }, sources: [], posts: [] });
let project = fresh(), step = 1, selected = 0, busy = false;
const openDetails = new Set();
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.flat().filter(x => x != null && x !== false));
  return node;
};
const button = (text, action, className = '') => el('button', { type: 'button', textContent: text, onclick: action, className });
const panel = (...c) => el('section', { className: 'panel' }, c);
const hint = text => el('p', { className: 'hint', textContent: text });
const field = (label, control) => el('label', { className: 'field' }, el('span', { textContent: label }), control);
function edit(label, obj, key, kind = 'text', onChange) {
  const control = kind === 'area' ? el('textarea') : el('input', { type: kind });
  control.value = obj[key] ?? '';
  control.oninput = () => { obj[key] = control.value; onChange?.(); };
  return field(label, control);
}
function select(label, obj, key, options, onChange) {
  const select = el('select', {}, options.map(([value, text]) => el('option', { value, textContent: text })));
  select.value = obj[key];
  select.onchange = () => { obj[key] = select.value; onChange?.(); };
  return field(label, select);
}
function details(title, ...content) {
  const box = el('details', { open: openDetails.has(title) }, el('summary', { textContent: title }), ...content);
  box.ontoggle = () => box.open ? openDetails.add(title) : openDetails.delete(title);
  return box;
}
function notify(message = '', error = false) {
  const node = $('#notice');
  node.hidden = !message; node.textContent = message; node.classList.toggle('error', error);
}
function download(content, name) {
  const url = URL.createObjectURL(content);
  el('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function fileField(label, action, { anyImage = false, multiple = false } = {}) {
  const input = el('input', { type: 'file', accept: anyImage ? 'image/*' : 'image/png,image/jpeg,image/webp', multiple });
  input.onchange = async () => {
    const files = [...input.files];
    input.value = '';
    try { if (files.length) await action(files); } catch (error) { notify(error.message, true); }
  };
  return field(label, input);
}
const variants = { primary:'Primarni', light:'Svijetli', dark:'Tamni' };
const prefix = { instagram:'IG', web:'WEB', logo:'LOGO', product:'FOTO', inspiration:'REF' };
function nextId(kind) {
  project.lastId = (project.lastId || 0) + 1;
  while (project.sources.some(s => s.id === prefix[kind] + '-' + project.lastId)) project.lastId++;
  return prefix[kind] + '-' + project.lastId;
}
async function readFile(file, anyImage = false) {
  if (file.size > limits.perFile) throw new Error(file.name + ' prelazi 4 MB.');
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Datoteka nije čitljiva.'));
    reader.readAsDataURL(file);
  });
  const supported = imageData(data);
  if (!supported && !anyImage) throw new Error(file.name + ' mora biti PNG, JPG ili WebP.');
  let image;
  try {
    image = new Image();
    image.src = data;
    await image.decode();
    if (image.naturalWidth * image.naturalHeight > 26_000_000) throw new Error();
  }
  catch { throw new Error(file.name + ' nije slika koju preglednik može otvoriti ili ima previše piksela.'); }
  if (supported) return data;
  const canvas = el('canvas', { width: image.naturalWidth, height: image.naturalHeight });
  let converted;
  try {
    canvas.getContext('2d').drawImage(image, 0, 0);
    converted = canvas.toDataURL('image/png');
  } catch { throw new Error(file.name + ' nije moguće pretvoriti u PNG.'); }
  if (!imageData(converted)) throw new Error(file.name + ' prelazi 4 MB nakon pretvorbe u PNG. Smanjite sliku.');
  return converted;
}
async function addImages(files, kind, variant) {
  const current = project;
  const existing = () => project.sources.find(s => variant && s.kind === kind && s.variant === variant);
  const validate = (incoming = []) => {
    const retained = project.sources.filter(s => s.kind !== 'web' && s !== existing());
    if (retained.length + files.length > limits.files) throw new Error('Dodajte najviše 18 izvornih slika.');
    if ([...retained, ...incoming].reduce((sum, source) => sum + source.data.length, 0) > limits.inline)
      throw new Error('Ukupna veličina slika je prevelika. Smanjite nekoliko datoteka.');
  };
  validate();
  const images = await Promise.all(files.map(async file => ({ name: file.name, data: await readFile(file, kind === 'logo') })));
  if (current !== project || busy) return;
  validate(images);
  if (existing()) Object.assign(existing(), images[0]);
  else images.forEach(image => project.sources.push({ ...image, id: nextId(kind), kind, variant }));
  render(); notify();
}
function removeSource(source) {
  project.sources = project.sources.filter(s => s !== source);
  if (project.mainPhoto === source.id) delete project.mainPhoto;
  render();
}
function asset(source) {
  const head = el('div', { className: 'asset-head' },
    source.data && el('img', { src: source.data, alt: source.name }),
    el('div', {}, el('strong', { textContent: source.id + ' · ' + types[source.kind] }),
      el('small', { textContent: source.name || '' })),
    button('Ukloni', () => removeSource(source), 'remove'));
  const box = el('div', { className: 'asset' }, head);
  if (source.kind === 'web' || source.kind === 'instagram') {
    box.append(edit(source.kind === 'instagram' ? 'URL izvorne objave' : 'URL stranice', source, 'url', 'url'),
      edit('Bilješka', source, 'note'), edit(source.kind === 'web' ? 'Relevantan tekst sa stranice' : 'Caption iz objave', source, 'text', 'area'));
  }
  if (source.kind === 'product') {
    const radio = el('input', { type: 'radio', name: 'main-photo',
      checked: (project.mainPhoto || project.sources.find(s => s.kind === 'product')?.id) === source.id });
    radio.onchange = () => { project.mainPhoto = source.id; };
    box.append(el('label', { className: 'field check' }, radio, 'Glavna fotografija'));
  }
  return box;
}
const list = kind => project.sources.filter(s => s.kind === kind).map(asset);
const grid = (...items) => el('div', { className: 'grid' }, items);
const actions = (...items) => el('div', { className: 'footer-actions' }, items);
function briefView() {
  const b = project.brief, f = (label, key, kind) => edit(label, b, key, kind);
  const logoBox = el('div', { className: 'logo-box' }, el('h3', { textContent: 'Originalni logotip' }),
    hint(project.sources.some(s => s.kind === 'logo') ? 'Prozirna pozadina najbolje pristaje uz različite vizuale.' : 'Logo nedostaje. Možete dodati sliku u formatu koji preglednik podržava ili pokrenuti analizu bez logotipa.'),
    grid(...Object.entries(variants).map(([variant, label]) => {
      const logo = project.sources.find(s => s.kind === 'logo' && s.variant === variant);
      return el('div', {}, logo && asset(logo), fileField((logo ? 'Zamijeni ' + label.toLowerCase() : label) + ' logo', fs => addImages(fs, 'logo', variant), { anyImage: true }));
    })), f('Službeni izvor logotipa', 'logoUrl', 'url'));
  const base = panel(el('h2', { textContent: 'Brif kampanje' }), f('Naziv brenda (obavezno)', 'brand'), logoBox,
    f('URL Instagram profila (obavezno)', 'instagram', 'url'),
    f('Cilj kampanje (obavezno)', 'goal', 'area'), grid(f('Jezik objava', 'language'), f('Proizvod ili usluga', 'product')),
    details('Proizvodi i kampanja',
      f('Službeni nazivi i opisi proizvoda', 'descriptions', 'area'), f('Potvrđene činjenice', 'facts', 'area'), f('Poveznica na potvrđene činjenice', 'factUrl', 'url'),
      grid(f('Ciljana publika', 'audience'), f('Tržište', 'market'), f('Povod kampanje', 'occasion'), f('Željena reakcija', 'reaction')),
      f('Ključna poruka', 'message', 'area')),
    details('Stil i smjernice',
      grid(f('Službene boje', 'colors'), f('Službeni fontovi', 'fonts'), f('Primjeri željenog stila', 'style'), f('Stil za izbjegavanje', 'avoid')),
      fileField('Referentne slike', fs => addImages(fs,'inspiration'), { multiple: true }), ...list('inspiration'),
      grid(f('Obavezni izrazi', 'required'), f('Zabranjene tvrdnje', 'forbidden'), f('Preferirani format', 'format')),
      f('Dodatne napomene', 'extra', 'area')),
    actions(button(busy ? 'Analiziram izvore…' : 'Analiziraj brend', analyze, 'primary')));
  const sources = panel(el('h2', { textContent: 'Izvorni materijali' }),
    hint('Dodajte novije objave s captionima i vidljivim naslovima te službenu kampanju ili smjernice brenda. Gemini provjerava zadane izvore i do tri dodatne poveznice s istih domena. Temeljita analiza može potrajati nekoliko minuta.'),
    el('h3', { textContent: 'Instagram' }), fileField('Screenshotovi profila, objava i captiona', fs => addImages(fs, 'instagram'), { multiple: true }), ...list('instagram'),
    details('Službeni web i webshop', ...list('web'),
      button('Dodaj web izvor', () => {
        if (project.sources.filter(s => s.kind === 'web').length >= limits.web) return notify('Dodajte najviše osam web izvora.', true);
        project.sources.push({ kind:'web', id: nextId('web') });
        openDetails.add('Službeni web i webshop'); render();
      })),
    details('Fotografije proizvoda i ambalaže',
      fileField('Originalne fotografije (PNG, JPG ili WebP)', fs => addImages(fs, 'product'), { multiple: true }), ...list('product')));
  return el('div', { className: 'columns' }, base, sources);
}
function auditView() {
  return el('ul', { className: 'audit' }, (project.analysis?.audits || []).map(a =>
    el('li', {}, el('strong', { textContent: a.id }), (a.discovered ? ' · Pronašao Gemini' : '') + ' · ' + a.status + (a.apiStatus ? ' (' + a.apiStatus + ')' : ''),
      publicLink(a.url) && el('div', {}, el('a', { href: a.url, target: '_blank', rel: 'noopener noreferrer', textContent: a.url })),
      a.excerpt && hint(a.excerpt))));
}
function finding(entry, group) {
  const ids = { ids: entry.sourceIds.join(', ') };
  return el('div', { className: 'finding' }, edit('Zapažanje', entry, 'text', 'area'), edit('Konkretan primjer', entry, 'example'),
    grid(select('Osnova zaključka', entry, 'basis', Object.entries(bases)),
      edit('ID izvora (odvojeni zarezom)', ids, 'ids', 'text', () => { entry.sourceIds = ids.ids.split(',').map(id => id.trim()).filter(Boolean); })),
    button('Ukloni zapažanje', () => { project.draft[group] = project.draft[group].filter(e => e !== entry); render(); }));
}
function researchView() {
  const research = project.analysis?.research || [];
  if (!research.length) return null;
  return panel(el('h2', { textContent:'Zasebna istraživanja' }),
    ...research.map(track => details(track.label,
      hint(track.status + (track.sourceIds.length ? ' · ' + track.sourceIds.join(', ') : '')),
      ...((track.findings || []).map(item => el('div', { className:'finding' },
        el('strong', { textContent:sections[item.group] + ' · ' + bases[item.basis] }),
        el('p', { textContent:item.text }),
        hint([item.example, ...item.sourceIds].join(' · '))))),
      track.prompt && details('Izvršeni prompt · ' + track.label, el('pre', { className:'prompt', textContent:track.prompt })))),
    project.analysis.prompt && details('Prompt za objedinjavanje nalaza',
      el('pre', { className:'prompt', textContent:project.analysis.prompt })));
}

function profileView() {
  return el('div', { className: 'columns' },
    panel(el('h2', { textContent: 'Profil brenda' }), hint('Provjerite odražavaju li primjeri aktualni ton i vizualni stil brenda. Potvrđeni profil vodi plan, pisanje i izradu slikovnog prompta.'),
      ...Object.entries(sections).map(([key, title]) => details(title,
        ...project.draft[key].map(entry => finding(entry, key)),
        button('Dodaj zapažanje', () => {
          project.draft[key].push({ text:'', example:'', sourceIds:[], basis: key === 'facts' ? 'confirmed' : 'assumption' });
          openDetails.add(title); render();
        }))),
      actions(button('Natrag na brif', () => go(1)), button(busy ? 'Generiram…' : 'Potvrdi profil i generiraj objave', plan, 'primary'))),
    el('div', {}, panel(el('h2', { textContent: 'Trag izvora' }), auditView(),
      details('Početna verzija profila', el('pre', { className: 'prompt', textContent: JSON.stringify(project.original, null, 2) }))),
      researchView())
  );
}
function imageFileName(source) {
  const mime = imageData(source.data)?.mimeType;
  const extension = { 'image/png':'png', 'image/jpeg':'jpg', 'image/webp':'webp' }[mime];
  const name = (source.name || 'slika').replace(/\.[a-z0-9]+$/i, '');
  return source.id + '-' + name + '.' + extension;
}

function visualInput(source, purpose) {
  return el('div', { className:'asset asset-head' },
    el('img', { src:source.data, alt:source.name }),
    el('div', {}, el('strong', { textContent:purpose }),
      el('small', { textContent:imageFileName(source) })),
    el('a', { className:'button remove', href:source.data, download:imageFileName(source),
      textContent:'Preuzmi sliku', ariaLabel:'Preuzmi sliku: ' + purpose }));
}

function imageInputs(post) {
  const products = project.sources.filter(s => s.kind === 'product');
  const logos = project.sources.filter(s => s.kind === 'logo');
  const product = products.find(s => s.id === project.mainPhoto) || products[0];
  const logo = logos.find(s => s.variant === 'primary') || logos[0];
  const references = project.sources.filter(s => s.kind === 'inspiration' &&
    (!post.referenceIds || post.referenceIds.includes(s.id)));
  return [
    product && { source:product, purpose:'Originalna fotografija proizvoda',
      instruction:'Pozicioniraj je prema smjernicama kompozicije, zadano u donjem desnom dijelu. Zadrži oblik, proporcije, boje i čitljivu etiketu.' },
    logo && { source:logo, purpose:'Službeni logotip',
      instruction:'Postavi znak s odmakom od ruba prema smjernicama kompozicije, zadano dolje lijevo. Zadrži službene boje, oblik i proporcije.' },
    ...references.map(source => ({ source, purpose:'Referentna fotografija',
      instruction:'Upotrijebi samo kao inspiraciju za motiv i ugođaj. Izradi novu kompoziciju.' }))
  ].filter(Boolean);
}

function fullImagePrompt(post, inputs) {
  const attachments = inputs.length ? [
    'Priložene slike i njihova namjena:',
    ...inputs.map(({source, purpose, instruction}) => '- ' + imageFileName(source) + ' — ' + purpose + '. ' + instruction)
  ].join('\n') : 'Nema slikovnih priloga. Izradi scenu prema opisu.';
  const brief = project.plan?.brief || project.brief;
  const visual = ['visual', 'typography', 'textLayout', 'logo'].flatMap(group => project.confirmed?.[group] || [])
    .filter(entry => ['official', 'observed', 'confirmed', 'recommendation'].includes(entry.basis));
  const visualLayout = project.confirmed?.textLayout?.some(entry => ['observed','official','confirmed','recommendation'].includes(entry.basis));
  const brandStyle = [
    brief.style,
    brief.colors && 'Službene boje: ' + brief.colors,
    brief.fonts && 'Službeni fontovi: ' + brief.fonts,
    brief.avoid && 'Izbjegni: ' + brief.avoid,
    ...visual.map(entry => (entry.basis === 'recommendation' ? 'Preporuka: ' : '') + entry.text)
  ].filter(Boolean).join(' ');
  return [
    'Izradi jednu gotovu promotivnu sliku za Instagram (okomiti omjer 4:5, ciljna veličina 1080 × 1350 px).',
    'Brend: ' + brief.brand + '. Očuvaj njegov prepoznatljiv vizualni stil i dosljedan izgled kampanje.',
    brandStyle && 'Smjernice brenda i kampanje: ' + brandStyle,
    'Scena i stil: ' + post.photoPrompt,
    attachments,
    'Upotrijebi točno ovaj naslov, s navedenom interpunkcijom i dijakritičkim znakovima. Postavi ga prema smjernicama tipografije i rasporeda; ako položaj nije zadan, stavi ga gore lijevo: ' + JSON.stringify(post.copy.title),
    !visualLayout && 'Koristi jedan naslovni blok, najviše dva retka, bez zasebnog podnaslova ili CTA-a na slici.',
    'Osiguraj dobar kontrast i odmak od ruba. Izostavi dodatne natpise, vodene žigove i izmišljenu ambalažu. Vrati samo završnu sliku.'
  ].filter(Boolean).join('\n\n');
}

function generatedImageView(post) {
  const result = post.generatedImage;
  if (!result) return null;
  return el('section', { className:'generated-example' },
    el('img', { src:result.url, alt:post.copy.title, width:result.width, height:result.height }),
    el('div', {},
      el('h3', { textContent:'Vizual generiran u ChatGPT-u' }),
      hint('Rezultat ručnog generiranja u ChatGPT-u. Izvorni PNG · ' + result.width + ' × ' + result.height + ' px.'),
      el('a', { className:'button', href:result.url, download:'', textContent:'Preuzmi generirani PNG' })));
}

function postsView() {
  if (!project.posts.length) return panel(el('h2', { textContent:'Plan objava' }), hint('Plan još nije spremljen.'), button('Natrag na profil', () => go(2)));
  const index = selected;
  const post = project.posts[index];
  const inputs = imageInputs(post);
  const prompt = post.copy && post.photoPrompt && fullImagePrompt(post, inputs);
  const caption = post.copy && [post.copy.caption, post.copy.cta].join('\n\n');
  const retry = () => run(() => preparePost(post), 'Tekst i slikovni prompt su spremni.');
  return el('div', {},
    el('nav', { className:'post-nav', ariaLabel:'Odabir objave' }, project.posts.map((p, i) => {
      const tab = button((i + 1) + '. ' + p.goal, () => { selected = i; render(); });
      tab.setAttribute('aria-pressed', i === selected);
      return tab;
    })),
    panel(
      el('h2', { textContent:post.concept }),
      generatedImageView(post),
      el('p', { textContent:'Aplikacija priprema potpuni prompt. ChatGPT od prompta i priloga izrađuje završnu sliku. Tako se postupak može ponoviti bez plaćanja slikovnog API-ja za ovaj selekcijski primjer.' }),
      inputs.length ? el('div', {},
        el('h3', { textContent:'1. Preuzmi i priloži ove slike u ChatGPT' }),
        ...inputs.map(({source, purpose}) => visualInput(source, purpose)))
        : el('h3', { textContent:'1. Otvori ChatGPT. Za ovaj vizual dovoljan je prompt.' }),
      el('h3', { textContent:'2. Zalijepi ovaj prompt u isti razgovor' }),
      prompt ? el('div', {},
        el('pre', { className:'prompt', textContent:prompt }),
        button('Kopiraj cijeli prompt', async () => {
          try { await navigator.clipboard.writeText(prompt); notify('Cijeli prompt je kopiran.'); }
          catch { notify('Označi tekst prompta i kopiraj ga ručno.', true); }
        }, 'primary'),
        el('p', { className:'image-next', textContent:'Preuzmi gotovu sliku iz ChatGPT-a i objavi je uz caption ispod.' }))
        : el('div', {}, hint(post.error || 'Priprema ove objave još nije dovršena.'), button(post.copy ? 'Generiraj slikovni prompt' : 'Dovrši ovu objavu', retry)),
      caption && el('div', {},
        el('h3', { textContent:'Caption za Instagram' }),
        el('p', { className:'caption-text', textContent:caption }),
        button('Preuzmi caption', () => download(new Blob([caption + '\n'], {type:'text/plain;charset=utf-8'}), 'caption-' + (index + 1) + '.txt'))),
      details('Cilj i prompt za pisanje', hint(post.format), el('p', { textContent:post.reason }),
        post.prompt && el('pre', { className:'prompt', textContent:post.prompt })),
      project.plan?.prompt && details('Izvršeni Gemini prompt za odabir plana',
        el('pre', { className:'prompt', textContent:project.plan.prompt })),
      post.imageRequest && details('Izvršeni Gemini prompt za slikovne upute',
        el('pre', { className:'prompt', textContent:post.imageRequest }))));
}
function render() {
  const tabs = [ 'Brif i izvori', 'Profil brenda', 'Objave i promptovi' ];
  $('#steps').replaceChildren(...tabs.map((title, i) => {
    const tab = button('', () => go(i + 1));
    tab.append(el('span', { className: 'step-no', textContent: i + 1 }), title);
    tab.disabled = i + 1 > project.stage;
    if (i + 1 === step) tab.setAttribute('aria-current', 'step');
    return tab;
  }));
  $('#workspace').replaceChildren([briefView, profileView, postsView][step - 1]());
  for (const node of document.querySelectorAll('button, input, textarea, select')) if (busy) node.disabled = true;
  for (const id of ['vegeta', 'gymbeam']) $( '#' + id ).disabled = busy;
}
function go(next) {
  step = next; project.stage = Math.max(project.stage, next); openDetails.clear();
  if (next === 2) openDetails.add(sections.position);
  render(); notify(project.demo ? exampleNotice(project.brief.brand) : ''); window.scrollTo(0, 0);
}
async function api(route, body) {
  const response = await fetch('/api/' + route, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Zahtjev nije uspio.');
  return data;
}
async function run(action, success, start = 'Obrada je u tijeku…') {
  busy = true; render(); notify(start);
  try { await action(); notify(success || 'Spremljeno.'); }
  catch (error) { notify(error.message, true); }
  finally { busy = false; render(); }
}
function analyze() {
  const sources = project.sources.filter(s => s.kind !== 'web' || s.url || s.text)
    .map(s => s.kind === 'logo' && s.variant === 'primary' && project.brief.logoUrl ? { ...s, url: project.brief.logoUrl } : s);
  const error = briefProblem(project.brief, sources);
  if (error) return notify(error, true);
  if (project.posts.length && !confirm('Nova analiza zamijenit će spremljeni profil i objave ako uspije. Nastaviti?')) return;
  run(async () => {
    const analysis = await api('analyze', { brief: project.brief, sources });
    const { profile, ...trace } = analysis;
    project.analysis = trace; project.original = profile; project.draft = structuredClone(analysis.profile);
    project.posts = []; delete project.confirmed; delete project.plan; delete project.demo; project.stage = 2; go(2);
  }, 'Profil je spreman za provjeru.', 'Gemini zasebno istražuje dostupni Instagram, web i vizualne priloge pa objedinjuje nalaze. Može potrajati nekoliko minuta.');
}
async function preparePost(post) {
  const { goal, concept, reason } = post;
  const context = { brief:project.plan.brief, profile:project.confirmed, concept:{ goal, concept, reason } };
  try {
    if (!post.copy) {
      const result = await api('copy', context);
      post.copy = result.copy;
      post.originalCopy = structuredClone(result.copy);
      post.prompt = result.prompt;
      post.model = result.model;
    }
    if (!post.photoPrompt) {
      const visual = await api('image-prompt', { ...context, title:post.copy.title });
      post.photoPrompt = visual.scene;
      post.imageRequest = visual.prompt;
      post.imageModel = visual.model;
    }
    delete post.error;
  } catch (error) { post.error = error.message; throw error; }
}
function plan() {
  if (['typography', 'textLayout'].some(key => !project.draft[key].length))
    return notify('Dodajte opažanje, preporuku ili označite da nedostaje dokaz za font i raspored teksta.', true);
  if (Object.values(project.draft).flat().some(e => !e.text.trim() || !e.example.trim()))
    return notify('Unesite zapažanje i konkretan primjer u svako dodano polje.', true);
  if (project.posts.length && JSON.stringify(project.confirmed) === JSON.stringify(project.draft) &&
      JSON.stringify(project.plan?.brief) === JSON.stringify(project.brief)) return go(3);
  if (project.posts.length && !confirm('Novi plan zamijenit će postojeće objave ako uspije. Nastaviti?')) return;
  run(async () => {
    const brief = structuredClone(project.brief), profile = structuredClone(project.draft);
    const result = await api('plan', { brief, profile });
    project.confirmed = profile;
    project.plan = { brief, model: result.model, prompt: result.prompt };
    project.posts = result.posts.map(p => ({ ...p, format: 'Statična objava · 1080 × 1350 px' }));
    selected = 0; go(3);
    const failed = [];
    for (const [i, post] of project.posts.entries()) {
      notify('Plan je spreman. Pripremam tekst i slikovni prompt za objavu ' + (i + 1) + ' od 3.');
      try { await preparePost(post); } catch { failed.push(post.goal); }
    }
    if (failed.length) throw new Error('Dovršavanje je zapelo za: ' + failed.join(', ') + '. Ponovite nedovršeni korak na toj objavi.');
  }, 'Tri objave imaju caption, priloge i slikovni prompt.', 'Gemini bira plan kampanje iz potvrđenog profila…');
}
function exampleNotice(brand) {
  return brand === 'GymBeam'
    ? 'GymBeam · DANAS IDEŠ. Tri ogledne objave s prilozima i promptovima za ChatGPT.'
    : 'Vegeta · Ručak nas okuplja. Ogledna kampanja s promptovima i referencama za generiranje slika u ChatGPT-u.';
}
function replace(value) {
  project = value; selected = 0; go(value.currentStep || value.stage || 1);
}
function validProfile(profile) {
  return profile && Object.keys(sections).every(k => Array.isArray(profile[k]) && profile[k].every(e =>
    typeof e?.text === 'string' && typeof e.example === 'string' && Object.hasOwn(bases, e.basis) &&
    Array.isArray(e.sourceIds) && e.sourceIds.every(id => typeof id === 'string')));
}
async function importProject(file) {
  if (file.size > limits.project) throw new Error('Projekt prelazi 48 MB.');
  const p = JSON.parse(await file.text());
  if (p?.version !== 1 || ![1,2,3].includes(p.stage) || (p.currentStep != null && (![1,2,3].includes(p.currentStep) || p.currentStep > p.stage)) ||
    !p.brief || typeof p.brief !== 'object' || !Array.isArray(p.posts) || !Array.isArray(p.sources) ||
    p.sources.length > limits.files + limits.web || p.sources.some(s => !s || !Object.hasOwn(types,s.kind) ||
      typeof s.id !== 'string' || (s.kind !== 'web' && !imageData(s.data))) ||
    (p.stage >= 2 && (!validProfile(p.original) || !validProfile(p.draft))) ||
    (p.stage === 3 && (!validProfile(p.confirmed) || !p.plan?.brief || p.posts.length !== 3)) ||
    p.posts.length > 3 || p.posts.some(post => typeof post?.photoPrompt !== 'string'))
    throw new Error('Datoteka nema valjanu strukturu projekta.');
  // Copy only fields supported by the project format.
  const { version, stage, currentStep, demo, brief, sources, posts, original, draft, confirmed, plan, analysis, mainPhoto, lastId } = p;
  replace({ version, stage, currentStep, demo, brief, sources, posts, original, draft, confirmed, plan, analysis, mainPhoto, lastId });
}
function openVegeta() {
  run(async () => replace(await openDemo()), exampleNotice('Vegeta'));
}

function openGymBeam() {
  run(async () => {
    const response = await fetch('/projekti/gymbeam.json');
    if (!response.ok) throw new Error('GymBeam projekt nije dostupan.');
    await importProject(await response.blob());
  }, exampleNotice('GymBeam'));
}

$('#vegeta').onclick = openVegeta;
$('#gymbeam').onclick = openGymBeam;
render();
const example = new URLSearchParams(location.search).get('projekt');
if (example === 'vegeta') openVegeta();
if (example === 'gymbeam') openGymBeam();
