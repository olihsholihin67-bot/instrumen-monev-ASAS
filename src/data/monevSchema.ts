import {
  AttendanceRow,
  ClassCountEntry,
  MonevDocumentData,
  QuestionItem,
  RecapRow,
  RecapSummary,
  ScaleResponse,
  SemesterType,
  YesNoResponse,
} from '../types/monev';

export function getC1Items(semester: SemesterType): QuestionItem[] {
  return [
    { no: 1, label: `SK Panitia Asesmen Sumatif Akhir Semester ${semester} telah diterbitkan` },
    { no: 2, label: 'Jadwal pelaksanaan asesmen telah disusun dan disosialisasikan' },
    { no: 3, label: 'Kisi-kisi soal telah disiapkan oleh guru kelas/mata pelajaran' },
    { no: 4, label: 'Naskah soal telah dicetak/input e-Ujian sesuai jumlah peserta' },
    { no: 5, label: 'Lembar jawaban siswa tersedia dalam jumlah cukup' },
    { no: 6, label: 'Daftar hadir peserta asesmen telah disiapkan' },
    { no: 7, label: 'Denah tempat duduk peserta telah disusun' },
    { no: 8, label: 'Ruang asesmen telah ditata sesuai ketentuan' },
    { no: 9, label: 'Pengawas ruang telah ditentukan dan mendapat pengarahan' },
    { no: 10, label: 'Amplop/sampul naskah soal / Laptop/Chromebook/Android telah tersedia' },
  ];
}

export const C2_ITEMS: QuestionItem[] = [
  { no: 1, label: 'Ruang ujian dalam kondisi layak dan memadai' },
  { no: 2, label: 'Penerangan ruang cukup dan tidak mengganggu pelaksanaan' },
  { no: 3, label: 'Ventilasi udara ruangan memadai' },
  { no: 4, label: 'Jarak antar meja peserta sesuai ketentuan (minimal 1 meter)' },
  { no: 5, label: 'Sarana prasarana pendukung tersedia (jam dinding, papan pengumuman, dll.)' },
  { no: 6, label: 'Petugas keamanan/satpam bertugas selama pelaksanaan asesmen' },
];

export const P1_PENGAWASAN_ITEMS: QuestionItem[] = [
  { no: 1, label: 'Pengawas hadir tepat waktu sebelum asesmen dimulai' },
  { no: 2, label: 'Pengawas memeriksa identitas peserta sebelum memasuki ruangan' },
  { no: 3, label: 'Peserta menempatkan tas di depan kelas / tempat yang ditentukan' },
  { no: 4, label: 'Pengawas membacakan tata tertib asesmen kepada peserta' },
  { no: 5, label: 'Naskah soal dibagikan sesuai prosedur (atas perintah panitia)' },
  { no: 6, label: 'Peserta mengerjakan soal dengan tertib dan tenang' },
  { no: 7, label: 'Pengawas mengisi berita acara pelaksanaan asesmen' },
  { no: 8, label: 'Pengawas memastikan tidak terjadi kecurangan selama pelaksanaan' },
  { no: 9, label: 'Lembar jawaban dikumpulkan sesuai prosedur pada akhir waktu' },
  { no: 10, label: 'Jumlah lembar jawaban sesuai dengan jumlah peserta yang hadir' },
];

export const P2_KETERTIBAN_ITEMS: QuestionItem[] = [
  { no: 1, label: 'Tidak ditemukan kasus kecurangan selama asesmen berlangsung' },
  { no: 2, label: 'Peserta tidak menggunakan alat komunikasi yang dilarang' },
  { no: 3, label: 'Tidak ada siswa yang keluar-masuk ruang tanpa izin pengawas' },
  { no: 4, label: 'Ketenangan lingkungan sekitar sekolah terjaga' },
  { no: 5, label: 'Penanganan peserta terlambat dilakukan sesuai prosedur' },
  { no: 6, label: 'Penanganan siswa yang tidak hadir dicatat dan dilaporkan' },
];

