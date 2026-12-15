// ZIP en flux, sans compression (les JPEG et MP4 sont déjà compressés).
// Les CRC32 et les tailles sont calculés par le navigateur à l'envoi et
// stockés en base : le Worker n'a qu'à enchaîner les octets, ce qui tient
// dans les limites de CPU du plan gratuit, même pour plusieurs Go.
// ZIP64 est utilisé automatiquement au-delà de 4 Go.

const MAX32 = 0xffffffff;
const enc = new TextEncoder();

function dosDateTime(ms) {
  const d = new Date(ms);
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const date = ((Math.max(d.getFullYear(), 1980) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  return { time, date };
}

class Buf {
  constructor(n) { this.u = new Uint8Array(n); this.v = new DataView(this.u.buffer); this.p = 0; }
  u16(x) { this.v.setUint16(this.p, x, true); this.p += 2; return this; }
  u32(x) { this.v.setUint32(this.p, x >>> 0, true); this.p += 4; return this; }
  u64(x) { this.v.setBigUint64(this.p, BigInt(x), true); this.p += 8; return this; }
  bytes(b) { this.u.set(b, this.p); this.p += b.length; return this; }
}

/** Prépare le plan du ZIP : en-têtes, taille totale exacte. */
export function planZip(entries) {
  // entries : [{ nom, taille, crc, date, key }]
  const vus = new Map();
  let offset = 0;
  const plan = [];
  for (const e of entries) {
    // Noms en double : « photo.jpg », « photo (2).jpg »…
    let nom = e.nom;
    const n = vus.get(nom.toLowerCase()) || 0;
    vus.set(nom.toLowerCase(), n + 1);
    if (n > 0) {
      const i = nom.lastIndexOf('.');
      nom = i > 0 ? `${nom.slice(0, i)} (${n + 1})${nom.slice(i)}` : `${nom} (${n + 1})`;
    }
    const nomB = enc.encode(nom);
    const gros = e.taille >= MAX32;
    const loinOffset = offset >= MAX32;
    const { time, date } = dosDateTime(e.date || Date.now());
    const extraLocal = gros ? 20 : 0;
    const h = new Buf(30 + nomB.length + extraLocal);
    h.u32(0x04034b50).u16(gros ? 45 : 20).u16(0x0800).u16(0).u16(time).u16(date)
      .u32(e.crc).u32(gros ? MAX32 : e.taille).u32(gros ? MAX32 : e.taille)
      .u16(nomB.length).u16(extraLocal).bytes(nomB);
    if (gros) h.u16(0x0001).u16(16).u64(e.taille).u64(e.taille);
    plan.push({ ...e, nomB, gros, loinOffset, time, date, offset, header: h.u });
    offset += h.u.length + e.taille;
  }

  const cdParts = [];
  for (const p of plan) {
    const champs = (p.gros ? 2 : 0) + (p.loinOffset ? 1 : 0);
    const extra = champs ? 4 + champs * 8 : 0;
    const c = new Buf(46 + p.nomB.length + extra);
    c.u32(0x02014b50).u16(45).u16(p.gros || p.loinOffset ? 45 : 20).u16(0x0800).u16(0)
      .u16(p.time).u16(p.date).u32(p.crc)
      .u32(p.gros ? MAX32 : p.taille).u32(p.gros ? MAX32 : p.taille)
      .u16(p.nomB.length).u16(extra).u16(0).u16(0).u16(0).u32(0)
      .u32(p.loinOffset ? MAX32 : p.offset).bytes(p.nomB);
    if (champs) {
      c.u16(0x0001).u16(champs * 8);
      if (p.gros) c.u64(p.taille).u64(p.taille);
      if (p.loinOffset) c.u64(p.offset);
    }
    cdParts.push(c.u);
  }
  const cdTaille = cdParts.reduce((s, b) => s + b.length, 0);
  const cdOffset = offset;
  const zip64 = plan.length >= 0xffff || cdOffset >= MAX32 || cdTaille >= MAX32;

  const fin = new Buf((zip64 ? 56 + 20 : 0) + 22);
  if (zip64) {
    fin.u32(0x06064b50).u64(44).u16(45).u16(45).u32(0).u32(0)
      .u64(plan.length).u64(plan.length).u64(cdTaille).u64(cdOffset);
    fin.u32(0x07064b50).u32(0).u64(cdOffset + cdTaille).u32(1);
  }
  fin.u32(0x06054b50).u16(0).u16(0)
    .u16(zip64 ? 0xffff : plan.length).u16(zip64 ? 0xffff : plan.length)
    .u32(zip64 ? MAX32 : cdTaille).u32(zip64 ? MAX32 : cdOffset).u16(0);

  const total = cdOffset + cdTaille + fin.u.length;
  return { plan, cdParts, fin: fin.u, total };
}

/** Écrit le ZIP dans `writable`. `ouvrir(key)` renvoie le ReadableStream d'un fichier. */
export async function ecrireZip({ plan, cdParts, fin }, writable, ouvrir) {
  const ecrire = async (bytes) => {
    const w = writable.getWriter();
    await w.write(bytes);
    w.releaseLock();
  };
  try {
    for (const p of plan) {
      await ecrire(p.header);
      const corps = await ouvrir(p.key);
      if (!corps) throw new Error(`Fichier manquant : ${p.key}`);
      await corps.pipeTo(writable, { preventClose: true });
    }
    for (const c of cdParts) await ecrire(c);
    await ecrire(fin);
    await writable.close();
  } catch (err) {
    try { await writable.abort(err); } catch {}
  }
}
