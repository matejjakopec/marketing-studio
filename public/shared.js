export const limits = { files: 18, perFile: 4 * 1024 ** 2, inline: 17 * 1024 ** 2, web: 8, project: 48 * 1024 ** 2 };
export const types = { instagram: 'Instagram screenshot', web: 'Službeni web', logo: 'Logo', product: 'Fotografija proizvoda', inspiration: 'Inspiracija' };
export const sections = { position: 'Pozicioniranje, teme, publika i CTA', tone: 'Ton i jezik', visual: 'Vizualni stil',
  typography: 'Fontovi i tipografija', textLayout: 'Količina teksta i raspored',
  logo: 'Upotreba logotipa', facts: 'Potvrđene činjenice', assumptions: 'Pretpostavke', gaps: 'Informacije koje nedostaju' };
export const bases = { observed:'Opažanje', official:'Službeni izvor', confirmed:'Potvrđeno u brifu', assumption:'Pretpostavka',
  missing:'Nedostaje', recommendation:'Preporuka' };
const signatures = { 'image/png': /^iVBORw0KGgo/, 'image/jpeg': /^\/9j\//, 'image/webp': /^UklGR[\w+/]{6}XRUJQ/ };
export function imageData(value) {
  const match = typeof value === 'string' && /^data:(image\/(?:png|jpeg|webp));base64,([a-z0-9+/]+=*)$/i.exec(value);
  if (!match) return null;
  const [, mimeType, data] = match;
  if (!signatures[mimeType]?.test(data) || data.length > Math.ceil(limits.perFile / 3) * 4)
    return null;
  return { mimeType, data };
}
export function publicLink(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password && url.hostname.includes('.') &&
      !/^(localhost\.|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(url.hostname);
  } catch { return false; }
}
export function briefProblem(brief, sources) {
  if (typeof brief?.brand !== 'string' || !brief.brand.trim() || typeof brief.goal !== 'string' || !brief.goal.trim())
    return 'Unesite naziv brenda i cilj kampanje.';
  if (typeof brief.instagram !== 'string' || !/^https?:\/\/(?:www\.)?instagram\.com\/(?!p\/|reel\/|stories\/|explore\/)[\w.]+\/?(?:\?[^#]*)?$/i.test(brief.instagram))
    return 'Unesite točan URL Instagram profila.';
  if (!Array.isArray(sources) || sources.some(s => !s || !Object.hasOwn(types, s.kind)))
    return 'Izvori projekta nisu valjani.';
  if (sources.filter(s => s.kind !== 'web').length > limits.files || sources.filter(s => s.kind === 'web').length > limits.web)
    return 'Dodano je previše izvora.';
  if (sources.some(s => s.url && !publicLink(s.url)) || [brief.logoUrl, brief.factUrl].some(url => url && !publicLink(url)))
    return 'Provjerite poveznice. Koristite javne HTTP ili HTTPS adrese.';
  if (!sources.some(s => ['product', 'instagram'].includes(s.kind) && s.data || s.kind === 'web' && (s.url || s.text?.trim())) && !brief.facts?.trim())
    return 'Dodajte screenshot, fotografiju proizvoda, službeni web ili potvrđene činjenice.';
  return '';
}