export const D_KUALITAS_ITEMS: QuestionItem[] = [
  { no: 1, label: 'Soal sesuai dengan kisi-kisi yang telah ditetapkan' },
  { no: 2, label: 'Soal mengukur Capaian Pembelajaran (CP) secara tepat' },
  { no: 3, label: 'Tingkat kesulitan soal bervariasi (mudah, sedang, sulit)' },
  { no: 4, label: 'Bahasa soal komunikatif dan mudah dipahami siswa' },
  { no: 5, label: 'Soal bebas dari kesalahan pengetikan dan tata bahasa' },
  { no: 6, label: 'Gambar/ilustrasi dalam soal jelas dan tidak bias' },
  { no: 7, label: 'Pilihan jawaban (untuk PG) homogen dan logis' },
  { no: 8, label: 'Kunci jawaban tersedia dan sudah diverifikasi' },
  { no: 9, label: 'Pedoman penilaian/rubrik telah disusun dengan jelas' },
  { no: 10, label: 'Proporsi bentuk soal sesuai ketentuan (PG, Isian, Uraian)' },
];

export const E_PENILAIAN_ITEMS: QuestionItem[] = [
  { no: 1, label: 'Koreksi lembar jawaban dilakukan secara objektif' },
  { no: 2, label: 'Penskoran dilakukan sesuai pedoman yang telah ditetapkan' },
  { no: 3, label: 'Nilai hasil asesmen diolah dan direkap dengan benar' },
  { no: 4, label: 'Nilai diinput ke dalam sistem administrasi sekolah tepat waktu' },
  { no: 5, label: 'Analisis butir soal dilakukan untuk keperluan perbaikan' },
  { no: 6, label: 'Hasil asesmen disampaikan kepada siswa dalam waktu yang wajar' },
  { no: 7, label: 'Remedial/pengayaan direncanakan berdasarkan hasil asesmen' },
];

function buildEmptyYesNo(count: number): Record<number, YesNoResponse> {
  const obj: Record<number, YesNoResponse> = {};
  for (let i = 1; i <= count; i++) {
    obj[i] = { answer: null, catatan: '' };
  }
  return obj;
}

function buildEmptyScale(count: number): Record<number, ScaleResponse> {
  const obj: Record<number, ScaleResponse> = {};
  for (let i = 1; i <= count; i++) {
    obj[i] = { score: null, catatan: '' };
  }
  return obj;
}

function buildEmptyPeserta(): ClassCountEntry[] {
  return [1, 2, 3, 4, 5, 6].map((kelas) => ({
    kelas,
    terdaftarL: '',
    terdaftarP: '',
    hadirL: '',
    hadirP: '',
    tidakHadirL: '',
    tidakHadirP: '',
  }));
}

function buildEmptyAttendance(rows = 7): AttendanceRow[] {
  return Array.from({ length: rows }, (_, idx) => ({
    id: `row-${idx + 1}`,
    namaSiswa: '',
    kelas: '',
    status: null,
    keterangan: '',
    paraf: '',
  }));
}

export function createInitialMonevData(): MonevDocumentData {
  return {
    identity: {
      semester: 'Ganjil',
      tahunAjaran: '2026/2027',
      namaSekolah: 'SDN 1 SUKAJAYA',
      npsn: '20602015',
      alamatSekolah: 'Kp. Cilebang Ds. Sukajaya Kec. Sobang Kab. Lebak',
      namaKepalaSekolah: 'Sholihin, S.Pd., M.Pd',
      nipKepalaSekolah: '197505122008011010',
      namaPengawas: 'Haeriyah, S.Pd',
      nipPengawas: '197404202008012003',
      namaPelaksana: '',
      nipPelaksana: '',
      tanggalMonitoring: '',
      waktuMonitoring: '',
      jenjangKelas: 'SD / Kelas 1 - 6',
      lokasiPengesahan: 'Sukajaya',
      tanggalPengesahan: '',
    },
    peserta: buildEmptyPeserta(),
    sistemUjian: null,
    c1Administrasi: buildEmptyYesNo(10),
    c2KesiapanTeknis: buildEmptyYesNo(6),
    p1Pengawasan: buildEmptyYesNo(10),
    p2Ketertiban: buildEmptyYesNo(6),
    dKualitasSoal: buildEmptyScale(10),
    ePenilaian: buildEmptyScale(7),
    daftarHadirMeta: {
      mataPelajaran: '',
      kelas: '',
      ruangNo: '',
      tanggal: '',
    },
    daftarHadir: buildEmptyAttendance(7),
    temuan: '',
    rekomendasi: '',
    updatedAt: new Date().toISOString(),
  };
}

