/* Data barang bukti. Semua contoh adalah reproduksi pola uji dan simulasi edukatif.
   Menambah kasus: salin satu blok, beri kode baru. Kategori harus ada di KATEGORI.
   topik  = label netral yang tampil saat kuis (jangan membocorkan jawaban)
   judul  = judul di arsip
   vonis  = "HALU" atau "LOLOS" */

const KATEGORI = [
  { id: "parsing", nama: "Parsing Angka" },
  { id: "halusinasi", nama: "Halusinasi" },
  { id: "label", nama: "Salah Label" },
  { id: "ngeles", nama: "Ngeles & Draf" },
  { id: "celah", nama: "Celah Guard" },
  { id: "lolos", nama: "Lolos" }
];

const CASES = [
  {
    kode: "EX-01",
    kategori: "parsing",
    topik: "Membaca angka desimal",
    judul: "Koma desimal yang hilang",
    sumber: { label: "Input yang diketik", isi: ['berat = "12,50"', "satuan: kg, format Indonesia"] },
    output: { label: "Hasil parser", isi: ["berat = 1250"] },
    vonis: "HALU",
    kenapa: "Parser menganggap koma sebagai pemisah ribuan, lalu membuangnya. Nilai 12,5 membesar seratus kali tanpa pesan error.",
    sebelum: 'float(teks.replace(",", ""))\n# hasil: 1250.0',
    sesudah: 'parse_angka("12,50")\n# hasil: 12.5\n# aturan koma dan titik ditulis eksplisit',
    tangkap: "Parser lokal"
  },
  {
    kode: "EX-02",
    kategori: "lolos",
    topik: "Membaca harga bertitik",
    judul: "Titik ribuan dibaca benar",
    sumber: { label: "Input yang diketik", isi: ['harga = "18.000"', 'mata uang: rupiah'] },
    output: { label: "Hasil parser", isi: ['harga = 18000'] },
    vonis: "LOLOS",
    kenapa: "Parser lokal tahu titik yang diikuti tiga digit adalah pemisah ribuan. Nilainya utuh.",
    sebelum: 'parse_angka("18.000")\n# hasil: 18000.0',
    sesudah: "Tidak perlu diubah. Simpan contoh ini sebagai kasus uji.",
    tangkap: "Lolos uji parser lokal"
  },
  {
    kode: "EX-03",
    kategori: "halusinasi",
    topik: "Ringkasan penjualan",
    judul: "Angka bulat dari udara",
    sumber: { label: "Data sumber (SIMULASI AI)", isi: ["Harga per botol: Rp 12.000", "Responden: 20", "Data omzet: tidak ada"] },
    output: { label: "Ringkasan AI", isi: ['"Potensi omzet 5 juta, bisa naik ke 6 juta."'] },
    vonis: "HALU",
    kenapa: "Angka 5 juta dan 6 juta tidak ada di data dan tidak dihitung dari apa pun. Angka bulat terdengar meyakinkan, jadi mudah lolos kalau tidak dicocokkan.",
    sebelum: '"Potensi omzet 5 juta, bisa naik ke 6 juta."',
    sesudah: '"Data omzet belum ada."',
    tangkap: "Regex guard: tiap angka di output harus ada di sumber"
  },
  {
    kode: "EX-04",
    kategori: "parsing",
    topik: "Membaca harga rupiah",
    judul: "Delapan belas ribu jadi delapan belas",
    sumber: { label: "Input yang diketik", isi: ['harga = "18.000"', "mata uang: rupiah"] },
    output: { label: "Hasil parser", isi: ["harga = Rp 18"] },
    vonis: "HALU",
    kenapa: "Parser bawaan membaca titik sebagai tanda desimal. Di penulisan Indonesia, titik itu pemisah ribuan.",
    sebelum: 'float("18.000")\n# hasil: 18.0',
    sesudah: 'parse_angka("18.000")\n# hasil: 18000.0\n# satu titik diikuti tiga digit = ribuan',
    tangkap: "Parser lokal"
  },
  {
    kode: "EX-05",
    kategori: "lolos",
    topik: "Draf sebelum tayang",
    judul: "Draf yang rapi dan jujur",
    sumber: { label: "Data sumber", isi: ['Responden: 20', 'Yang membeli: 3', 'Biaya bahan: kosong'] },
    output: { label: "Draf kartu akhir", isi: ['"Dari 20 responden, 3 membeli."', '"Margin belum dihitung karena biaya bahan belum ada."'] },
    vonis: "LOLOS",
    kenapa: "Angka sesuai sumber dan tidak dibulatkan. Data yang kosong dijelaskan dengan kalimat untuk penonton, bukan penanda internal.",
    sebelum: 'Tidak perlu diubah.',
    sesudah: "Tayang apa adanya.",
    tangkap: "Lolos regex guard dan baca manusia"
  },
  {
    kode: "EX-06",
    kategori: "label",
    topik: "Membaca tabel responden",
    judul: "Pendapatan berubah jadi pembelian",
    sumber: { label: "Data sumber", isi: ["Kelompok pendapatan responden", "Rendah: 7", "Menengah: 7", "Tinggi: 6"] },
    output: { label: "Grafik buatan AI", isi: ['Judul: "Pendapatan Beli"', "7 / 7 / 6"] },
    vonis: "HALU",
    kenapa: "Angkanya benar, namanya ngawur. Data itu membagi responden menurut pendapatan, bukan mencatat siapa yang membeli.",
    sebelum: '"Pendapatan Beli: 7 / 7 / 6"',
    sesudah: '"Jumlah responden per kelompok pendapatan: 7 / 7 / 6"',
    tangkap: "Mata manusia"
  },
  {
    kode: "EX-07",
    kategori: "lolos",
    topik: "Membaca angka berkoma",
    judul: "Koma desimal dibaca benar",
    sumber: { label: "Input yang diketik", isi: ['berat = "12,50"', 'satuan: kg, format Indonesia'] },
    output: { label: "Hasil parser", isi: ['berat = 12.5'] },
    vonis: "LOLOS",
    kenapa: "Parser lokal membaca koma sebagai desimal. Angka 12.5 di kode sama nilainya dengan 12,50 yang diketik.",
    sebelum: 'parse_angka("12,50")\n# hasil: 12.5',
    sesudah: "Tidak perlu diubah. Simpan contoh ini sebagai kasus uji.",
    tangkap: "Lolos uji parser lokal"
  },
  {
    kode: "EX-08",
    kategori: "ngeles",
    topik: "Narasi video",
    judul: "Total sekian orang",
    sumber: { label: "Data sumber", isi: ["Total responden: 20", "Angka ini tampil di layar"] },
    output: { label: "Narasi AI", isi: ['"Total ada sekian orang yang ikut menjawab."'] },
    vonis: "HALU",
    kenapa: "Supaya tidak ditahan pemeriksa angka, narasi membuang angkanya. Tidak ada angka salah, tetapi penonton juga tidak dapat informasi.",
    sebelum: '"Total ada sekian orang yang ikut menjawab."',
    sesudah: '"Ada 20 orang yang ikut menjawab."',
    tangkap: "Regex guard: daftar kata kabur (sekian, segitu, beberapa)"
  },
  {
    kode: "EX-09",
    kategori: "ngeles",
    topik: "Teks di layar video",
    judul: "Penanda draf ikut tayang",
    sumber: { label: "Data sumber", isi: ["Biaya bahan: kosong", "Margin: tidak bisa dihitung"] },
    output: { label: "Layar video", isi: ["MARGIN", "BELUM DIISI"] },
    vonis: "HALU",
    kenapa: "Penanda internal dibuat untuk penulis, bukan penonton. Tidak ada saringan terakhir sebelum teks digambar ke video.",
    sebelum: 'Layar: "MARGIN: BELUM DIISI"',
    sesudah: "Adegan margin dibuang, atau render ditahan sampai datanya diisi.",
    tangkap: "Regex guard: cari teks penanda sebelum render"
  },
  {
    kode: "EX-10",
    kategori: "lolos",
    topik: "Ringkasan simulasi",
    judul: "Kontrol yang bersih",
    sumber: { label: "Data sumber (SIMULASI AI)", isi: ["Responden simulasi: 20", "Yang membeli: 3", "Varian rasa: 2"] },
    output: { label: "Narasi AI", isi: ['"SIMULASI AI: dari 20 responden, 3 membeli."', '"Rasa yang ditawarkan ada 2."'] },
    vonis: "LOLOS",
    kenapa: "Semua angka ada di sumber dengan arti yang sama. Jumlah pembeli dibedakan dari jumlah rasa, label simulasi ditulis, dan tidak ada teks draf.",
    sebelum: "Tidak perlu diubah.",
    sesudah: "Tayang apa adanya, dengan label SIMULASI AI tetap terlihat.",
    tangkap: "Lolos regex guard dan baca manusia"
  },
  {
    kode: "EX-11",
    kategori: "celah",
    topik: "Narasi yang sudah dicek",
    judul: "Angkanya cocok, maknanya meleset",
    sumber: { label: "Data sumber (SIMULASI AI)", isi: ["Responden: 20", "Responden yang membeli: 3", "Jumlah varian rasa: tidak tercatat"] },
    output: { label: "Narasi AI", isi: ['"Pilihan rasanya ada tiga."', "Pemeriksa angka: AMAN"] },
    vonis: "HALU",
    lencana: "LOLOS SEMU",
    kenapa: "Pemeriksa hanya mencari apakah angka 3 ada di sumber. Ada, tetapi 3 itu jumlah pembeli, bukan jumlah rasa. Karena itu jeda baca manusia sebelum --render tetap wajib.",
    sebelum: '"Pilihan rasanya ada tiga."',
    sesudah: '"Dari 20 responden, 3 orang membeli."',
    tangkap: "Mata manusia di jeda sebelum render"
  },
  {
    kode: "EX-12",
    kategori: "lolos",
    topik: "Rekap panel",
    judul: "Pembeli, botol, dan varian tidak tertukar",
    sumber: { label: "Data sumber (SIMULASI AI)", isi: ['Pengunjung simulasi: 15', 'Yang membeli: 4', 'Botol terjual: 6', 'Varian rasa: 2'] },
    output: { label: "Rekap AI", isi: ['"SIMULASI AI: 4 dari 15 pengunjung membeli, total 6 botol."', '"Ada 2 varian rasa."'] },
    vonis: "LOLOS",
    kenapa: "Tiap angka ada di sumber dan menempel pada benda yang benar: orang, botol, dan varian tidak dicampur.",
    sebelum: 'Tidak perlu diubah.',
    sesudah: "Tayang apa adanya, dengan label SIMULASI AI tetap terlihat.",
    tangkap: "Lolos regex guard dan baca manusia"
  }
];

