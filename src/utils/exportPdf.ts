import { jsPDF } from 'jspdf';
import autoTable, { CellHookData, UserOptions } from 'jspdf-autotable';
import {
  C2_ITEMS,
  D_KUALITAS_ITEMS,
  E_PENILAIAN_ITEMS,
  P1_PENGAWASAN_ITEMS,
  P2_KETERTIBAN_ITEMS,
  calculateRecap,
  formatIndonesianDate,
  getC1Items,
} from '../data/monevSchema';
import { MonevDocumentData, QuestionItem, ScaleResponse, YesNoResponse } from '../types/monev';

type JsPdfWithAutoTable = jsPDF & {
  lastAutoTable?: {
    finalY: number;
  };
};

const NAVY: [number, number, number] = [27, 73, 115]; // #1B4973
const BLUE_MED: [number, number, number] = [0, 104, 183]; // #0068B7
const LIGHT_BLUE: [number, number, number] = [235, 243, 249]; // #EBF3F9
const ZEBRA_ALT: [number, number, number] = [241, 245, 249]; // #F1F5F9
const IDENTITY_ALT: [number, number, number] = [233, 239, 245]; // #E9EFF5
const TOTAL_BG: [number, number, number] = [198, 217, 236]; // #C6D9EC
const SIGN_HEAD_BG: [number, number, number] = [220, 228, 236]; // #DCE4EC

function parseIntSafe(val: string): number {
  const n = parseInt(val, 10);
  return Number.isNaN(n) ? 0 : n;
}

function formatCount(l: string, p: string): { lVal: string; pVal: string; sumVal: string } {
  const hasL = l.trim() !== '';
  const hasP = p.trim() !== '';
  if (!hasL && !hasP) {
    return { lVal: '', pVal: '', sumVal: '' };
  }
  const sum = parseIntSafe(l) + parseIntSafe(p);
  return {
    lVal: hasL ? l : '0',
    pVal: hasP ? p : '0',
    sumVal: String(sum),
  };
}

function getLastY(doc: JsPdfWithAutoTable, fallback: number): number {
  return doc.lastAutoTable?.finalY ?? fallback;
}

function drawCheckmarkCell(hookData: CellHookData) {
  const raw = hookData.cell.raw;
  if (raw !== '__CHECK_NAVY__' && raw !== '__CHECK_RED__') return;

  const { x, y, width, height } = hookData.cell;
  const cx = x + width / 2;
  const cy = y + height / 2;

  const color: [number, number, number] =
    raw === '__CHECK_RED__' ? [185, 28, 28] : NAVY;

  hookData.doc.setDrawColor(color[0], color[1], color[2]);
  hookData.doc.setLineWidth(0.55);
  hookData.doc.line(cx - 1.6, cy + 0.1, cx - 0.4, cy + 1.3);
  hookData.doc.line(cx - 0.4, cy + 1.3, cx + 1.8, cy - 1.4);
}

function cleanTextForCheck(hookData: CellHookData) {
  if (hookData.cell.raw === '__CHECK_NAVY__' || hookData.cell.raw === '__CHECK_RED__') {
    hookData.cell.text = [''];
  }
}

function runAutoTable(doc: JsPdfWithAutoTable, options: UserOptions): number {
  autoTable(doc, {
    ...options,
    didParseCell: (hookData) => {
      cleanTextForCheck(hookData);
      if (options.didParseCell) options.didParseCell(hookData);
    },
    didDrawCell: (hookData) => {
      drawCheckmarkCell(hookData);
      if (options.didDrawCell) options.didDrawCell(hookData);
    },
  });
  const fallbackY = typeof options.startY === 'number' ? options.startY : 20;
  return getLastY(doc, fallbackY);
}

function drawSectionHeading(doc: jsPDF, text: string, y: number, color: [number, number, number] = NAVY): number {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(color[0], color[1], color[2]);
  doc.text(text, 14, y);
  return y + 2.5;
}