export function createSampleMonevData(): MonevDocumentData {
  const base = createInitialMonevData();
  base.identity = {
    ...base.identity,
    tanggalMonitoring: '2026-12-07',
    waktuMonitoring: '07:30 - 10:30 WIB',
    jenjangKelas: 'SD / Kelas 1 - 6',
    namaPelaksana: 'Ahmad Fauzi, S.Pd',
    nipPelaksana: '198804152019031004',
    lokasiPengesahan: 'Sukajaya',
    tanggalPengesahan: '7 Desember 2026',
  };

  base.peserta = [
    { kelas: 1, terdaftarL: '14', terdaftarP: '13', hadirL: '14', hadirP: '13', tidakHadirL: '0', tidakHadirP: '0' },
    { kelas: 2, terdaftarL: '12', terdaftarP: '15', hadirL: '12', hadirP: '14', tidakHadirL: '0', tidakHadirP: '1' },
    { kelas: 3, terdaftarL: '16', terdaftarP: '12', hadirL: '16', hadirP: '12', tidakHadirL: '0', tidakHadirP: '0' },
    { kelas: 4, terdaftarL: '13', terdaftarP: '14', hadirL: '12', hadirP: '14', tidakHadirL: '1', tidakHadirP: '0' },
    { kelas: 5, terdaftarL: '15', terdaftarP: '15', hadirL: '15', hadirP: '15', tidakHadirL: '0', tidakHadirP: '0' },
    { kelas: 6, terdaftarL: '14', terdaftarP: '16', hadirL: '14', hadirP: '16', tidakHadirL: '0', tidakHadirP: '0' },
  ];

  base.sistemUjian = 'kertas';

  for (let i = 1; i <= 10; i++) {
    base.c1Administrasi[i] = {
      answer: 'ya',
      catatan: i === 1 ? 'SK Nomor 421.2/018/SDN1/2026' : '',
    };
  }

  for (let i = 1; i <= 6; i++) {
    base.c2KesiapanTeknis[i] = {
      answer: i === 6 ? 'tidak' : 'ya',
      catatan: i === 6 ? 'Penjagaan dibantu guru piket bergantian' : '',
    };
  }

  for (let i = 1; i <= 10; i++) {
    base.p1Pengawasan[i] = {
      answer: 'ya',
      catatan: '',
    };
  }

  for (let i = 1; i <= 6; i++) {
    base.p2Ketertiban[i] = {
      answer: 'ya',
      catatan: i === 6 ? '2 siswa izin sakit dicatat di berita acara' : '',
    };
  }

  const dScores: Array<1 | 2 | 3 | 4> = [4, 4, 3, 4, 3, 4, 3, 4, 4, 3];
  dScores.forEach((s, idx) => {
    base.dKualitasSoal[idx + 1] = {
      score: s,
      catatan: s === 3 ? 'Sudah baik, perlu variasi HOTS ditingkatkan' : '',
    };
  });

  const eScores: Array<1 | 2 | 3 | 4> = [4, 4, 4, 3, 2, 3, 4];
  eScores.forEach((s, idx) => {
    base.ePenilaian[idx + 1] = {
      score: s,
      catatan: idx + 1 === 5 ? 'Analisis butir soal masih dilakukan manual sebagian kelas' : '',
    };
  });

  base.daftarHadirMeta = {
    mataPelajaran: 'Bahasa Indonesia',
    kelas: '6',
    ruangNo: '01',
    tanggal: '2026-12-07',
  };

  const sampleNames = [
    'Aditya Pratama',
    'Aisyah Nurul Hidayah',
    'Bagas Saputra',
    'Citra Lestari',
    'Dimas Maulana',
    'Fitri Rahmawati',
    'Galih Ramadhan',
  ];

  base.daftarHadir = sampleNames.map((nama, idx) => ({
    id: `sample-${idx + 1}`,
    namaSiswa: nama,
    kelas: '6',
    status: idx === 4 ? 'tidak_hadir' : 'hadir',
    keterangan: idx === 4 ? 'Sakit (surat keterangan orang tua)' : 'Hadir tepat waktu',
    paraf: idx === 4 ? '-' : `${nama.split(' ')[0]}`,
  }));

  base.temuan =
    '1. Pelaksanaan ASAS secara umum berjalan tertib, lancar, dan sesuai jadwal.\n' +
    '2. Sekolah belum memiliki petugas keamanan/satpam khusus; pengamanan lingkungan dibantu oleh guru piket.\n' +
    '3. Analisis butir soal pada sebagian kelas masih disusun secara bertahap setelah rekap nilai selesai.';

  base.rekomendasi =
    '1. Menjadwalkan petugas piket harian secara tertulis selama pelaksanaan ASAS untuk menggantikan fungsi penjagaan gerbang.\n' +
    '2. Menyelenggarakan pendampingan singkat pemanfaatan format analisis butir soal otomatis bagi guru kelas agar tindak lanjut remedial/pengayaan lebih cepat.';

  base.updatedAt = new Date().toISOString();
  return base;
}

