import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { CASES, KATEGORI, CASES_EN, KATEGORI_EN, KASUS_KODE, TANDA, CUPLIKAN } = require("../cases.js");
const { TEKS } = require("../i18n.js");
const { parseNaif, parseLokal, kaliLipat, bandingkan } = require("../parser.js");

const BAHASA = ["id", "en"];
const WAJIB = ["topik", "judul", "sumber", "output", "kenapa", "sebelum", "sesudah", "tangkap"];
const kasus = (kode, b) => {
  const c = CASES.find((x) => x.kode === kode);
  return b === "en" ? { ...c, ...CASES_EN[kode] } : c;
};

function semuaTeks(x, jalur, hasil = []) {
  if (typeof x === "string") hasil.push([jalur, x]);
  else {
    assert.ok(x !== null && typeof x === "object", `${jalur} bukan teks atau objek`);
    for (const [k, v] of Object.entries(x)) semuaTeks(v, `${jalur}.${k}`, hasil);
  }
  return hasil;
}

test("12 kasus, kode unik dan berurutan", () => {
  assert.equal(CASES.length, 12);
  assert.deepEqual(CASES.map((c) => c.kode), CASES.map((_, i) => `EX-${String(i + 1).padStart(2, "0")}`));
});

test("struktur tiap kasus lengkap", () => {
  const kategori = new Set(KATEGORI.map((k) => k.id));
  for (const c of CASES) {
    assert.ok(kategori.has(c.kategori), `${c.kode} kategori`);
    assert.ok(["HALU", "LOLOS"].includes(c.vonis), `${c.kode} vonis`);
    for (const k of WAJIB) assert.ok(c[k], `${c.kode} ${k}`);
    for (const k of ["sumber", "output"]) assert.ok(c[k].label && c[k].isi.length, `${c.kode} ${k}`);
  }
});

test("parser Lab: contoh id-ID", () => {
  assert.equal(parseLokal("12,50", "id-ID"), 12.5);
  assert.equal(parseLokal("18.000", "id-ID"), 18000);
  assert.equal(parseLokal("1.250.000", "id-ID"), 1250000);
  assert.equal(parseLokal("2.500,75", "id-ID"), 2500.75);
  assert.equal(parseLokal("Rp 18.000", "id-ID"), 18000);
  assert.equal(parseLokal("1,234.56", "id-ID"), null);
});

test("parser Lab: contoh en-US", () => {
  assert.equal(parseLokal("1,234.56", "en-US"), 1234.56);
  assert.equal(parseLokal("18.000", "en-US"), 18);
  assert.equal(parseLokal("1,250,000", "en-US"), 1250000);
  assert.equal(parseLokal("12,50", "en-US"), null);
  assert.equal(parseLokal("1.250.000", "en-US"), null);
});

test("parser Lab: akhiran ,- hanya untuk id-ID", () => {
  assert.equal(parseLokal("Rp 18.000,-", "id-ID"), 18000);
  assert.equal(parseLokal("18.000,-", "en-US"), null);
  assert.equal(parseLokal(",-", "id-ID"), null);
  assert.equal(parseLokal("12,5,-", "id-ID"), 12.5);
  assert.deepEqual(bandingkan("Rp 18.000,-").meleset, [{ lokal: "id-ID", kali: 1000 }]);
});

test("parser Lab: awalan Rp dengan titik", () => {
  assert.equal(parseLokal("Rp. 18.000", "id-ID"), 18000);
  assert.equal(parseLokal("rp.18.000,-", "id-ID"), 18000);
  assert.equal(parseNaif("Rp. 18.000"), 18);
});

test("parser naif dan selisihnya", () => {
  assert.equal(parseNaif("12,50"), 1250);
  assert.equal(parseNaif("18.000"), 18);
  assert.equal(parseNaif("1.250.000"), 1.25);
  assert.equal(kaliLipat(1250, 12.5), 100);
  assert.equal(kaliLipat(18, 18000), 1000);
  assert.equal(kaliLipat(0, 5), null);
  assert.equal(bandingkan("18.000").ambigu, true);
  assert.deepEqual(bandingkan("12,50").meleset, [{ lokal: "id-ID", kali: 100 }]);
});

