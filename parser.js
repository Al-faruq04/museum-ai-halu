/* Parser angka murni, tanpa DOM. Dipakai tab Lab dan `node --test`. */
(function (akar) {
  "use strict";

  /* Aturan naif yang sengaja ditiru: buang semua koma, lalu parseFloat.
     Titik selalu dianggap desimal dan sisa teks setelah angka diabaikan. */
  function parseNaif(teks) {
    return parseFloat(bersih(teks).replace(/,/g, ""));
  }

  /* Spasi di tepi dan awalan "Rp" atau "Rp." dibuang sebelum dibaca. */
  function bersih(teks) {
    return String(teks == null ? "" : teks).trim().replace(/^Rp\.?\s*/i, "");
  }

  const POLA = {
    "id-ID": { sah: /^-?([1-9]\d{0,2}(\.\d{3})+|\d+)(,\d+)?$/, ribuan: /\./g, desimal: "," },
    "en-US": { sah: /^-?([1-9]\d{0,2}(,\d{3})+|\d+)(\.\d+)?$/, ribuan: /,/g, desimal: "." }
  };

  /* Ketat: teks yang tidak sah untuk lokal itu menghasilkan null, bukan tebakan. */
  function parseLokal(teks, lokal) {
    const p = POLA[lokal];
    let t = bersih(teks);
    /* Akhiran ",-" (Rp 18.000,-) lazim di kuitansi Indonesia: tanpa sen. */
    if (lokal === "id-ID") t = t.replace(/(\d),-$/, "$1");
    if (!p || !p.sah.test(t)) return null;
    const n = Number(t.replace(p.ribuan, "").replace(p.desimal, "."));
    return Number.isFinite(n) ? n : null;
  }

  /* Berapa kali lipat dua angka berbeda; null kalau tidak bisa dibandingkan. */
  function kaliLipat(a, b) {
    if (!Number.isFinite(a) || !Number.isFinite(b) || a === 0 || b === 0) return null;
    const x = Math.abs(a), y = Math.abs(b);
    return Math.round((Math.max(x, y) / Math.min(x, y)) * 100) / 100;
  }

  function bandingkan(teks) {
    const naif = parseNaif(teks);
    const lokal = {};
    const meleset = [];
    Object.keys(POLA).forEach((l) => {
      lokal[l] = parseLokal(teks, l);
      if (lokal[l] !== null && lokal[l] !== naif) meleset.push({ lokal: l, kali: kaliLipat(naif, lokal[l]) });
    });
    const a = lokal["id-ID"], b = lokal["en-US"];
    return {
      teks: bersih(teks), naif, lokal, meleset,
      ambigu: a !== null && b !== null && a !== b,
      sah: a !== null || b !== null
    };
  }

  const api = { parseNaif, parseLokal, kaliLipat, bandingkan };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else akar.Parser = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