export function getPredicate(persentase: number | null): {
  label: string;
  kode: 'A' | 'B' | 'C' | 'D' | '-';
} {
  if (persentase === null || Number.isNaN(persentase)) {
    return { label: '-', kode: '-' };
  }
  const rounded = Math.round(persentase);
  if (rounded >= 85) return { label: 'Sangat Baik (A)', kode: 'A' };
  if (rounded >= 70) return { label: 'Baik (B)', kode: 'B' };
  if (rounded >= 55) return { label: 'Cukup (C)', kode: 'C' };
  return { label: 'Kurang (D)', kode: 'D' };
}

function calcBinaryRow(
  no: number,
  komponen: string,
  items: QuestionItem[],
  responses: Record<number, YesNoResponse>
): RecapRow {
  const jumlahItem = items.length;
  let diisi = 0;
  let ya = 0;
  let tidak = 0;

  for (const item of items) {
    const ans = responses[item.no]?.answer ?? null;
    if (ans === 'ya') {
      diisi++;
      ya++;
    } else if (ans === 'tidak') {
      diisi++;
      tidak++;
    }
  }

  const persentase = diisi > 0 ? (ya / jumlahItem) * 100 : null;
  const pred = getPredicate(persentase);

  return {
    no,
    komponen,
    jumlahItem,
    diisi,
    ya,
    tidak,
    persentase,
    keterangan: pred.label,
    predikatKode: pred.kode,
    type: 'binary',
  };
}

function calcScaleRow(
  no: number,
  komponen: string,
  items: QuestionItem[],
  responses: Record<number, ScaleResponse>
): RecapRow {
  const jumlahItem = items.length;
  let diisi = 0;
  let ya = 0; // Score >= 3 (Baik / Sangat Baik)
  let tidak = 0; // Score <= 2 (Cukup / Kurang)
  let totalSkor = 0;
  const maxSkor = jumlahItem * 4;

  for (const item of items) {
    const score = responses[item.no]?.score ?? null;
    if (score !== null) {
      diisi++;
      totalSkor += score;
      if (score >= 3) {
        ya++;
      } else {
        tidak++;
      }
    }
  }

  const persentase = diisi > 0 ? (totalSkor / maxSkor) * 100 : null;
  const pred = getPredicate(persentase);

  return {
    no,
    komponen,
    jumlahItem,
    diisi,
    ya,
    tidak,
    persentase,
    keterangan: pred.label,
    predikatKode: pred.kode,
    type: 'scale',
    totalSkor,
    maxSkor,
  };
}

export function calculateRecap(data: MonevDocumentData): RecapSummary {
  const c1Items = getC1Items(data.identity.semester);

  const rows: RecapRow[] = [
    calcBinaryRow(1, 'Persiapan Pelaksanaan Asesmen', C2_ITEMS, data.c2KesiapanTeknis),
    calcBinaryRow(2, 'Administrasi dan Kelengkapan Dokumen', c1Items, data.c1Administrasi),
    calcBinaryRow(3, 'Pengawasan Pelaksanaan Asesmen', P1_PENGAWASAN_ITEMS, data.p1Pengawasan),
    calcBinaryRow(4, 'Keamanan dan Ketertiban', P2_KETERTIBAN_ITEMS, data.p2Ketertiban),
    calcScaleRow(5, 'Kualitas Soal dan Instrumen', D_KUALITAS_ITEMS, data.dKualitasSoal),
    calcScaleRow(6, 'Penilaian dan Pengolahan Hasil', E_PENILAIAN_ITEMS, data.ePenilaian),
  ];

  const totalItem = rows.reduce((acc, r) => acc + r.jumlahItem, 0);
  const totalDiisi = rows.reduce((acc, r) => acc + r.diisi, 0);
  const totalYa = rows.reduce((acc, r) => acc + r.ya, 0);
  const totalTidak = rows.reduce((acc, r) => acc + r.tidak, 0);

  const filledRows = rows.filter((r) => r.persentase !== null);
  const overallPersentase =
    filledRows.length > 0
      ? filledRows.reduce((acc, r) => acc + (r.persentase ?? 0), 0) / filledRows.length
      : null;

  const overallPred = getPredicate(overallPersentase);

  return {
    rows,
    totalItem,
    totalDiisi,
    totalYa,
    totalTidak,
    overallPersentase,
    overallKeterangan: overallPred.label,
    overallKode: overallPred.kode,
  };
}