test("masukan kosong atau ngawur tidak crash", () => {
  for (const x of ["", "   ", "abc", "1,,2", "..", "12,50,00", "0.500,", null, undefined, "9".repeat(400)]) {
    assert.doesNotThrow(() => bandingkan(x), String(x));
    if (x !== "9".repeat(400)) assert.equal(bandingkan(x).sah, false, String(x));
  }
  assert.ok(Number.isNaN(parseNaif("abc")));
  assert.equal(parseLokal("12", "xx-XX"), null);
});

test("output kasus parser sesuai vonis", () => {
  const ketik = (c) => c.sumber.isi[0].match(/"(.+)"/)[1];
  const hasil = (c) => Number(c.output.isi[0].match(/[\d.]+$/)[0]);
  for (const kode of KASUS_KODE) {
    for (const b of BAHASA) {
      const c = kasus(kode, b);
      const lokal = parseLokal(ketik(c), "id-ID");
      if (c.vonis === "LOLOS") assert.equal(hasil(c), lokal, `${kode} ${b}`);
      else {
        assert.equal(hasil(c), parseNaif(ketik(c)), `${kode} ${b}`);
        assert.notEqual(hasil(c), lokal, `${kode} ${b}`);
      }
    }
  }
});

test("paritas ID dan EN: kasus, kategori, angka yang diketik", () => {
  assert.deepEqual(Object.keys(CASES_EN), CASES.map((c) => c.kode));
  assert.deepEqual(Object.keys(KATEGORI_EN), KATEGORI.map((k) => k.id));
  for (const c of CASES) {
    const en = CASES_EN[c.kode];
    for (const k of WAJIB) assert.ok(en[k], `${c.kode} EN ${k}`);
    assert.equal(Boolean(en.lencana), Boolean(c.lencana), c.kode);
    for (const k of ["sumber", "output"]) assert.equal(en[k].isi.length, c[k].isi.length, `${c.kode} ${k}`);
    const diketik = (x) => x.sumber.isi.join(" ").match(/"[\d.,]+"/g);
    assert.deepEqual(diketik(en), diketik(c), c.kode);
  }
});

test("paritas panel kode dan sorotan", () => {
  assert.deepEqual(Object.keys(CUPLIKAN), CASES.map((c) => c.kode));
  for (const [kode, per] of Object.entries(CUPLIKAN)) {
    for (const b of BAHASA) {
      assert.equal(per[b].length, 2, `${kode} ${b}`);
      for (const potongan of per[b]) {
        const baris = potongan.split("\n").length;
        assert.ok(baris >= 3 && baris <= 6, `${kode} ${b}: ${baris} baris`);
      }
    }
  }
  assert.deepEqual(Object.keys(TANDA).sort(), CASES.filter((c) => c.vonis === "HALU").map((c) => c.kode).sort());
  for (const [kode, per] of Object.entries(TANDA)) {
    for (const b of BAHASA) {
      const c = kasus(kode, b);
      const lembar = [...c.sumber.isi, ...c.output.isi].join("\n");
      for (const [frasa, bagian] of per[b]) assert.ok(lembar.includes(frasa) && frasa.includes(bagian), `${kode} ${b}: ${frasa}`);
    }
  }
});

test("teks antarmuka: kunci sama di kedua bahasa", () => {
  assert.deepEqual(Object.keys(TEKS.en), Object.keys(TEKS.id));
});

test("tidak ada teks kosong, undefined, atau placeholder", () => {
  const teks = semuaTeks({ CASES, CASES_EN, CUPLIKAN, TANDA, TEKS, KATEGORI, KATEGORI_EN }, "data");
  for (const [jalur, t] of teks) {
    assert.ok(t.trim(), `${jalur} kosong`);
    assert.doesNotMatch(t, /\bundefined\b|\bTODO\b|lorem ipsum|\[object /i, jalur);
  }
});