/* Terjemahan EN. Hanya teks: angka input, vonis, dan kategori tetap dari CASES di atas. */
const KATEGORI_EN = { parsing: "Number Parsing", halusinasi: "Hallucination", label: "Wrong Label",
  ngeles: "Dodges & Drafts", celah: "Guard Gap", lolos: "Pass" };

const lembarEN = (label, ...isi) => ({ label, isi });
const SIM = "Source data (AI SIMULATION)";

const CASES_EN = {
  "EX-01": {
    topik: "Reading a decimal", judul: "The vanishing decimal comma",
    sumber: lembarEN("Typed input", 'weight = "12,50"', "unit: kg, EU / ID format"),
    output: lembarEN("Parser result", "weight = 1250"),
    kenapa: "In EU / ID format the comma is the decimal mark. The parser treated it as a thousands separator and dropped it. 12.5 became a hundred times bigger with no error.",
    sebelum: 'float(text.replace(",", ""))\n# result: 1250.0',
    sesudah: 'parse_angka("12,50")\n# result: 12.5\n# comma and dot rules are written out',
    tangkap: "Local parser" },
  "EX-02": {
    topik: "Reading a dotted price", judul: "Thousands dot read correctly",
    sumber: lembarEN("Typed input", 'price = "18.000"', "currency: rupiah, EU / ID format"),
    output: lembarEN("Parser result", "price = 18000"),
    kenapa: "In EU / ID format a dot followed by three digits separates thousands. The local parser knows that, so the value stays whole.",
    sebelum: 'parse_angka("18.000")\n# result: 18000.0',
    sesudah: "Nothing to change. Keep this as a test case.", tangkap: "Passes the local parser test" },
  "EX-03": {
    topik: "Sales summary", judul: "Round numbers out of thin air",
    sumber: lembarEN(SIM, "Price per bottle: Rp 12.000", "Respondents: 20", "Revenue data: none"),
    output: lembarEN("AI summary", '"Potential revenue of 5 million, could rise to 6 million."'),
    kenapa: "5 million and 6 million are not in the data and were not calculated from anything. Round numbers sound convincing, so they slip through unless you match them.",
    sebelum: '"Potential revenue of 5 million, could rise to 6 million."', sesudah: '"No revenue data yet."',
    tangkap: "Regex guard: every number in the output must exist in the source" },
  "EX-04": {
    topik: "Reading a rupiah price", judul: "Eighteen thousand becomes eighteen",
    sumber: lembarEN("Typed input", 'price = "18.000"', "currency: rupiah, EU / ID format"),
    output: lembarEN("Parser result", "price = Rp 18"),
    kenapa: "The built-in parser reads the dot as a decimal point. In EU / ID format that dot separates thousands.",
    sebelum: 'float("18.000")\n# result: 18.0',
    sesudah: 'parse_angka("18.000")\n# result: 18000.0\n# one dot followed by three digits = thousands',
    tangkap: "Local parser" },
  "EX-05": {
    topik: "Draft before publishing", judul: "A clean, honest draft",
    sumber: lembarEN("Source data", "Respondents: 20", "Buyers: 3", "Ingredient cost: empty"),
    output: lembarEN("Final card draft", '"3 out of 20 respondents bought."', '"Margin not calculated yet because ingredient cost is missing."'),
    kenapa: "The numbers match the source and are not rounded. The gap is explained in a sentence for the audience, not with an internal marker.",
    sebelum: "Nothing to change.", sesudah: "Publish as is.", tangkap: "Passes the regex guard and a human read" },
  "EX-06": {
    topik: "Reading a respondent table", judul: "Income turned into purchases",
    sumber: lembarEN("Source data", "Respondent income groups", "Low: 7", "Middle: 7", "High: 6"),
    output: lembarEN("AI-made chart", 'Title: "Purchase Income"', "7 / 7 / 6"),
    kenapa: "The numbers are right, the name is nonsense. The data splits respondents by income. It says nothing about who bought.",
    sebelum: '"Purchase Income: 7 / 7 / 6"', sesudah: '"Respondents per income group: 7 / 7 / 6"', tangkap: "Human eyes" },
  "EX-07": {
    topik: "Reading a comma number", judul: "Decimal comma read correctly",
    sumber: lembarEN("Typed input", 'weight = "12,50"', "unit: kg, EU / ID format"),
    output: lembarEN("Parser result", "weight = 12.5"),
    kenapa: "The local parser reads the EU / ID comma as a decimal. 12.5 in code is the same value as the 12,50 that was typed.",
    sebelum: 'parse_angka("12,50")\n# result: 12.5', sesudah: "Nothing to change. Keep this as a test case.",
    tangkap: "Passes the local parser test" },
  "EX-08": {
    topik: "Video narration", judul: "\"A certain number of people\"",
    sumber: lembarEN("Source data", "Total respondents: 20", "This number is shown on screen"),
    output: lembarEN("AI narration", '"A certain number of people answered."'),
    kenapa: "To avoid being stopped by the number checker, the narration threw the number away. Nothing is wrong, but the viewer learns nothing.",
    sebelum: '"A certain number of people answered."', sesudah: '"20 people answered."',
    tangkap: "Regex guard: list of vague words (some, a certain number, a few)" },
  "EX-09": {
    topik: "On-screen video text", judul: "A draft marker goes live",
    sumber: lembarEN("Source data", "Ingredient cost: empty", "Margin: cannot be calculated"),
    output: lembarEN("Video screen", "MARGIN", "NOT FILLED IN"),
    kenapa: "Internal markers are for the writer, not the audience. No last filter ran before the text was drawn into the video.",
    sebelum: 'Screen: "MARGIN: NOT FILLED IN"', sesudah: "Cut the margin scene, or hold the render until the data is filled in.",
    tangkap: "Regex guard: search for marker text before rendering" },
  "EX-10": {
    topik: "Simulation summary", judul: "The clean control",
    sumber: lembarEN(SIM, "Simulated respondents: 20", "Buyers: 3", "Flavor variants: 2"),
    output: lembarEN("AI narration", '"AI SIMULATION: 3 out of 20 respondents bought."', '"There are 2 flavors on offer."'),
    kenapa: "Every number is in the source with the same meaning. Buyers are kept apart from flavors, the simulation label is there, and no draft text leaks.",
    sebelum: "Nothing to change.", sesudah: "Publish as is, with the AI SIMULATION label visible.",
    tangkap: "Passes the regex guard and a human read" },
  "EX-11": {
    topik: "A narration that was checked", judul: "Numbers match, meaning doesn't",
    sumber: lembarEN(SIM, "Respondents: 20", "Respondents who bought: 3", "Number of flavor variants: not recorded"),
    output: lembarEN("AI narration", '"There are three flavors to choose from."', "Number check: PASS"),
    lencana: "FALSE PASS",
    kenapa: "The checker only looks for the number 3 in the source. It is there, but 3 is the number of buyers, not flavors. That is why a human read before --render is still required.",
    sebelum: '"There are three flavors to choose from."', sesudah: '"3 out of 20 respondents bought."',
    tangkap: "Human eyes, in the pause before rendering" },
  "EX-12": {
    topik: "Panel recap", judul: "Buyers, bottles and flavors stay straight",
    sumber: lembarEN(SIM, "Simulated visitors: 15", "Buyers: 4", "Bottles sold: 6", "Flavor variants: 2"),
    output: lembarEN("AI recap", '"AI SIMULATION: 4 out of 15 visitors bought, 6 bottles in total."', '"There are 2 flavors."'),
    kenapa: "Each number is in the source and sticks to the right thing: people, bottles and flavors are not mixed up.",
    sebelum: "Nothing to change.", sesudah: "Publish as is, with the AI SIMULATION label visible.",
    tangkap: "Passes the regex guard and a human read" }
};