export function generateDraftFindingsAndRecommendations(data: MonevDocumentData): {
  temuan: string;
  rekomendasi: string;
} {
  const findings: string[] = [];
  const recs: string[] = [];

  const c1 = getC1Items(data.identity.semester);
  c1.forEach((item) => {
    const r = data.c1Administrasi[item.no];
    if (r?.answer === 'tidak') {
      findings.push(`Administrasi No. ${item.no}: ${item.label} belum terpenuhi.${r.catatan ? ` (${r.catatan})` : ''}`);
      recs.push(`Segera melengkapi dokumen/persiapan terkait: ${item.label.toLowerCase()}.`);
    }
  });

  C2_ITEMS.forEach((item) => {
    const r = data.c2KesiapanTeknis[item.no];
    if (r?.answer === 'tidak') {
      findings.push(`Kesiapan Teknis No. ${item.no}: ${item.label} belum optimal.${r.catatan ? ` (${r.catatan})` : ''}`);
      recs.push(`Melakukan penyesuaian teknis ruang/petugas terkait: ${item.label.toLowerCase()}.`);
    }
  });

  P1_PENGAWASAN_ITEMS.forEach((item) => {
    const r = data.p1Pengawasan[item.no];
    if (r?.answer === 'tidak') {
      findings.push(`Pengawasan Ruang No. ${item.no}: ${item.label} belum terlaksana.${r.catatan ? ` (${r.catatan})` : ''}`);
      recs.push(`Memberikan pengarahan ulang kepada pengawas ruang agar memastikan: ${item.label.toLowerCase()}.`);
    }
  });

  P2_KETERTIBAN_ITEMS.forEach((item) => {
    const r = data.p2Ketertiban[item.no];
    if (r?.answer === 'tidak') {
      findings.push(`Ketertiban & Keamanan No. ${item.no}: ${item.label} masih perlu perhatian.${r.catatan ? ` (${r.catatan})` : ''}`);
      recs.push(`Meningkatkan pengawasan ketertiban terkait: ${item.label.toLowerCase()}.`);
    }
  });

  D_KUALITAS_ITEMS.forEach((item) => {
    const r = data.dKualitasSoal[item.no];
    if (r?.score !== null && r?.score <= 2) {
      findings.push(`Kualitas Soal No. ${item.no} (Skor ${r.score}): ${item.label} masih kurang memadai.${r.catatan ? ` (${r.catatan})` : ''}`);
      recs.push(`Mereviu kembali butir soal bersama KKG/guru mapel terkait: ${item.label.toLowerCase()}.`);
    }
  });

  E_PENILAIAN_ITEMS.forEach((item) => {
    const r = data.ePenilaian[item.no];
    if (r?.score !== null && r?.score <= 2) {
      findings.push(`Penilaian & Pengolahan No. ${item.no} (Skor ${r.score}): ${item.label} perlu ditingkatkan.${r.catatan ? ` (${r.catatan})` : ''}`);
      recs.push(`Menindaklanjuti proses pengolahan hasil asesmen terkait: ${item.label.toLowerCase()}.`);
    }
  });

  if (findings.length === 0) {
    const recap = calculateRecap(data);
    if (recap.totalDiisi === 0) {
      return {
        temuan: 'Belum ada indikator yang diisi untuk dirangkum.',
        rekomendasi: 'Silakan isi instrumen monitoring terlebih dahulu untuk membuat draf rekomendasi.',
      };
    }
    return {
      temuan:
        '1. Seluruh aspek persiapan, pelaksanaan, kualitas instrumen, dan pengolahan hasil asesmen telah terlaksana dengan baik dan sesuai ketentuan.\n' +
        '2. Tidak ditemukan kendala berarti selama pelaksanaan monitoring berlangsung.',
      rekomendasi:
        '1. Pertahankan standar pelaksanaan dan tertib administrasi asesmen pada semester berikutnya.\n' +
        '2. Lanjutkan program tindak lanjut hasil asesmen (remedial dan pengayaan) secara terstruktur.',
    };
  }

  return {
    temuan: findings.map((f, i) => `${i + 1}. ${f}`).join('\n'),
    rekomendasi: recs.map((r, i) => `${i + 1}. ${r}`).join('\n'),
  };
}

export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return '';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}