function drawSubHeading(doc: jsPDF, text: string, y: number): number {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(BLUE_MED[0], BLUE_MED[1], BLUE_MED[2]);
  doc.text(text, 14, y);
  return y + 2.5;
}

function buildYesNoTable(
  doc: JsPdfWithAutoTable,
  startY: number,
  items: QuestionItem[],
  responses: Record<number, YesNoResponse>
): number {
  const body = items.map((item) => {
    const res = responses[item.no];
    return [
      String(item.no),
      item.label,
      res?.answer === 'ya' ? '__CHECK_NAVY__' : '',
      res?.answer === 'tidak' ? '__CHECK_RED__' : '',
      res?.catatan || '',
    ];
  });

  return runAutoTable(doc, {
    startY,
    margin: { left: 14, right: 14, top: 20, bottom: 18 },
    head: [['No.', 'Aspek yang Diamati', 'Ya', 'Tidak', 'Catatan']],
    body,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: { top: 2, right: 2.5, bottom: 2, left: 2.5 },
      lineColor: [180, 192, 204],
      lineWidth: 0.2,
      textColor: [15, 23, 42],
      valign: 'middle',
    },
    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
    },
    alternateRowStyles: {
      fillColor: ZEBRA_ALT,
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 'auto', halign: 'left' },
      2: { cellWidth: 13, halign: 'center' },
      3: { cellWidth: 14, halign: 'center' },
      4: { cellWidth: 46, halign: 'left' },
    },
  });
}

function buildScaleTable(
  doc: JsPdfWithAutoTable,
  startY: number,
  items: QuestionItem[],
  responses: Record<number, ScaleResponse>
): number {
  const body = items.map((item) => {
    const res = responses[item.no];
    return [
      String(item.no),
      item.label,
      res?.score === 4 ? '__CHECK_NAVY__' : '',
      res?.score === 3 ? '__CHECK_NAVY__' : '',
      res?.score === 2 ? '__CHECK_NAVY__' : '',
      res?.score === 1 ? '__CHECK_RED__' : '',
      res?.catatan || '',
    ];
  });

  return runAutoTable(doc, {
    startY,
    margin: { left: 14, right: 14, top: 20, bottom: 18 },
    head: [
      [
        'No.',
        'Indikator Penilaian',
        '4\n(Sangat Baik)',
        '3\n(Baik)',
        '2\n(Cukup)',
        '1\n(Kurang)',
        'Catatan',
      ],
    ],
    body,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.3,
      cellPadding: { top: 2, right: 2, bottom: 2, left: 2 },
      lineColor: [180, 192, 204],
      lineWidth: 0.2,
      textColor: [15, 23, 42],
      valign: 'middle',
    },
    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
      fontSize: 7.8,
    },
    alternateRowStyles: {
      fillColor: ZEBRA_ALT,
    },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center' },
      1: { cellWidth: 'auto', halign: 'left' },
      2: { cellWidth: 17, halign: 'center' },
      3: { cellWidth: 13, halign: 'center' },
      4: { cellWidth: 14, halign: 'center' },
      5: { cellWidth: 14, halign: 'center' },
      6: { cellWidth: 38, halign: 'left' },
    },
  });
}