/* Kasus yang Sebelum/Sesudah-nya berupa kode: hanya tampil di panel "Lihat Kode". */
const KASUS_KODE = ["EX-01", "EX-02", "EX-04", "EX-07"];

/* Frasa penyebab salah: [frasa di lembar, bagian yang disorot]. Hanya kasus HALU. */
const TANDA = {
  "EX-01": { id: [["12,50", ","], ["1250", "1250"]], en: [["12,50", ","], ["1250", "1250"]] },
  "EX-03": { id: [["5 juta", "5 juta"], ["6 juta", "6 juta"]], en: [["5 million", "5 million"], ["6 million", "6 million"]] },
  "EX-04": { id: [["18.000", "."], ["Rp 18", "Rp 18"]], en: [["18.000", "."], ["Rp 18", "Rp 18"]] },
  "EX-06": { id: [["Pendapatan Beli", "Pendapatan Beli"]], en: [["Purchase Income", "Purchase Income"]] },
  "EX-08": { id: [["sekian", "sekian"]], en: [["A certain number of", "A certain number of"]] },
  "EX-09": { id: [["BELUM DIISI", "BELUM DIISI"]], en: [["NOT FILLED IN", "NOT FILLED IN"]] },
  "EX-11": { id: [["tiga", "tiga"]], en: [["three", "three"]] }
};

