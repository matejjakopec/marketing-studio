async function embedded(path) {
  const response = await fetch('/demo/' + path);
  if (!response.ok) throw new Error('Nedostaje demo datoteka: ' + path);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

const site = 'https://vegeta.com/hr/';
const productUrl = site + 'proizvodi/vegeta-original/';
const campaignUrl = site + 'vegeta-u-zapisima/kuhanje-je-strasno-dobro-uz-vegetu/';
const campaignVisualUrl = site + 'pokazi-svoje-najbolje/';
const redesignUrl = 'https://podravkagrupa.com/hr/objava/vegeta-u-novom-izdanju-za-osvajanje-globalnog-trzista/';
const logoUrl = site + 'wp-content/themes/vegeta-theme/assets/images/image-vegeta-logo-v2.png';
const productAsset = 'https://piovariations.cdn.podravka.net/public/optimized/820/b1572d42-ee02-11ef-957e-5ef010537e0d.webp';
const profileEntry = (text, example, basis, ...sourceIds) => ({ text, example, basis, sourceIds });
const ideas = [
  {
    goal: 'Predstavljanje proizvoda', concept: 'Ručak nas okuplja',
    reason: 'Varivo sa službenog recepta (WEB-5) pokazuje primjenu Vegete Original. Dijalog i obrat prenose razigrani pristup službene kampanje (WEB-11) na obiteljski stol.',
    title: 'Skuhaj više. Tražit će još.', caption: '„Samo malo, nisam baš gladan.” Pet minuta kasnije: „Ima još mahuna?” 😄\n\nMahune, mrkva, krumpir i Vegeta Original. Stavi lonac na sredinu stola i ostavi kutlaču unutra.', cta: 'Otvori recept za varivo od mahuna na vegeta.com.',
    recipe: 'varivo-od-mahuna', reference: 'varivo.webp',
    photo: 'Obiteljski stol za ručak, u donjem lijevom dijelu duboki tanjur variva od mahuna, mrkve i krumpira. U pozadini tanjuri ukućana, toplo prirodno svjetlo uz prozor, drvo i bijela keramika.'
  }, {
    goal: 'Spremanje ideje', concept: 'Povrće iz pećnice za ručak',
    reason: 'Povrće iz pećnice (WEB-6) daje publici ideju za spremanje. Igra riječi u naslovu prenosi razigranost službene kampanje (WEB-11).',
    title: 'Pun pleh. Pun pogodak.', caption: 'Tikvica i paprika čekaju da ih se netko sjeti? Na pleh s njima. Nareži ih, promiješaj s malo ulja i Vegetom Original pa peci dok rubovi ne porumene. Još malo kruha i sira i eto ručka.', cta: 'Spremi za iduće „Što ćemo danas jesti?”',
    recipe: 'povrce-iz-pecnice', reference: 'povrce.webp',
    photo: 'Pogled odozgo na pleh s pečenom paprikom i tikvicama, smješten u donju lijevu trećinu. Maslinastozeleni laneni ubrus, drvena radna ploha i meko bočno svjetlo.'
  }, {
    goal: 'Komentari', concept: 'Obiteljski klasik koji se uvijek traži',
    reason: 'Pileći fileti s metvicom (WEB-7) pokazuju drugu primjenu. Izravno pitanje prati obraćanje publici iz službene kampanje (WEB-11).',
    title: 'Tko je uzeo zadnji komad?', caption: '„Ostavite malo i za sutra”, kaže netko dok piletina s metvicom i Vegetom Original stiže na stol. Dobar pokušaj. 😄', cta: 'Koje jelo kod vas nikad ne dočeka sutra? Napiši u komentar.',
    recipe: 'pileci-fileti-s-metvicom', reference: 'piletina.webp',
    photo: 'Niski bočni kadar obiteljskog stola, pečeni pileći fileti s metvicom u donjem lijevom dijelu i povrće na velikom tanjuru za dijeljenje. Toplo popodnevno svjetlo i zemljani detalji.'
  }
];

export async function openDemo() {
  const [logo, product, ...references] = await Promise.all(['logo.png', 'proizvod.webp', ...ideas.map(idea => idea.reference)].map(embedded));
  const brief = { brand:'Vegeta', instagram:'https://www.instagram.com/podravka_hrvatska/', logoUrl,
    goal:'Kampanja Ručak nas okuplja prikazuje Vegetu Original kao začin za različite obiteljske ručkove. Jedna objava vodi na recept, druga daje ideju za spremanje, a treća potiče dijeljenje obiteljskih klasika u komentarima.',
    occasion:'Svakodnevni obiteljski ručak', message:'Od lonca variva i povrća s pleha do piletine za zajednički stol, Vegeta Original ide uz različita slana jela.',
    style:'Topao, razgovoran i razigran promotivni ton, po uzoru na službenu kampanju WEB-11. Obraćaj se na „ti”. Otvori prepoznatljivom obiteljskom situacijom ili originalnom igrom riječi. Gotova jela i zajednički stol u fokusu, plavo pakiranje kao prepoznatljiv detalj.',
    avoid:'Generički uvodi o mirisu i okusu, prepričavanje recepta u prvoj rečenici i preuzimanje postojećeg slogana.',
    language:'hrvatski', product:'Vegeta Original', market:'Hrvatska', audience:'Ljudi koji kod kuće kuhaju za obitelj i traže ideje za ručak',
    facts:'Vegeta Original je mješavina začina i sušenog povrća. Službena stranica navodi povrće, varivo i meso kao primjere primjene.',
    factUrl:productUrl, forbidden:'Bez tvrdnji o zdravlju, cijeni, dostupnosti i nutritivnim prednostima.',
    required:'Vegeta Original', format:'Statični format 4:5' };
  const sources = [
    { id:'WEB-1', kind:'web', url:productUrl, note:'Službena stranica proizvoda.', text:brief.facts },
    { id:'WEB-2', kind:'web', url:site, note:'Službena naslovnica s receptima i kampanjskim sadržajem.', text:'Naslovnica povezuje proizvode s receptima i idejama za kuhanje.' },
    { id:'LOGO-3', kind:'logo', variant:'primary', name:'Službeni Vegeta PNG', url:logoUrl, data:logo },
    { id:'FOTO-4', kind:'product', name:'Službeni prikaz ambalaže Vegeta Original', url:productAsset, data:product },
    ...ideas.map((idea, i) => ({ id:'WEB-' + (i + 5), kind:'web', url:site + 'recepti/' + idea.recipe + '/',
      note:'Službeni recept i izvor referentne fotografije.' })),
    ...ideas.map((idea, i) => ({ id:'REF-' + (i + 8), kind:'inspiration', url:site + 'recepti/' + idea.recipe + '/',
      name:idea.reference, data:references[i] })),
    { id:'WEB-11', kind:'web', url:campaignUrl, note:'Službena kampanja, uzorak promotivnog tona.',
      text:'Kampanja „Kuhanje je strašno… dobro uz Vegetu!” koristi obrat u naslovu, izravno obraćanje na „ti” i ohrabruje eksperimentiranje u kuhinji.' },
    { id:'WEB-12', kind:'web', url:campaignVisualUrl, note:'Službena kampanjska stranica. Izmjerene postavke glavnog web naslova.',
      text:'Glavni web naslov „Kuhanje je / strašno” ima 3 riječi u 2 retka. Pregled stilova u pregledniku pokazuje font-family ArianaPro i debljinu 700. Datoteka u CSS-u zove se ArianaProHeavy. Riječ „strašno” izdvojena je u drugi red.' },
    { id:'WEB-13', kind:'web', url:redesignUrl, note:'Podravkina objava o redizajnu ambalaže.',
      text:'Podravka kao prepoznatljive elemente ističe kuhara, tipografiju i plavu boju. Navodi da se pri redizajnu boja i tipografija ambalaže nisu mijenjale.' }
  ];
  const original = {
    position:[profileEntry('Vegeta Original komunicira široku primjenu u svakodnevnoj kuhinji.', 'Povrće, varivo i meso kao različite primjene.', 'official', 'WEB-1'),
      profileEntry('Ideje za kuhanje kao tema i inspiracija za domaći ručak.', 'Naslovnica povezuje proizvode s receptima.', 'observed', 'WEB-2')],
    tone:[profileEntry('Promotivni ton je izravan, razigran i ohrabrujući.', 'Naslov „Kuhanje je strašno… dobro uz Vegetu!” počinje očekivanim strahom i završava zaigranim obratom.', 'observed', 'WEB-11'),
      profileEntry('Receptni sadržaj koristi konkretne sastojke i postupke.', 'Stranica prvo daje primjer jela, a zatim način pripreme.', 'observed', 'WEB-1')],
    visual:[profileEntry('Sačuvaj prepoznatljivu Vegetinu plavu, lik kuhara i izvornu vizualnu hijerarhiju ambalaže.', 'Podravka navodi plavu, kuhara i tipografiju kao prepoznatljive elemente.', 'official', 'WEB-13', 'FOTO-4')],
    typography:[
      profileEntry('Glavni naslov službenog kampanjskog weba koristi Ariana Pro Heavy, debljine 700. Potvrda vrijedi za web naslov.', 'Izračunati CSS stil naslova: font-family ArianaPro, font-weight 700; datoteka ArianaProHeavy.', 'observed', 'WEB-12'),
      profileEntry('Za ovu kampanju koristi masivan bezserifni naslov u rečeničnom zapisu, čvrstog ritma i kratkog proreda, po uzoru na Ariana Pro Heavy.', 'Istakni ritam obiteljskog dijaloga prijelomom u najviše dva retka.', 'recommendation', 'WEB-12')
    ],
    textLayout:[
      profileEntry('Glavni naslov na kampanjskom webu ima 3 riječi u 2 retka. Drugi red nosi ključnu riječ.', '„Kuhanje je” u prvom retku i „strašno” u drugom.', 'observed', 'WEB-12'),
      profileEntry('Za objave 4:5 koristi jedan naslovni blok od 3 do 5 riječi, u 1 do 2 retka gore lijevo. Ostaviti dovoljno odmaknutog praznog prostora iznad hrane. Caption i CTA ostaju u opisu.', '„Skuhaj više. / Tražit će još.”, pet riječi u dva retka.', 'recommendation', 'WEB-12')
    ],
    logo:[profileEntry('Službeni PNG može se koristiti kao zaseban sloj. Svijetli dijelovi izvornog znaka čitljiviji su na jednoličnoj tamnoplavoj podlozi.', 'Prozirni PNG sa službenog weba. Podloga je prijedlog za ovu kompoziciju.', 'recommendation', 'LOGO-3')],
    facts:[profileEntry(brief.facts, 'Službeni opis proizvoda i primjeri jela.', 'official', 'WEB-1')],
    assumptions:[profileEntry('Domaći kuhari mogli bi spremiti konkretnu ideju za ručak.', 'Za provjeru odaziva trebaju metrike spremanja.', 'assumption', 'WEB-2')],
    gaps:[profileEntry('Nedostaju screenshotovi Instagrama, captioni, metrike, priručnik logotipa i službeni fontovi.', 'Iz web stranice nije moguće potvrditi stvarne obrasce Instagram objava.', 'missing')]
  };
  const confirmed = structuredClone(original);
  confirmed.tone.push(profileEntry('Primijeni toplinu i razigranost na tipične situacije za obiteljskim stolom. Otvori dijalogom, malim obratom ili igrom riječi; konkretan savjet i poziv na akciju dolaze poslije.', '„Samo malo, nisam baš gladan.” Pet minuta kasnije: „Ima još mahuna?”', 'recommendation', 'WEB-11'));
  const posts = ideas.map(({ goal, concept, reason, title, caption, cta, photo }, i) => ({
    goal, concept, reason, format:'Statična objava · 1080 × 1350 px',
    photoPrompt: photo,
    prompt: `Ogledni prompt (nije izvršen). Napiši Instagram objavu na hrvatskom za Vegetu Original. Cilj: ${goal}. Koncept: ${concept}. Kampanja: Ručak nas okuplja. Zadrži prepoznatljiv promotivni ton Vegete. Primijeni izravnost i razigrani obrat iz službenog uzorka WEB-11, u vlastitim riječima. Za naslov i početak captiona koristi obiteljsku situaciju ili igru riječi koja pripada ovom jelu. ${brief.avoid} Potvrđene činjenice: ${brief.facts} Bez tvrdnji o zdravlju, cijeni ili dostupnosti. Vrati naslov od 3 do 5 riječi u skladu s vizualnom smjernicom, caption i jedan jasan poziv na akciju.`,
    copy:{ title, caption, cta }, referenceIds:['REF-' + (i + 8)],
    generatedImage: { url:'/demo/chatgpt/vegeta-' + (i + 1) + '.png', tool:'ChatGPT', width:1122, height:1402 }
  }));
  return { version:1, stage:3, demo:true, brief, sources, mainPhoto:'FOTO-4', lastId:13, original,
    draft:structuredClone(confirmed), confirmed, plan:{ brief:structuredClone(brief) }, posts,
    analysis:{
      audits:sources.map(s => ({ id:s.id, url:s.url, excerpt:s.text,
        status:s.kind === 'web' ? 'Ručno pregledan službeni izvor' : 'Preuzeta službena datoteka' })),
      research:[
        { label:'Instagram objave i captioni', status:'Nema potvrđenog uzorka Instagram objava', sourceIds:[] },
        { label:'Službeni web, kampanje i smjernice', status:'Ručno istraženo za primjer',
          sourceIds:['WEB-1','WEB-2','WEB-11','WEB-12','WEB-13'],
          findings:['position','tone','typography','textLayout'].flatMap(group =>
            original[group].map(item => ({ ...item, group }))) },
        { label:'Logo, ambalaža i vizualne reference', status:'Ručno istraženo za primjer',
          sourceIds:['LOGO-3','FOTO-4','REF-8','REF-9','REF-10','WEB-13'],
          findings:['visual','logo'].flatMap(group => original[group].map(item => ({ ...item, group }))) }
      ] } };
}