function drawParticipantClassTable(
  doc: JsPdfWithAutoTable,
  startY: number,
  kelas: number,
  reg: { lVal: string; pVal: string; sumVal: string },
  pres: { lVal: string; pVal: string; sumVal: string },
  abs: { lVal: string; pVal: string; sumVal: string }
): number {
  const yLabel = drawSubHeading(doc, `Kelas ${kelas}`, startY);

  return runAutoTable(doc, {
    startY: yLabel,
    margin: { left: 14, right: 14, top: 20, bottom: 18 },
    head: [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'PESERTA', rowSpan: 2, styles: { halign: 'left', valign: 'middle' } },
        { content: 'JUMLAH PESERTA ASESMEN', colSpan: 3, styles: { halign: 'left' } },
      ],
      [
        { content: 'Laki-laki', styles: { halign: 'center', fontStyle: 'normal' } },
        { content: 'Perempuan', styles: { halign: 'center', fontStyle: 'normal' } },
        { content: 'Jumlah', styles: { halign: 'center', fontStyle: 'normal' } },
      ],
    ],
    body: [
      ['1.', 'Terdaftar', reg.lVal, reg.pVal, reg.sumVal],
      ['2.', 'Hadir', pres.lVal, pres.pVal, pres.sumVal],
      ['3.', 'Tidak Hadir', abs.lVal, abs.pVal, abs.sumVal],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: { top: 1.6, right: 2.5, bottom: 1.6, left: 2.5 },
      lineColor: [180, 192, 204],
      lineWidth: 0.2,
      textColor: [15, 23, 42],
    },
    headStyles: {
      fillColor: BLUE_MED,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      1: { cellWidth: 52, halign: 'left' },
      2: { cellWidth: 39, halign: 'center' },
      3: { cellWidth: 39, halign: 'center' },
      4: { cellWidth: 40, halign: 'center', fontStyle: 'bold' },
    },
  });
}