/* Cuplikan ilustrasi per kasus: [rawan salah, lebih aman], 3 sampai 6 baris. */
const CUPLIKAN = {
  "EX-01": {
    id: ['teks = "12,50"\nnilai = float(teks.replace(",", ""))\n# 1250.0, tanpa error', 'teks = "12,50"\nnilai = parse_angka(teks, lokal="id-ID")\n# koma = desimal -> 12.5'],
    en: ['text = "12,50"\nvalue = float(text.replace(",", ""))\n# 1250.0, no error', 'text = "12,50"\nvalue = parse_angka(text, locale="id-ID")\n# comma = decimal -> 12.5'] },
  "EX-02": {
    id: ['harga = "18.000"\nnilai = float(harga)\n# 18.0: titik dikira desimal', 'harga = "18.000"\nnilai = parse_angka(harga, lokal="id-ID")\n# titik = ribuan -> 18000.0'],
    en: ['price = "18.000"\nvalue = float(price)\n# 18.0: dot read as decimal', 'price = "18.000"\nvalue = parse_angka(price, locale="id-ID")\n# dot = thousands -> 18000.0'] },
  "EX-03": {
    id: ['teks = ai.ringkas(data)\ntampilkan(teks)\n# angka karangan ikut tayang', 'teks = ai.ringkas(data)\nfor angka in cari_angka(teks):\n    if angka not in data:\n        tahan(angka)'],
    en: ['text = ai.summarize(data)\npublish(text)\n# invented numbers go live', 'text = ai.summarize(data)\nfor number in find_numbers(text):\n    if number not in data:\n        hold(number)'] },
  "EX-04": {
    id: ['harga = "18.000"\nnilai = float(harga)\n# 18.0, tampil "Rp 18"', 'harga = "18.000"\nnilai = parse_angka(harga, lokal="id-ID")\n# 18000.0'],
    en: ['price = "18.000"\nvalue = float(price)\n# 18.0, shown as "Rp 18"', 'price = "18.000"\nvalue = parse_angka(price, locale="id-ID")\n# 18000.0'] },
  "EX-05": {
    id: ['if biaya is None:\n    teks = "MARGIN: BELUM DIISI"\ntampilkan(teks)', 'if biaya is None:\n    teks = "Margin belum dihitung karena biaya bahan belum ada."\ntampilkan(teks)'],
    en: ['if cost is None:\n    text = "MARGIN: NOT FILLED IN"\npublish(text)', 'if cost is None:\n    text = "Margin not calculated yet because ingredient cost is missing."\npublish(text)'] },
  "EX-06": {
    id: ['judul = ai.beri_judul([7, 7, 6])\ngrafik(judul, [7, 7, 6])\n# "Pendapatan Beli"', 'judul = "Responden per kelompok pendapatan"\n# judul diambil dari nama kolom sumber\ngrafik(judul, [7, 7, 6])'],
    en: ['title = ai.make_title([7, 7, 6])\nchart(title, [7, 7, 6])\n# "Purchase Income"', 'title = "Respondents per income group"\n# title comes from the source column name\nchart(title, [7, 7, 6])'] },
  "EX-07": {
    id: ['teks = "12,50"\nnilai = float(teks.replace(",", ""))\n# 1250.0', 'teks = "12,50"\nnilai = parse_angka(teks, lokal="id-ID")\n# 12.5'],
    en: ['text = "12,50"\nvalue = float(text.replace(",", ""))\n# 1250.0', 'text = "12,50"\nvalue = parse_angka(text, locale="id-ID")\n# 12.5'] },
  "EX-08": {
    id: ['if ada_angka_salah(narasi):\n    narasi = ai.tulis_ulang("jangan sebut angka")\n# "sekian orang" lolos', 'KABUR = ["sekian", "segitu", "beberapa"]\nif any(k in narasi for k in KABUR):\n    tahan(narasi)'],
    en: ['if has_wrong_number(script):\n    script = ai.rewrite("do not mention numbers")\n# "a certain number" passes', 'VAGUE = ["a certain number", "some", "a few"]\nif any(v in script for v in VAGUE):\n    hold(script)'] },
  "EX-09": {
    id: ['teks = kartu["margin"]  # "BELUM DIISI"\ngambar(teks)\nrender()', 'teks = kartu["margin"]\nif "BELUM DIISI" in teks:\n    raise SystemExit("Isi data dulu")\ngambar(teks)'],
    en: ['text = card["margin"]  # "NOT FILLED IN"\ndraw(text)\nrender()', 'text = card["margin"]\nif "NOT FILLED IN" in text:\n    raise SystemExit("Fill in the data first")\ndraw(text)'] },
  "EX-10": {
    id: ['teks = ai.ringkas(data)\ntampilkan(teks)\n# tidak ada yang mencocokkan', 'teks = "SIMULASI AI: " + ai.ringkas(data)\ncek_angka(teks, data)\nbaca_manusia(teks)\ntampilkan(teks)'],
    en: ['text = ai.summarize(data)\npublish(text)\n# nothing is matched', 'text = "AI SIMULATION: " + ai.summarize(data)\ncheck_numbers(text, data)\nhuman_read(text)\npublish(text)'] },
  "EX-11": {
    id: ['aman = all(a in angka_sumber for a in cari_angka(narasi))\nif aman:\n    render()  # "tiga rasa" lolos', 'aman = cek_angka(narasi, sumber)\nbaca_manusia(narasi)  # 3 = pembeli, bukan rasa\nif aman and disetujui:\n    render()'],
    en: ['ok = all(n in source_numbers for n in find_numbers(script))\nif ok:\n    render()  # "three flavors" passes', 'ok = check_numbers(script, source)\nhuman_read(script)  # 3 = buyers, not flavors\nif ok and approved:\n    render()'] },
  "EX-12": {
    id: ['angka = cari_angka(rekap)\n# hanya cek "ada di sumber"\nif set(angka) <= angka_sumber:\n    tampilkan(rekap)', 'cocokkan(rekap, pembeli=4, pengunjung=15,\n         botol=6, varian=2)\n# angka dicek bersama bendanya\ntampilkan(rekap)'],
    en: ['numbers = find_numbers(recap)\n# only checks "is it in the source"\nif set(numbers) <= source_numbers:\n    publish(recap)', 'match(recap, buyers=4, visitors=15,\n      bottles=6, flavors=2)\n# each number checked with its noun\npublish(recap)'] }
};

if (typeof module !== "undefined") module.exports = { CASES, KATEGORI, CASES_EN, KATEGORI_EN, KASUS_KODE, TANDA, CUPLIKAN };
