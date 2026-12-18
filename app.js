/* Logika museum. Data di cases.js, teks di i18n.js, parser Lab di parser.js. Tanpa jaringan, tanpa library. */
/* Isi dengan alamat situs setelah deploy. Selama kosong, PNG tidak mencetak alamat. */
const SITE_URL = "https://museum-ai-halu.netlify.app/";

(function () {
  "use strict";

  const KUNCI_BAHASA = "museum_ai_halu_lang";
  const KUNCI_SUARA = "museum_ai_halu_sfx";
  const CONTOH = ["12,50", "18.000", "1.250.000", "2.500,75", "0,05", "1,234.56"];

  const simpan = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* diblokir */ } };
  const ambil = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const param = (k) => new URLSearchParams(location.search).get(k);

  function ubahURL(ubah) {
    const u = new URL(location.href);
    ubah(u.searchParams);
    try { history.replaceState(null, "", u.href); } catch (e) { /* file:// tertentu menolak */ }
  }

  let bahasa = [param("lang"), ambil(KUNCI_BAHASA), "id"].find((b) => b && TEKS.hasOwnProperty(b));
  let T = TEKS[bahasa];
  let data = [];
  let kategori = [];

  function pilihData() {
    T = TEKS[bahasa];
    data = bahasa === "en" ? CASES.map((c) => Object.assign({}, c, CASES_EN[c.kode])) : CASES;
    kategori = KATEGORI.map((k) => ({ id: k.id, nama: bahasa === "en" ? KATEGORI_EN[k.id] : k.nama }));
  }

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const isi = (pola, nilai) => pola.replace(/\{(\w+)\}/g, (_, k) => nilai[k]);
  const umumkan = (t) => { $("umum").textContent = t; };
  const situs = () => SITE_URL + (bahasa === "en" ? "?lang=en" : "");
  const linkKasus = (kode) => SITE_URL + "?case=" + kode.toLowerCase() + (bahasa === "en" ? "&lang=en" : "");

  let urutan = CASES.map((_, i) => i);
  let pos = 0;            // posisi di urutan
  let jawaban = [];       // "HALU" | "LOLOS", diindeks sesuai CASES
  let selesai = false;
  let saringan = "semua";
  let teksLab = "12,50";

  const benar = (i) => jawaban[i] === data[i].vonis;
  const skor = () => data.filter((_, i) => benar(i)).length;
  const lengkap = () => data.every((_, i) => jawaban[i]);

  function gelar(n) {
    const r = n / data.length;
    return T.gelar[r === 1 ? 0 : r >= 0.75 ? 1 : r >= 0.5 ? 2 : 3];
  }

  /* ---------- Suara sintetis (default mati) ---------- */
  let nyala = ambil(KUNCI_SUARA) === "on";
  let audio = null;

  function bunyi(jenis) {
    if (!nyala) return;
    try {
      const Kelas = window.AudioContext || window.webkitAudioContext;
      if (!Kelas) return;
      audio = audio || new Kelas();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const t = audio.currentTime;
      const nada = (dari, ke, lama, keras, mulai = 0) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.frequency.setValueAtTime(dari, t + mulai);
        o.frequency.exponentialRampToValueAtTime(ke, t + mulai + lama);
        g.gain.setValueAtTime(keras, t + mulai);
        g.gain.exponentialRampToValueAtTime(0.001, t + mulai + lama);
        o.connect(g).connect(audio.destination);
        o.start(t + mulai);
        o.stop(t + mulai + lama);
      };
      if (jenis === "stempel") nada(140, 45, 0.18, 0.5);
      else if (jenis === "tick") nada(2200, 1400, 0.03, 0.08);
      else if (jenis === "ding") { nada(880, 880, 0.5, 0.12, 0.2); nada(1320, 1320, 0.4, 0.06, 0.2); }
    } catch (e) { /* browser menolak AudioContext: diam saja */ }
  }

  function tampilSuara() {
    const b = $("suara");
    b.textContent = nyala ? "\u266a on" : "\u266a off";
    b.title = nyala ? T.suaraNyala : T.suaraMati;
    b.setAttribute("aria-label", b.title);
    b.setAttribute("aria-pressed", String(nyala));
  }

  /* ---------- Potongan tampilan ---------- */
  function label(c) {
    return `<span class="label ${c.vonis}">${T.vonis[c.vonis]}</span>` +
      (c.lencana ? ` <span class="label semu">${esc(c.lencana)}</span>` : "");
  }

  function sorot(teks, kode) {
    let hasil = esc(teks);
    ((TANDA[kode] || {})[bahasa] || []).forEach(([frasa, bagian]) => {
      const f = esc(frasa);
      hasil = hasil.split(f).join(f.replace(esc(bagian), `<mark>${esc(bagian)}</mark>`));
    });
    return hasil;
  }

  function banding(c, h, tandai) {
    const lembar = (b) => `<div class="lembar"><${h}>${esc(b.label)}</${h}><ul>${b.isi.map((x) => `<li>${tandai ? sorot(x, c.kode) : esc(x)}</li>`).join("")}</ul></div>`;
    return `<div class="banding">${lembar(c.sumber)}${lembar(c.output)}</div>`;
  }

  function penjelasan(c) {
    const [rawan, aman] = CUPLIKAN[c.kode][bahasa];
    const teks = KASUS_KODE.includes(c.kode) ? "" : `<div class="ubah">
        <div><h4>${T.sebelum}</h4><pre${c.vonis === "LOLOS" ? ' class="baik"' : ""}>${esc(c.sebelum)}</pre></div>
        <div><h4>${T.sesudah}</h4><pre class="baik">${esc(c.sesudah)}</pre></div>
      </div>`;
    return `<h4>${T.kenapa}</h4><p>${esc(c.kenapa)}</p>${teks}
      <details class="kode-bug">
        <summary>${T.lihatKode}</summary>
        <p class="ket">${T.ketKode}</p>
        <div class="ubah">
          <div><h4>${T.rawan}</h4><pre>${esc(rawan)}</pre></div>
          <div><h4>${T.aman}</h4><pre class="baik">${esc(aman)}</pre></div>
        </div>
      </details>
      <p class="tangkap">${T.tertangkap} <b>${esc(c.tangkap)}</b></p>`;
  }

  /* ---------- Inspeksi ---------- */
  function tampilKasus() {
    const idx = urutan[pos];
    const c = data[idx];
    const batang = urutan.map((i, p) => {
      const kelas = jawaban[i] ? (benar(i) ? "benar" : "salah") : (p === pos ? "kini" : "");
      return `<i class="${kelas}"></i>`;
    }).join("");
    const dua = (n) => String(n).padStart(2, "0");

    $("inspeksi").innerHTML = `
      <div class="progres">
        <span class="kode">${dua(pos + 1)} / ${dua(data.length)}</span>
        <span class="kode">${T.barang} ${c.kode}</span>
      </div>
      <div class="batang" aria-hidden="true">${batang}</div>
      <div class="alat">
        <button type="button" class="kecil-tombol" data-link="${c.kode}">${T.salinLink}</button>
        <button type="button" class="kecil-tombol" id="acak">${T.acak}</button>
      </div>
      <h2 id="judul-kasus" tabindex="-1">${esc(c.topik)}</h2>
      <p>${T.tanya}</p>
      ${banding(c, "h3", !!jawaban[idx])}
      <p id="pesan" role="status"></p>
      <div id="vonis"></div>`;

    if (jawaban[idx]) tampilHasil();
    else {
      $("vonis").innerHTML = `<div class="pilih">
        <button type="button" class="tombol halu" data-jawab="HALU">${T.tombolHalu} <kbd>H</kbd></button>
        <button type="button" class="tombol lolos" data-jawab="LOLOS">${T.tombolLolos} <kbd>L</kbd></button>
      </div>`;
    }
  }

  function tampilHasil() {
    const idx = urutan[pos];
    const c = data[idx];
    const ok = benar(idx);
    $("vonis").innerHTML = `<div class="hasil">
      <div class="cap">
        <span class="stempel ${ok ? "benar" : "kecoh"}">${ok ? T.benar : T.kecoh}</span>
        <span class="status">${T.statusAsli}: ${label(c)}</span>
      </div>
      ${penjelasan(c)}
      <div class="aksi"><button type="button" class="tombol utama" id="lanjut">${lengkap() ? T.lihatSkor : T.berikutnya} <kbd>Enter</kbd></button></div>
    </div>`;
  }

  function jawab(pilihan) {
    const idx = urutan[pos];
    if (selesai || jawaban[idx]) return;
    jawaban[idx] = pilihan;
    tampilKasus();
    bunyi("stempel");
    if (benar(idx)) bunyi("ding");
    $("lanjut").focus({ preventScroll: true });
    document.querySelector(".hasil").scrollIntoView({ block: "nearest" });
    const c = data[idx];
    umumkan(`${benar(idx) ? T.umumBenar : T.umumKecoh}. ${T.statusAsli} ${T.vonis[c.vonis]}${c.lencana ? ", " + c.lencana : ""}.`);
  }

  function lanjut() {
    if (selesai || !jawaban[urutan[pos]]) return;
    bunyi("tick");
    ubahURL((q) => q.delete("case"));
    if (lengkap()) {
      selesai = true;
      tampilSkor();
    } else {
      // kasus berikut yang belum dijawab, memutar ke awal kalau mulai dari deep link
      do pos = (pos + 1) % data.length; while (jawaban[urutan[pos]]);
      tampilKasus();
    }
    keAtas("#inspeksi h2");
  }

  function ulang() {
    pos = 0;
    jawaban = [];
    selesai = false;
    ubahURL((q) => q.delete("case"));
    tampilKasus();
  }

  function acak() {
    const lama = urutan.join();
    do {
      for (let i = urutan.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [urutan[i], urutan[j]] = [urutan[j], urutan[i]];
      }
    } while (urutan.join() === lama);
    bunyi("tick");
    ulang();
  }

  /* ---------- Salin ---------- */
  async function salinTeks(teks, pesanBerhasil) {
    const pesan = $("pesan");
    try {
      await navigator.clipboard.writeText(teks);
      pesan.textContent = pesanBerhasil;
      return;
    } catch (e) { /* lanjut ke cara lama */ }
    let kotak = $("teks-salin");
    if (!kotak) {
      kotak = document.createElement("textarea");
      kotak.id = "teks-salin";
      kotak.rows = 4;
      kotak.readOnly = true;
      kotak.setAttribute("aria-label", T.labelSalin);
      pesan.after(kotak);
    }
    kotak.value = teks;
    kotak.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    pesan.textContent = ok ? pesanBerhasil : T.salinManual;
  }

  /* ---------- Kartu skor ---------- */
  function ringkasan() {
    const n = skor();
    const petak = data.map((_, i) => (benar(i) ? "O" : "X")).join(" ");
    return isi(T.ringkasan, { skor: `${n}/${data.length}`, gelar: gelar(n), petak, url: situs() });
  }

  function tampilSkor() {
    const n = skor();
    const meleset = data.filter((_, i) => !benar(i));
    const semuaHalu = data.every((_, i) => jawaban[i] === "HALU");
    $("inspeksi").innerHTML = `<div class="skor">
      <p class="kode">${T.kartuSkor}</p>
      <h2 tabindex="-1" class="nilai">${n}/${data.length}</h2>
      <p class="gelar">${gelar(n)}</p>
      ${semuaHalu ? `<p>${T.semuaHalu}</p>` : ""}
      <h4>${T.tigaRem}</h4>
      <ol class="pelajaran">${T.pelajaran.map((p) => `<li>${esc(p)}</li>`).join("")}</ol>
      <h4>${T.bikinKecoh}</h4>
      ${meleset.length
        ? `<ul class="kecoh-daftar">${meleset.map((c) => `<li><span class="kode">${c.kode}</span> ${esc(c.judul)} ${label(c)}</li>`).join("")}</ul>`
        : `<p>${T.tanpaKecoh}</p>`}
      <div class="aksi">
        <button type="button" class="tombol utama" id="unduh">${T.unduh}</button>
        <button type="button" class="tombol" id="salin">${T.salin}</button>
        <a class="tombol" href="#arsip">${T.bukaArsip}</a>
        <button type="button" class="tombol" id="ulang">${T.ulangi}</button>
      </div>
      <p id="pesan" role="status"></p>
    </div>`;
  }

  /* ---------- PNG ---------- */
  function bungkus(g, teks, x, y, lebar, tinggi) {
    let baris = "";
    for (const kata of teks.split(" ")) {
      const coba = baris ? baris + " " + kata : kata;
      if (g.measureText(coba).width > lebar && baris) {
        g.fillText(baris, x, y);
        baris = kata;
        y += tinggi;
      } else baris = coba;
    }
    g.fillText(baris, x, y);
    return y + tinggi;
  }

  function gambarKartu() {
    const kanvas = document.createElement("canvas");
    kanvas.width = 1080;
    kanvas.height = 1350;
    const g = kanvas.getContext("2d");
    const css = getComputedStyle(document.documentElement);
    const v = (n) => css.getPropertyValue(n).trim();
    const serif = v("--serif"), sans = v("--sans"), mono = v("--mono");
    const n = skor();

    g.fillStyle = v("--kertas"); g.fillRect(0, 0, 1080, 1350);
    g.fillStyle = v("--garis"); g.fillRect(64, 64, 968, 1238);
    g.fillStyle = v("--kartu"); g.fillRect(48, 48, 968, 1238);
    g.strokeStyle = v("--tinta"); g.lineWidth = 2; g.strokeRect(48, 48, 968, 1238);

    g.textBaseline = "alphabetic";
    g.fillStyle = v("--tinta");
    g.font = `700 64px ${serif}`; g.fillText("MUSEUM AI HALU", 96, 160);
    g.font = `700 28px ${mono}`; g.fillText(T.kartuSkor, 96, 210);
    g.fillRect(96, 240, 872, 2);
    g.font = `700 200px ${mono}`; g.fillText(`${n}/${data.length}`, 96, 420);
    g.font = `700 52px ${serif}`; g.fillText(gelar(n), 96, 494);

    const kolom = 6, sela = 12, tinggi = 88;
    const lebar = (872 - sela * (kolom - 1)) / kolom;
    g.textAlign = "center";
    data.forEach((c, i) => {
      const x = 96 + (i % kolom) * (lebar + sela);
      const y = 532 + Math.floor(i / kolom) * (tinggi + sela);
      g.fillStyle = benar(i) ? v("--hijau") : v("--merah");
      g.fillRect(x, y, lebar, tinggi);
      g.fillStyle = "#fff";
      g.font = `700 22px ${mono}`; g.fillText(c.kode, x + lebar / 2, y + 37);
      g.font = `700 26px ${mono}`; g.fillText(benar(i) ? T.tepatPetak : T.kecohPetak, x + lebar / 2, y + 70, lebar - 12);
    });
    g.textAlign = "left";

    g.fillStyle = v("--tinta");
    g.font = `700 36px ${serif}`; g.fillText(T.tigaRem, 96, 790);
    g.font = `30px ${sans}`;
    let y = 842;
    T.pelajaran.forEach((p, i) => {
      g.fillText(`${i + 1}.`, 96, y);
      y = bungkus(g, p, 140, y, 820, 40) + 14;
    });

    g.fillStyle = v("--garis");
    g.fillRect(96, 1104, 872, 2);

    const cap = isi(T.cap, { n: data.length });
    g.font = `700 24px ${mono}`;
    const lebarCap = g.measureText(cap).width + 48;
    g.strokeStyle = g.fillStyle = v("--merah");
    g.lineWidth = 2;
    g.strokeRect(96, 1128, lebarCap, 52);
    g.strokeRect(101, 1133, lebarCap - 10, 42);
    g.fillText(cap, 120, 1162);

    g.fillStyle = v("--tinta-2");
    g.font = `26px ${sans}`;
    g.fillText(T.edukatif, 96, SITE_URL ? 1218 : 1236);
    if (SITE_URL) {
      g.fillStyle = v("--tinta");
      g.font = `700 24px ${mono}`;
      g.fillText(situs(), 96, 1252, 872);
    }
    return kanvas;
  }

  function unduh() {
    const nama = T.namaFile;
    gambarKartu().toBlob((blob) => {
      if (!blob) { $("pesan").textContent = T.gagalPng; return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nama;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      $("pesan").textContent = T.terunduh;
    }, "image/png");
  }

  /* ---------- Arsip ---------- */
  function tampilArsip(filter) {
    saringan = filter;
    const list = data.filter((c) => filter === "semua" || c.kategori === filter);
    $("daftar").innerHTML = list.map((c) => {
      const kat = kategori.find((k) => k.id === c.kategori).nama;
      return `<details data-kode="${c.kode}">
        <summary>
          <span class="kode">${c.kode}</span>
          <span><b>${esc(c.judul)}</b><span class="ket">${esc(kat)}</span></span>
          <span class="status">${label(c)}</span>
        </summary>
        <div class="isi">${banding(c, "h4", true)}${penjelasan(c)}</div>
      </details>`;
    }).join("");
    $("jumlah").textContent = isi(T.jumlah, { n: list.length });
    document.querySelectorAll("#saring button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
  }

  /* ---------- Lab ---------- */
  function hasilLab() {
    const h = Parser.bandingkan(teksLab);
    const angka = (n) => n === null ? `<output class="tidak">${T.labTidakSah}</output>`
      : Number.isNaN(n) ? `<output class="tidak">${T.labNaN}</output>` : `<output>${esc(n)}</output>`;
    const lembar = (judul, ket, n, id) => `<div class="lembar" id="${id}"><h3>${judul}</h3><div>${angka(n)}<p class="ket">${ket}</p></div></div>`;
    if (!h.teks) { $("lab-hasil").innerHTML = `<p class="peringatan">${T.labKosong}</p>`; return; }

    const pesan = [];
    if (!h.sah) pesan.push(T.labInvalid);
    if (h.ambigu) pesan.push(T.labAmbigu);
    h.meleset.forEach((m) => pesan.push(isi(m.kali === null || m.kali === 1 ? T.labMelesetNol : T.labMeleset, {
      lokal: m.lokal, kali: m.kali === null ? "" : m.kali.toLocaleString(bahasa === "en" ? "en-US" : "id-ID")
    })));
    const aman = h.sah && !pesan.length;
    if (aman) pesan.push(T.labAman);
    const pemicu = h.meleset.length && /[.,]/.test(h.teks)
      ? `<p class="ket">${T.labPemicu}</p><p class="pemicu">${esc(h.teks).replace(/[.,]/g, "<mark>$&</mark>")}</p>` : "";

    $("lab-hasil").innerHTML = `<div class="banding3">
        ${lembar(T.labNaif, T.labNaifKet, h.naif, "lab-naif")}
        ${lembar("id-ID (1.234,56)", T.labIdKet, h.lokal["id-ID"], "lab-id")}
        ${lembar("en-US (1,234.56)", T.labEnKet, h.lokal["en-US"], "lab-en")}
      </div>
      <p class="ket">${T.labHasilKet}</p>
      ${pemicu}
      <div class="peringatan${aman ? " aman" : ""}" role="status">${pesan.map((p) => `<p>${esc(p)}</p>`).join("")}</div>`;
  }

  function tampilLab() {
    $("lab").innerHTML = `
      <h2 id="judul-lab" tabindex="-1">${T.labJudul}</h2>
      <p>${T.labKet}</p>
      <p><label class="ket" for="lab-input">${T.labInput}</label><br>
        <input id="lab-input" class="lab-input" inputmode="decimal" autocomplete="off" spellcheck="false" maxlength="32"></p>
      <div class="contoh" role="group" aria-label="${T.labContoh}">
        ${CONTOH.map((x) => `<button type="button" class="kecil-tombol" data-contoh="${x}">${x}</button>`).join("")}
      </div>
      <div id="lab-hasil"></div>`;
    $("lab-input").value = teksLab;
    hasilLab();
  }

  /* ---------- Bahasa ---------- */
  function terapkanBahasa() {
    pilihData();
    document.documentElement.lang = bahasa;
    document.title = T.judulHalaman;
    document.querySelector('meta[name="description"]').content = T.deskripsi;
    document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = T[n.dataset.i18n]; });
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === bahasa)));
    document.querySelector("header nav").setAttribute("aria-label", T.utama);
    $("inspeksi").setAttribute("aria-label", T.inspeksi);
    $("saring").setAttribute("aria-label", T.saring);
    $("saring").innerHTML = [{ id: "semua", nama: T.semua }, ...kategori]
      .map((k) => `<button type="button" data-filter="${k.id}">${esc(k.nama)}</button>`).join("");
    const terbuka = [...document.querySelectorAll("#daftar > details[open]")].map((d) => d.dataset.kode);
    tampilArsip(saringan);
    terbuka.forEach((k) => { const d = document.querySelector(`#daftar > details[data-kode="${k}"]`); if (d) d.open = true; });
    if (selesai) tampilSkor(); else tampilKasus();
    tampilLab();
    tampilSuara();
    umumkan("");
  }

  function gantiBahasa(baru) {
    if (baru === bahasa || !TEKS.hasOwnProperty(baru)) return;
    bahasa = baru;
    simpan(KUNCI_BAHASA, baru);
    // Parameter di URL menang atas penyimpanan, jadi samakan supaya muat ulang tidak balik ke bahasa lama.
    ubahURL((q) => { if (q.has("lang")) q.set("lang", baru); });
    terapkanBahasa();
  }

  /* ---------- Navigasi ---------- */
  const TAB = ["beranda", "inspeksi", "arsip", "lab"];
  const tampilan = () => {
    const h = location.hash.slice(1);
    return TAB.includes(h) ? h : "beranda";
  };

  function keAtas(pilih) {
    window.scrollTo(0, 0);
    const el = document.querySelector(pilih);
    if (el) el.focus({ preventScroll: true });
  }

  function rute(pindahFokus) {
    const t = tampilan();
    TAB.forEach((id) => { $(id).hidden = id !== t; });
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if (a.dataset.nav === t) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (pindahFokus) keAtas(`#${t} h1, #${t} h2`);
  }

  /* ?case=ex-11 langsung membuka kasus itu di tab Inspeksi. */
  const diminta = CASES.findIndex((c) => c.kode.toLowerCase() === String(param("case")).toLowerCase());
  if (diminta >= 0) {
    pos = urutan.indexOf(diminta);
    if (!location.hash) {
      try { history.replaceState(null, "", location.href + "#inspeksi"); } catch (e) { location.hash = "inspeksi"; }
    }
  }

  terapkanBahasa();
  rute(false);
  window.addEventListener("hashchange", () => { bunyi("tick"); rute(true); });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.id === "mulai") {
      if (selesai) ulang();
      location.hash = "inspeksi";
    }
    else if (b.id === "suara") { nyala = !nyala; simpan(KUNCI_SUARA, nyala ? "on" : "off"); tampilSuara(); bunyi("stempel"); }
    else if (b.dataset.lang) gantiBahasa(b.dataset.lang);
    else if (b.dataset.jawab) jawab(b.dataset.jawab);
    else if (b.dataset.filter) tampilArsip(b.dataset.filter);
    else if (b.dataset.contoh) { teksLab = b.dataset.contoh; $("lab-input").value = teksLab; hasilLab(); bunyi("tick"); }
    else if (b.dataset.link) salinTeks(linkKasus(b.dataset.link), T.linkTersalin);
    else if (b.id === "acak") { acak(); keAtas("#inspeksi h2"); }
    else if (b.id === "lanjut") lanjut();
    else if (b.id === "ulang") { ulang(); keAtas("#inspeksi h2"); }
    else if (b.id === "salin") salinTeks(ringkasan(), T.tersalin);
    else if (b.id === "unduh") unduh();
  });

  document.addEventListener("input", (e) => {
    if (e.target.id !== "lab-input") return;
    teksLab = e.target.value;
    hasilLab();
  });

  document.addEventListener("keydown", (e) => {
    if (tampilan() !== "inspeksi" || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.target.closest("input, textarea")) return;
    const k = e.key.toLowerCase();
    if (k === "h") jawab("HALU");
    else if (k === "l") jawab("LOLOS");
    else if (k === "enter" || k === " ") {
      // Tombol, tautan, dan summary yang sedang fokus sudah menangani Enter/Spasi sendiri.
      if (e.target.closest("button, a, summary")) return;
      if (jawaban[urutan[pos]] && !selesai) { e.preventDefault(); lanjut(); }
    }
  });
})();