export function downloadMonevPdf(data: MonevDocumentData): {
  fileName: string;
  downloadUrl: string;
} {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  }) as JsPdfWithAutoTable;

  const { identity, peserta, sistemUjian, daftarHadirMeta, daftarHadir } = data;
  const c1Items = getC1Items(identity.semester);
  const recap = calculateRecap(data);
  const formattedMonDate = formatIndonesianDate(identity.tanggalMonitoring);
  const formattedAttDate = formatIndonesianDate(daftarHadirMeta.tanggal);

  // PAGE 1: Banner + Tujuan + A. Identitas + B. Peserta (Kelas 1-3)
  let y = 18;

  // Navy Banner
  doc.setFillColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.rect(14, y, 182, 23, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('INSTRUMEN MONITORING DAN EVALUASI', 105, y + 8, { align: 'center' });
  doc.setFontSize(11);
  doc.text(
    `ASESMEN SUMATIF AKHIR SEMESTER ${identity.semester.toUpperCase()}`,
    105,
    y + 14.2,
    { align: 'center' }
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`TAHUN AJARAN ${identity.tahunAjaran}`, 105, y + 19.6, { align: 'center' });

  y += 27;

  // Tujuan Instrumen box
  doc.setFillColor(LIGHT_BLUE[0], LIGHT_BLUE[1], LIGHT_BLUE[2]);
  doc.setDrawColor(155, 187, 214);
  doc.setLineWidth(0.3);
  doc.rect(14, y, 182, 24, 'FD');

  doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Tujuan Instrumen:', 17, y + 5);

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  const goals = [
    `1. Memantau keterlaksanaan Asesmen Sumatif Akhir Semester ${identity.semester} secara menyeluruh.`,
    '2. Mengevaluasi kesesuaian pelaksanaan asesmen dengan ketentuan yang berlaku.',
    '3. Mengidentifikasi hambatan dan permasalahan dalam pelaksanaan asesmen.',
    '4. Memberikan rekomendasi perbaikan untuk peningkatan kualitas asesmen berikutnya.',
  ];
  goals.forEach((line, idx) => {
    doc.text(line, 18, y + 9.8 + idx * 4.2);
  });

  y += 29;
  doc.setDrawColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.setLineWidth(0.4);
  doc.line(14, y, 196, y);
  y += 5;

  // A. IDENTITAS
  y = drawSectionHeading(doc, 'A. IDENTITAS PELAKSANAAN MONITORING', y);

  y = runAutoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14, top: 20, bottom: 18 },
    body: [
      ['Nama Sekolah', ':', identity.namaSekolah],
      ['NPSN', ':', identity.npsn],
      ['Alamat Sekolah', ':', identity.alamatSekolah],
      ['Nama Kepala Sekolah', ':', identity.namaKepalaSekolah],
      ['Nama Pengawas / Monitor', ':', identity.namaPengawas],
      ['Tanggal Monitoring', ':', formattedMonDate],
      ['Waktu Monitoring', ':', identity.waktuMonitoring],
      ['Jenjang / Kelas', ':', identity.jenjangKelas],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: { top: 1.6, right: 2.5, bottom: 1.6, left: 2.5 },
      lineColor: [180, 192, 204],
      lineWidth: 0.2,
      textColor: [15, 23, 42],
    },
    alternateRowStyles: {
      fillColor: IDENTITY_ALT,
    },
    columnStyles: {
      0: { cellWidth: 52, fontStyle: 'bold' },
      1: { cellWidth: 6, halign: 'center' },
      2: { cellWidth: 'auto' },
    },
  });

  y += 6;
  y = drawSectionHeading(doc, 'B. PESERTA ASESMEN', y, BLUE_MED);

  for (const cls of peserta.slice(0, 3)) {
    const reg = formatCount(cls.terdaftarL, cls.terdaftarP);
    const pres = formatCount(cls.hadirL, cls.hadirP);
    const abs = formatCount(cls.tidakHadirL, cls.tidakHadirP);
    y = drawParticipantClassTable(doc, y + 1, cls.kelas, reg, pres, abs) + 3.5;
  }

  // PAGE 2: Peserta Kelas 4-6 + Sistem Ujian + C.1 Administrasi
  doc.addPage();
  y = 20;

  for (const cls of peserta.slice(3, 6)) {
    const reg = formatCount(cls.terdaftarL, cls.terdaftarP);
    const pres = formatCount(cls.hadirL, cls.hadirP);
    const abs = formatCount(cls.tidakHadirL, cls.tidakHadirP);
    y = drawParticipantClassTable(doc, y, cls.kelas, reg, pres, abs) + 3.5;
  }

  y += 2;
  y = runAutoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14, top: 20, bottom: 18 },
    head: [['No', 'SISTEM UJIAN YANG DIGUNAKAN SEKOLAH', 'Checklist']],
    body: [
      [
        '1',
        'Berbasis Computer Based Test (CBT) / e-Ujian',
        sistemUjian === 'cbt' ? '__CHECK_NAVY__' : '',
      ],
      [
        '2',
        'Berbasis Kertas (Hard copy)',
        sistemUjian === 'kertas' ? '__CHECK_NAVY__' : '',
      ],
      [
        '3',
        'Blended (Menggunakan keduanya)',
        sistemUjian === 'blended' ? '__CHECK_NAVY__' : '',
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: { top: 2, right: 2.5, bottom: 2, left: 2.5 },
      lineColor: [180, 192, 204],
      lineWidth: 0.2,
      textColor: [15, 23, 42],
    },
    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      1: { cellWidth: 'auto', halign: 'left' },
      2: { cellWidth: 36, halign: 'center' },
    },
  });

  y += 7;
  y = drawSectionHeading(doc, 'C. KOMPONEN PERSIAPAN PELAKSANAAN ASESMEN', y);
  y = drawSubHeading(doc, 'C.1 Administrasi dan Kelengkapan Dokumen', y + 1.5);
  y = buildYesNoTable(doc, y, c1Items, data.c1Administrasi);

  // PAGE 3: C.2 Kesiapan Teknis + C.3 Pengawasan
  doc.addPage();
  y = 20;

  y = drawSubHeading(doc, 'C.2 Kesiapan Teknis', y);
  y = buildYesNoTable(doc, y, C2_ITEMS, data.c2KesiapanTeknis);

  y += 6;
  doc.setDrawColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.setLineWidth(0.4);
  doc.line(14, y, 196, y);
  y += 5;

  y = drawSectionHeading(doc, 'C (LANJUTAN). KOMPONEN PELAKSANAAN ASESMEN', y);
  y = drawSubHeading(doc, 'C.3 Pengawasan di Ruang Asesmen', y + 1.5);
  y = buildYesNoTable(doc, y, P1_PENGAWASAN_ITEMS, data.p1Pengawasan);

  // PAGE 4: C.4 Ketertiban + D. Kualitas Soal
  doc.addPage();
  y = 20;

  y = drawSubHeading(doc, 'C.4 Ketertiban dan Keamanan Pelaksanaan', y);
  y = buildYesNoTable(doc, y, P2_KETERTIBAN_ITEMS, data.p2Ketertiban);

  y += 6;
  doc.setDrawColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.setLineWidth(0.4);
  doc.line(14, y, 196, y);
  y += 5;

  y = drawSectionHeading(doc, 'D. EVALUASI KUALITAS SOAL DAN INSTRUMEN ASESMEN', y);
  y = buildScaleTable(doc, y, D_KUALITAS_ITEMS, data.dKualitasSoal);

  // PAGE 5: E. Penilaian + F. Daftar Hadir
  doc.addPage();
  y = 20;

  y = drawSectionHeading(doc, 'E. PENILAIAN DAN PENGOLAHAN HASIL ASESMEN', y);
  y = buildScaleTable(doc, y, E_PENILAIAN_ITEMS, data.ePenilaian);

  y += 6;
  doc.setDrawColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.setLineWidth(0.4);
  doc.line(14, y, 196, y);
  y += 5;

  y = drawSectionHeading(doc, 'F. DAFTAR HADIR PESERTA ASESMEN', y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(15, 23, 42);
  const metaLine = `Mata Pelajaran: ${daftarHadirMeta.mataPelajaran || '________________'}    Kelas: ${daftarHadirMeta.kelas || '______'}    Ruang No.: ${daftarHadirMeta.ruangNo || '______'}    Tanggal: ${formattedAttDate || '____________'}`;
  doc.text(metaLine, 14, y + 2);
  y += 5.5;

  const attBody = daftarHadir.map((row, idx) => [
    String(idx + 1),
    row.namaSiswa,
    row.kelas,
    row.status === 'hadir' ? '__CHECK_NAVY__' : '',
    row.status === 'tidak_hadir' ? '__CHECK_RED__' : '',
    row.keterangan,
    row.paraf,
  ]);

  y = runAutoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14, top: 20, bottom: 18 },
    head: [['No.', 'Nama Siswa', 'Kelas', 'Hadir', 'Tidak Hadir', 'Keterangan', 'Tanda Tangan']],
    body: attBody,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.3,
      cellPadding: { top: 2, right: 2, bottom: 2, left: 2 },
      lineColor: [180, 192, 204],
      lineWidth: 0.2,
      textColor: [15, 23, 42],
      valign: 'middle',
    },
    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
    },
    alternateRowStyles: {
      fillColor: ZEBRA_ALT,
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 'auto', halign: 'left' },
      2: { cellWidth: 14, halign: 'center' },
      3: { cellWidth: 14, halign: 'center' },
      4: { cellWidth: 20, halign: 'center' },
      5: { cellWidth: 38, halign: 'left' },
      6: { cellWidth: 26, halign: 'center' },
    },
  });

  const totalHadirSiswa = daftarHadir.filter((r) => r.status === 'hadir').length;
  const totalTerdaftarDaftarHadir = daftarHadir.filter((r) => r.namaSiswa.trim() !== '').length;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.text(
    `Total Hadir: ${totalTerdaftarDaftarHadir > 0 ? totalHadirSiswa : '_____'} / ${totalTerdaftarDaftarHadir > 0 ? totalTerdaftarDaftarHadir : '_____'} siswa`,
    196,
    y + 5.5,
    { align: 'right' }
  );

  // PAGE 6: G. Rekapitulasi + H. Temuan & Rekomendasi + I. Pengesahan
  doc.addPage();
  y = 20;

  y = drawSectionHeading(doc, 'G. REKAPITULASI HASIL MONITORING', y);

  const recapBody = [
    ...recap.rows.map((row) => [
      String(row.no),
      row.type === 'scale' && row.diisi > 0
        ? `${row.komponen} (Skor ${row.totalSkor}/${row.maxSkor})`
        : row.komponen,
      String(row.jumlahItem),
      row.diisi > 0 ? String(row.ya) : '',
      row.diisi > 0 ? String(row.tidak) : '',
      row.persentase !== null ? `${Math.round(row.persentase)}%` : '',
      row.persentase !== null ? row.keterangan : '',
    ]),
    [
      '',
      'TOTAL',
      String(recap.totalItem),
      recap.totalDiisi > 0 ? String(recap.totalYa) : '',
      recap.totalDiisi > 0 ? String(recap.totalTidak) : '',
      recap.overallPersentase !== null ? `${Math.round(recap.overallPersentase)}%` : '',
      recap.overallPersentase !== null ? recap.overallKeterangan : '',
    ],
  ];

  y = runAutoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14, top: 20, bottom: 18 },
    head: [
      ['No.', 'Komponen', 'Jumlah Item', 'Ya / Baik', 'Tidak / Kurang', 'Persentase', 'Keterangan'],
    ],
    body: recapBody,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.3,
      cellPadding: { top: 2, right: 2, bottom: 2, left: 2 },
      lineColor: [180, 192, 204],
      lineWidth: 0.2,
      textColor: [15, 23, 42],
      valign: 'middle',
    },
    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 'auto', halign: 'left' },
      2: { cellWidth: 20, halign: 'center' },
      3: { cellWidth: 18, halign: 'center' },
      4: { cellWidth: 22, halign: 'center' },
      5: { cellWidth: 20, halign: 'center', fontStyle: 'bold' },
      6: { cellWidth: 32, halign: 'center' },
    },
    didParseCell: (hookData) => {
      if (hookData.section === 'body') {
        if (hookData.row.index === recapBody.length - 1) {
          hookData.cell.styles.fillColor = TOTAL_BG;
          hookData.cell.styles.fontStyle = 'bold';
        } else if (hookData.row.index % 2 === 1) {
          hookData.cell.styles.fillColor = ZEBRA_ALT;
        }
      }
    },
  });

  y += 3;
  doc.setFillColor(LIGHT_BLUE[0], LIGHT_BLUE[1], LIGHT_BLUE[2]);
  doc.setDrawColor(155, 187, 214);
  doc.rect(14, y, 182, 8.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.text('Keterangan Kategori Penilaian:', 17, y + 5.2);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);
  doc.text(
    '85% - 100% : Sangat Baik (A)  |  70% - 84% : Baik (B)  |  55% - 69% : Cukup (C)  |  < 55% : Kurang (D)',
    63,
    y + 5.2
  );

  y += 13;
  doc.setDrawColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.setLineWidth(0.4);
  doc.line(14, y, 196, y);
  y += 5;

  // H. TEMUAN DAN REKOMENDASI
  y = drawSectionHeading(doc, 'H. TEMUAN DAN REKOMENDASI', y);

  y = drawSubHeading(doc, 'H.1 Temuan / Permasalahan', y + 1);
  y = runAutoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14, top: 20, bottom: 18 },
    body: [
      [
        data.temuan
          ? data.temuan
          : 'Tuliskan temuan/permasalahan yang ditemukan selama monitoring:',
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      minCellHeight: 18,
      cellPadding: 3,
      lineColor: [180, 192, 204],
      lineWidth: 0.2,
      textColor: data.temuan ? [15, 23, 42] : [148, 163, 184],
      fontStyle: data.temuan ? 'normal' : 'italic',
    },
  });

  y += 4;
  y = drawSubHeading(doc, 'H.2 Rekomendasi / Tindak Lanjut', y);
  y = runAutoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14, top: 20, bottom: 18 },
    body: [
      [
        data.rekomendasi
          ? data.rekomendasi
          : 'Tuliskan rekomendasi dan rencana tindak lanjut:',
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      minCellHeight: 18,
      cellPadding: 3,
      lineColor: [180, 192, 204],
      lineWidth: 0.2,
      textColor: data.rekomendasi ? [15, 23, 42] : [148, 163, 184],
      fontStyle: data.rekomendasi ? 'normal' : 'italic',
    },
  });

  // Ensure space for I. Pengesahan (~62mm)
  if (y + 64 > 278) {
    doc.addPage();
    y = 20;
  } else {
    y += 7;
  }

  // I. PENGESAHAN
  y = drawSectionHeading(doc, 'I. PENGESAHAN', y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(15, 23, 42);
  const lokasi = identity.lokasiPengesahan || '_________________________';
  const tgl = identity.tanggalPengesahan || formattedMonDate || '_________________________';
  doc.text(`Monitoring dilaksanakan di: ${lokasi}, pada tanggal ${tgl}`, 14, y + 2);
  y += 5;

  y = runAutoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14, top: 20, bottom: 18 },
    head: [['Mengetahui,', 'Diperiksa oleh,', 'Pelaksana Monitoring,']],
    body: [
      ['Kepala Sekolah\n\n\n\n', 'Pengawas Sekolah\n\n\n\n', 'Panitia / Guru\n\n\n\n'],
      [
        `${identity.namaKepalaSekolah || '______________________'}\nNIP: ${identity.nipKepalaSekolah || '______________________'}`,
        `${identity.namaPengawas || '______________________'}\nNIP: ${identity.nipPengawas || '______________________'}`,
        `${identity.namaPelaksana || '______________________'}\nNIP: ${identity.nipPelaksana || '______________________'}`,
      ],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      halign: 'center',
      valign: 'middle',
      lineColor: [150, 162, 175],
      lineWidth: 0.25,
      textColor: [15, 23, 42],
      cellPadding: 2.5,
    },
    headStyles: {
      fillColor: SIGN_HEAD_BG,
      textColor: [15, 23, 42],
      fontStyle: 'bold',
    },
    didParseCell: (hookData) => {
      if (hookData.section === 'body' && hookData.row.index === 1) {
        hookData.cell.styles.fillColor = [248, 250, 252];
        hookData.cell.styles.fontStyle = 'bold';
      }
    },
  });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Dokumen ini merupakan instrumen resmi pelaksanaan monitoring dan evaluasi asesmen.',
    105,
    y + 6,
    { align: 'center' }
  );
  doc.text('Harap diisi dengan lengkap, jujur, dan bertanggung jawab.', 105, y + 10, {
    align: 'center',
  });

  // Add consistent running header & footer to ALL pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.text(
      `INSTRUMEN MONEV ASESMEN SUMATIF AKHIR SEMESTER ${identity.semester.toUpperCase()} | TAHUN AJARAN ${identity.tahunAjaran}`,
      14,
      11
    );
    doc.setDrawColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.setLineWidth(0.35);
    doc.line(14, 13.2, 196, 13.2);

    // Footer
    doc.setDrawColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.setLineWidth(0.3);
    doc.line(14, 284, 196, 284);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(100, 116, 139);
    doc.text(`Halaman ${p} dari ${totalPages} | Instrumen Monev ASAS`, 105, 288.5, {
      align: 'center',
    });
  }

  const safeSchool = (identity.namaSekolah || 'sekolah')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  const fileName = `Instrumen_Monev_ASAS_${identity.semester}_${safeSchool}.pdf`;

  const pdfBlob = doc.output('blob');
  const downloadUrl = URL.createObjectURL(pdfBlob);

  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = fileName;
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return { fileName, downloadUrl };
}
