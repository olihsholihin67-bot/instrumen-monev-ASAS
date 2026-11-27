import React from 'react';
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

interface OfficialPrintViewProps {
  data: MonevDocumentData;
}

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

const PageRunningHeader: React.FC<{ semester: string; tahunAjaran: string }> = ({
  semester,
  tahunAjaran,
}) => (
  <div className="border-b border-[#1B4973] pb-1.5 mb-3 flex items-center justify-between text-[10px] font-semibold tracking-wide text-[#1B4973] uppercase">
    <span>
      INSTRUMEN MONEV ASESMEN SUMATIF AKHIR SEMESTER {semester.toUpperCase()} | TAHUN AJARAN{' '}
      {tahunAjaran}
    </span>
  </div>
);

const PageRunningFooter: React.FC<{ page: number; total: number }> = ({ page, total }) => (
  <div className="border-t border-[#1B4973] pt-1.5 mt-4 text-center text-[10px] text-slate-600">
    Halaman {page} dari {total} | Instrumen Monev ASAS
  </div>
);

const YesNoPrintTable: React.FC<{
  items: QuestionItem[];
  responses: Record<number, YesNoResponse>;
}> = ({ items, responses }) => (
  <table className="w-full border-collapse text-[11px] leading-snug">
    <thead>
      <tr className="bg-[#1B4973] text-white">
        <th className="border border-slate-400 px-2 py-1.5 text-center w-9 font-semibold">No.</th>
        <th className="border border-slate-400 px-2.5 py-1.5 text-center font-semibold">
          Aspek yang Diamati
        </th>
        <th className="border border-slate-400 px-2 py-1.5 text-center w-11 font-semibold">Ya</th>
        <th className="border border-slate-400 px-2 py-1.5 text-center w-12 font-semibold">Tidak</th>
        <th className="border border-slate-400 px-2.5 py-1.5 text-center w-44 font-semibold">
          Catatan
        </th>
      </tr>
    </thead>
    <tbody>
      {items.map((item, idx) => {
        const res = responses[item.no];
        return (
          <tr
            key={item.no}
            className={idx % 2 === 1 ? 'bg-[#F1F5F9]' : 'bg-white'}
          >
            <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">
              {item.no}
            </td>
            <td className="border border-slate-300 px-2.5 py-1.5">{item.label}</td>
            <td className="border border-slate-300 px-2 py-1.5 text-center font-bold text-[#1B4973]">
              {res?.answer === 'ya' ? '✓' : ''}
            </td>
            <td className="border border-slate-300 px-2 py-1.5 text-center font-bold text-red-700">
              {res?.answer === 'tidak' ? '✓' : ''}
            </td>
            <td className="border border-slate-300 px-2 py-1.5 text-[10.5px] text-slate-700">
              {res?.catatan || ''}
            </td>
          </tr>
        );
      })}
    </tbody>
  </table>
);

const ScalePrintTable: React.FC<{
  items: QuestionItem[];
  responses: Record<number, ScaleResponse>;
}> = ({ items, responses }) => (
  <table className="w-full border-collapse text-[11px] leading-snug">
    <thead>
      <tr className="bg-[#1B4973] text-white">
        <th className="border border-slate-400 px-2 py-1.5 text-center w-9 font-semibold">No.</th>
        <th className="border border-slate-400 px-2.5 py-1.5 text-center font-semibold">
          Indikator Penilaian
        </th>
        <th className="border border-slate-400 px-1.5 py-1.5 text-center w-16 font-semibold">
          4<br />
          <span className="text-[9.5px] font-normal">(Sangat Baik)</span>
        </th>
        <th className="border border-slate-400 px-1.5 py-1.5 text-center w-14 font-semibold">
          3 (Baik)
        </th>
        <th className="border border-slate-400 px-1.5 py-1.5 text-center w-14 font-semibold">
          2<br />
          <span className="text-[9.5px] font-normal">(Cukup)</span>
        </th>
        <th className="border border-slate-400 px-1.5 py-1.5 text-center w-14 font-semibold">
          1<br />
          <span className="text-[9.5px] font-normal">(Kurang)</span>
        </th>
        <th className="border border-slate-400 px-2.5 py-1.5 text-center w-36 font-semibold">
          Catatan
        </th>
      </tr>
    </thead>
    <tbody>
      {items.map((item, idx) => {
        const res = responses[item.no];
        return (
          <tr key={item.no} className={idx % 2 === 1 ? 'bg-[#F1F5F9]' : 'bg-white'}>
            <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">
              {item.no}
            </td>
            <td className="border border-slate-300 px-2.5 py-1.5">{item.label}</td>
            {[4, 3, 2, 1].map((val) => (
              <td
                key={val}
                className="border border-slate-300 px-1.5 py-1.5 text-center font-bold text-[#1B4973]"
              >
                {res?.score === val ? '✓' : ''}
              </td>
            ))}
            <td className="border border-slate-300 px-2 py-1.5 text-[10.5px] text-slate-700">
              {res?.catatan || ''}
            </td>
          </tr>
        );
      })}
    </tbody>
  </table>
);

export const OfficialPrintView: React.FC<OfficialPrintViewProps> = ({ data }) => {
  const { identity, peserta, sistemUjian, daftarHadirMeta, daftarHadir } = data;
  const c1Items = getC1Items(identity.semester);
  const recap = calculateRecap(data);

  const totalHadirSiswa = daftarHadir.filter((r) => r.status === 'hadir').length;
  const totalTerdaftarDaftarHadir = daftarHadir.filter((r) => r.namaSiswa.trim() !== '').length;

  const formattedMonDate = formatIndonesianDate(identity.tanggalMonitoring);
  const formattedAttDate = formatIndonesianDate(daftarHadirMeta.tanggal);

  return (
    <div className="print-sheet mx-auto max-w-[210mm] space-y-6 text-slate-900">
      {/* HALAMAN 1 */}
      <section className="bg-white border border-slate-200 shadow-sm p-8 print:border-none print:shadow-none print:p-0">
        <PageRunningHeader semester={identity.semester} tahunAjaran={identity.tahunAjaran} />

        {/* Banner Header */}
        <div className="bg-[#1B4973] text-white text-center px-6 py-5 mb-5">
          <h1 className="text-[16px] font-bold tracking-wide uppercase">
            INSTRUMEN MONITORING DAN EVALUASI
          </h1>
          <p className="text-[14px] font-semibold mt-1 uppercase">
            ASESMEN SUMATIF AKHIR SEMESTER {identity.semester.toUpperCase()}
          </p>
          <p className="text-[13px] font-medium mt-0.5 uppercase">
            TAHUN AJARAN {identity.tahunAjaran}
          </p>
        </div>

        {/* Tujuan Instrumen */}
        <div className="bg-[#EBF3F9] border border-[#9BBBD6] px-4 py-3 mb-5 text-[11.5px] leading-relaxed">
          <p className="font-bold text-[#1B4973] mb-1">Tujuan Instrumen:</p>
          <ol className="list-decimal pl-5 space-y-0.5 text-slate-800">
            <li>
              Memantau keterlaksanaan Asesmen Sumatif Akhir Semester {identity.semester} secara
              menyeluruh.
            </li>
            <li>Mengevaluasi kesesuaian pelaksanaan asesmen dengan ketentuan yang berlaku.</li>
            <li>Mengidentifikasi hambatan dan permasalahan dalam pelaksanaan asesmen.</li>
            <li>
              Memberikan rekomendasi perbaikan untuk peningkatan kualitas asesmen berikutnya.
            </li>
          </ol>
        </div>

        <hr className="border-[#1B4973] mb-4" />

        {/* A. IDENTITAS */}
        <h2 className="text-[13px] font-bold text-[#1B4973] uppercase mb-2">
          A. IDENTITAS PELAKSANAAN MONITORING
        </h2>
        <table className="w-full border-collapse text-[11.5px] mb-5">
          <tbody>
            {[
              ['Nama Sekolah', identity.namaSekolah],
              ['NPSN', identity.npsn],
              ['Alamat Sekolah', identity.alamatSekolah],
              ['Nama Kepala Sekolah', identity.namaKepalaSekolah],
              ['Nama Pengawas / Monitor', identity.namaPengawas],
              ['Tanggal Monitoring', formattedMonDate],
              ['Waktu Monitoring', identity.waktuMonitoring],
              ['Jenjang / Kelas', identity.jenjangKelas],
            ].map(([label, val], idx) => (
              <tr key={label} className={idx % 2 === 0 ? 'bg-[#E9EFF5]' : 'bg-white'}>
                <td className="border border-slate-300 px-2.5 py-1.5 font-semibold w-52">
                  {label}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center w-6">:</td>
                <td className="border border-slate-300 px-2.5 py-1.5">{val}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* B. PESERTA ASESMEN */}
        <h2 className="text-[13px] font-bold text-[#0068B7] uppercase mb-2">
          B. PESERTA ASESMEN
        </h2>
        <div className="space-y-3">
          {peserta.slice(0, 3).map((cls) => {
            const reg = formatCount(cls.terdaftarL, cls.terdaftarP);
            const pres = formatCount(cls.hadirL, cls.hadirP);
            const abs = formatCount(cls.tidakHadirL, cls.tidakHadirP);
            return (
              <div key={cls.kelas} className="print-break-inside-avoid">
                <p className="text-[12px] font-semibold text-[#0068B7] mb-1">
                  Kelas {cls.kelas}
                </p>
                <table className="w-full border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-[#0068B7] text-white">
                      <th
                        rowSpan={2}
                        className="border border-slate-400 px-2 py-1 text-center w-10"
                      >
                        No
                      </th>
                      <th
                        rowSpan={2}
                        className="border border-slate-400 px-2.5 py-1 text-left w-44"
                      >
                        PESERTA
                      </th>
                      <th
                        colSpan={3}
                        className="border border-slate-400 px-2 py-1 text-left font-semibold"
                      >
                        JUMLAH PESERTA ASESMEN
                      </th>
                    </tr>
                    <tr className="bg-[#0068B7] text-white">
                      <th className="border border-slate-400 px-2 py-1 text-left font-normal w-28">
                        Laki-laki
                      </th>
                      <th className="border border-slate-400 px-2 py-1 text-left font-normal w-28">
                        Perempuan
                      </th>
                      <th className="border border-slate-400 px-2 py-1 text-left font-normal w-28">
                        Jumlah
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-slate-300 px-2 py-1 text-center">1.</td>
                      <td className="border border-slate-300 px-2.5 py-1">Terdaftar</td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center tabular-nums">
                        {reg.lVal}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center tabular-nums">
                        {reg.pVal}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center font-semibold tabular-nums">
                        {reg.sumVal}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-slate-300 px-2 py-1 text-center">2.</td>
                      <td className="border border-slate-300 px-2.5 py-1">Hadir</td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center tabular-nums">
                        {pres.lVal}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center tabular-nums">
                        {pres.pVal}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center font-semibold tabular-nums">
                        {pres.sumVal}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-slate-300 px-2 py-1 text-center">3.</td>
                      <td className="border border-slate-300 px-2.5 py-1">Tidak Hadir</td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center tabular-nums">
                        {abs.lVal}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center tabular-nums">
                        {abs.pVal}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center font-semibold tabular-nums">
                        {abs.sumVal}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        <PageRunningFooter page={1} total={6} />
      </section>

      {/* HALAMAN 2 */}
      <section className="bg-white border border-slate-200 shadow-sm p-8 print:border-none print:shadow-none print:p-0 print-page-break">
        <PageRunningHeader semester={identity.semester} tahunAjaran={identity.tahunAjaran} />

        <div className="space-y-3 mb-5">
          {peserta.slice(3, 6).map((cls) => {
            const reg = formatCount(cls.terdaftarL, cls.terdaftarP);
            const pres = formatCount(cls.hadirL, cls.hadirP);
            const abs = formatCount(cls.tidakHadirL, cls.tidakHadirP);
            return (
              <div key={cls.kelas} className="print-break-inside-avoid">
                <p className="text-[12px] font-semibold text-[#0068B7] mb-1">
                  Kelas {cls.kelas}
                </p>
                <table className="w-full border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-[#0068B7] text-white">
                      <th
                        rowSpan={2}
                        className="border border-slate-400 px-2 py-1 text-center w-10"
                      >
                        No
                      </th>
                      <th
                        rowSpan={2}
                        className="border border-slate-400 px-2.5 py-1 text-left w-44"
                      >
                        PESERTA
                      </th>
                      <th
                        colSpan={3}
                        className="border border-slate-400 px-2 py-1 text-left font-semibold"
                      >
                        JUMLAH PESERTA ASESMEN
                      </th>
                    </tr>
                    <tr className="bg-[#0068B7] text-white">
                      <th className="border border-slate-400 px-2 py-1 text-left font-normal w-28">
                        Laki-laki
                      </th>
                      <th className="border border-slate-400 px-2 py-1 text-left font-normal w-28">
                        Perempuan
                      </th>
                      <th className="border border-slate-400 px-2 py-1 text-left font-normal w-28">
                        Jumlah
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-slate-300 px-2 py-1 text-center">1.</td>
                      <td className="border border-slate-300 px-2.5 py-1">Terdaftar</td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center tabular-nums">
                        {reg.lVal}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center tabular-nums">
                        {reg.pVal}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center font-semibold tabular-nums">
                        {reg.sumVal}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-slate-300 px-2 py-1 text-center">2.</td>
                      <td className="border border-slate-300 px-2.5 py-1">Hadir</td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center tabular-nums">
                        {pres.lVal}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center tabular-nums">
                        {pres.pVal}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center font-semibold tabular-nums">
                        {pres.sumVal}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-slate-300 px-2 py-1 text-center">3.</td>
                      <td className="border border-slate-300 px-2.5 py-1">Tidak Hadir</td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center tabular-nums">
                        {abs.lVal}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center tabular-nums">
                        {abs.pVal}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-center font-semibold tabular-nums">
                        {abs.sumVal}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        {/* Sistem Ujian */}
        <table className="w-full border-collapse text-[11px] mb-5">
          <thead>
            <tr className="bg-[#1B4973] text-white">
              <th className="border border-slate-400 px-2 py-1.5 text-center w-10">No</th>
              <th className="border border-slate-400 px-2.5 py-1.5 text-left">
                SISTEM UJIAN YANG DIGUNAKAN SEKOLAH
              </th>
              <th className="border border-slate-400 px-2.5 py-1.5 text-center w-40">
                Checklist
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              { id: 'cbt', no: 1, label: 'Berbasis Computer Based Test (CBT) / e-Ujian' },
              { id: 'kertas', no: 2, label: 'Berbasis Kertas (Hard copy)' },
              { id: 'blended', no: 3, label: 'Blended (Menggunakan keduanya)' },
            ].map((opt) => (
              <tr key={opt.id}>
                <td className="border border-slate-300 px-2 py-1.5 text-center">{opt.no}</td>
                <td className="border border-slate-300 px-2.5 py-1.5">{opt.label}</td>
                <td className="border border-slate-300 px-2.5 py-1.5 text-center font-bold text-[#1B4973]">
                  {sistemUjian === opt.id ? '✓' : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* C. KOMPONEN PERSIAPAN PELAKSANAAN ASESMEN */}
        <h2 className="text-[13px] font-bold text-[#1B4973] uppercase mb-1.5">
          C. KOMPONEN PERSIAPAN PELAKSANAAN ASESMEN
        </h2>
        <h3 className="text-[12px] font-bold text-[#0068B7] mb-2">
          C.1 Administrasi dan Kelengkapan Dokumen
        </h3>
        <YesNoPrintTable items={c1Items} responses={data.c1Administrasi} />

        <PageRunningFooter page={2} total={6} />
      </section>

      {/* HALAMAN 3 */}
      <section className="bg-white border border-slate-200 shadow-sm p-8 print:border-none print:shadow-none print:p-0 print-page-break">
        <PageRunningHeader semester={identity.semester} tahunAjaran={identity.tahunAjaran} />

        <h3 className="text-[12px] font-bold text-[#0068B7] mb-2">C.2 Kesiapan Teknis</h3>
        <div className="mb-5">
          <YesNoPrintTable items={C2_ITEMS} responses={data.c2KesiapanTeknis} />
        </div>

        <hr className="border-[#1B4973] mb-4" />

        <h2 className="text-[13px] font-bold text-[#1B4973] uppercase mb-1.5">
          C (LANJUTAN). KOMPONEN PELAKSANAAN ASESMEN
        </h2>
        <h3 className="text-[12px] font-bold text-[#0068B7] mb-2">
          C.3 Pengawasan di Ruang Asesmen
        </h3>
        <YesNoPrintTable items={P1_PENGAWASAN_ITEMS} responses={data.p1Pengawasan} />

        <PageRunningFooter page={3} total={6} />
      </section>

      {/* HALAMAN 4 */}
      <section className="bg-white border border-slate-200 shadow-sm p-8 print:border-none print:shadow-none print:p-0 print-page-break">
        <PageRunningHeader semester={identity.semester} tahunAjaran={identity.tahunAjaran} />

        <h3 className="text-[12px] font-bold text-[#0068B7] mb-2">
          C.4 Ketertiban dan Keamanan Pelaksanaan
        </h3>
        <div className="mb-5">
          <YesNoPrintTable items={P2_KETERTIBAN_ITEMS} responses={data.p2Ketertiban} />
        </div>

        <hr className="border-[#1B4973] mb-4" />

        <h2 className="text-[13px] font-bold text-[#1B4973] uppercase mb-2">
          D. EVALUASI KUALITAS SOAL DAN INSTRUMEN ASESMEN
        </h2>
        <ScalePrintTable items={D_KUALITAS_ITEMS} responses={data.dKualitasSoal} />

        <PageRunningFooter page={4} total={6} />
      </section>

      {/* HALAMAN 5 */}
      <section className="bg-white border border-slate-200 shadow-sm p-8 print:border-none print:shadow-none print:p-0 print-page-break">
        <PageRunningHeader semester={identity.semester} tahunAjaran={identity.tahunAjaran} />

        <h2 className="text-[13px] font-bold text-[#1B4973] uppercase mb-2">
          E. PENILAIAN DAN PENGOLAHAN HASIL ASESMEN
        </h2>
        <div className="mb-6">
          <ScalePrintTable items={E_PENILAIAN_ITEMS} responses={data.ePenilaian} />
        </div>

        <hr className="border-[#1B4973] mb-4" />

        <h2 className="text-[13px] font-bold text-[#1B4973] uppercase mb-2">
          F. DAFTAR HADIR PESERTA ASESMEN
        </h2>
        <div className="grid grid-cols-4 gap-2 text-[11px] mb-3">
          <div>
            <span className="font-semibold">Mata Pelajaran:</span>{' '}
            <span className="border-b border-slate-400 inline-block min-w-[90px]">
              {daftarHadirMeta.mataPelajaran || ''}
            </span>
          </div>
          <div>
            <span className="font-semibold">Kelas:</span>{' '}
            <span className="border-b border-slate-400 inline-block min-w-[60px]">
              {daftarHadirMeta.kelas || ''}
            </span>
          </div>
          <div>
            <span className="font-semibold">Ruang No.:</span>{' '}
            <span className="border-b border-slate-400 inline-block min-w-[50px]">
              {daftarHadirMeta.ruangNo || ''}
            </span>
          </div>
          <div>
            <span className="font-semibold">Tanggal:</span>{' '}
            <span className="border-b border-slate-400 inline-block min-w-[70px]">
              {formattedAttDate || ''}
            </span>
          </div>
        </div>

        <table className="w-full border-collapse text-[11px]">
          <thead>
            <tr className="bg-[#1B4973] text-white">
              <th className="border border-slate-400 px-2 py-1.5 text-center w-9">No.</th>
              <th className="border border-slate-400 px-2.5 py-1.5 text-left">Nama Siswa</th>
              <th className="border border-slate-400 px-2 py-1.5 text-center w-14">Kelas</th>
              <th className="border border-slate-400 px-2 py-1.5 text-center w-14">Hadir</th>
              <th className="border border-slate-400 px-2 py-1.5 text-center w-16">
                Tidak Hadir
              </th>
              <th className="border border-slate-400 px-2.5 py-1.5 text-left w-36">Keterangan</th>
              <th className="border border-slate-400 px-2 py-1.5 text-center w-24">
                Tanda Tangan
              </th>
            </tr>
          </thead>
          <tbody>
            {daftarHadir.map((row, idx) => (
              <tr key={row.id} className={idx % 2 === 1 ? 'bg-[#F1F5F9]' : 'bg-white'}>
                <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">
                  {idx + 1}
                </td>
                <td className="border border-slate-300 px-2.5 py-1.5">{row.namaSiswa}</td>
                <td className="border border-slate-300 px-2 py-1.5 text-center">{row.kelas}</td>
                <td className="border border-slate-300 px-2 py-1.5 text-center font-bold text-[#1B4973]">
                  {row.status === 'hadir' ? '✓' : ''}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center font-bold text-red-700">
                  {row.status === 'tidak_hadir' ? '✓' : ''}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-[10.5px]">
                  {row.keterangan}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center text-[10.5px] italic text-slate-600">
                  {row.paraf}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-2 text-right text-[11.5px] font-bold text-[#1B4973] tabular-nums">
          Total Hadir: {totalTerdaftarDaftarHadir > 0 ? totalHadirSiswa : '_____'} /{' '}
          {totalTerdaftarDaftarHadir > 0 ? totalTerdaftarDaftarHadir : '_____'} siswa
        </div>

        <PageRunningFooter page={5} total={6} />
      </section>

      {/* HALAMAN 6 */}
      <section className="bg-white border border-slate-200 shadow-sm p-8 print:border-none print:shadow-none print:p-0 print-page-break">
        <PageRunningHeader semester={identity.semester} tahunAjaran={identity.tahunAjaran} />

        <h2 className="text-[13px] font-bold text-[#1B4973] uppercase mb-2">
          G. REKAPITULASI HASIL MONITORING
        </h2>
        <table className="w-full border-collapse text-[11px] mb-3">
          <thead>
            <tr className="bg-[#1B4973] text-white">
              <th className="border border-slate-400 px-2 py-1.5 text-center w-9">No.</th>
              <th className="border border-slate-400 px-2.5 py-1.5 text-left">Komponen</th>
              <th className="border border-slate-400 px-2 py-1.5 text-center w-20">
                Jumlah Item
              </th>
              <th className="border border-slate-400 px-2 py-1.5 text-center w-16">
                Ya / Baik
              </th>
              <th className="border border-slate-400 px-2 py-1.5 text-center w-20">
                Tidak / Kurang
              </th>
              <th className="border border-slate-400 px-2 py-1.5 text-center w-20">
                Persentase
              </th>
              <th className="border border-slate-400 px-2.5 py-1.5 text-center w-32">
                Keterangan
              </th>
            </tr>
          </thead>
          <tbody>
            {recap.rows.map((row, idx) => (
              <tr key={row.no} className={idx % 2 === 1 ? 'bg-[#F1F5F9]' : 'bg-white'}>
                <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">
                  {row.no}
                </td>
                <td className="border border-slate-300 px-2.5 py-1.5">
                  {row.komponen}
                  {row.type === 'scale' && row.diisi > 0 ? (
                    <span className="text-[10px] text-slate-500 ml-1">
                      (Skor {row.totalSkor}/{row.maxSkor})
                    </span>
                  ) : null}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">
                  {row.jumlahItem}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">
                  {row.diisi > 0 ? row.ya : ''}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">
                  {row.diisi > 0 ? row.tidak : ''}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center font-semibold tabular-nums">
                  {row.persentase !== null ? `${Math.round(row.persentase)}%` : ''}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center">
                  {row.persentase !== null ? row.keterangan : ''}
                </td>
              </tr>
            ))}
            <tr className="bg-[#C6D9EC] font-bold">
              <td className="border border-slate-400 px-2 py-1.5"></td>
              <td className="border border-slate-400 px-2.5 py-1.5">TOTAL</td>
              <td className="border border-slate-400 px-2 py-1.5 text-center tabular-nums">
                {recap.totalItem}
              </td>
              <td className="border border-slate-400 px-2 py-1.5 text-center tabular-nums">
                {recap.totalDiisi > 0 ? recap.totalYa : ''}
              </td>
              <td className="border border-slate-400 px-2 py-1.5 text-center tabular-nums">
                {recap.totalDiisi > 0 ? recap.totalTidak : ''}
              </td>
              <td className="border border-slate-400 px-2 py-1.5 text-center tabular-nums">
                {recap.overallPersentase !== null ? `${Math.round(recap.overallPersentase)}%` : ''}
              </td>
              <td className="border border-slate-400 px-2 py-1.5 text-center">
                {recap.overallPersentase !== null ? recap.overallKeterangan : ''}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="bg-[#EBF3F9] border border-[#9BBBD6] px-3.5 py-2 mb-4 text-[10.5px]">
          <span className="font-bold text-[#1B4973]">Keterangan Kategori Penilaian:</span>{' '}
          <span className="text-slate-800">
            85% - 100% : Sangat Baik (A) &nbsp;|&nbsp; 70% - 84% : Baik (B) &nbsp;|&nbsp; 55% -
            69% : Cukup (C) &nbsp;|&nbsp; &lt; 55% : Kurang (D)
          </span>
        </div>

        <hr className="border-[#1B4973] mb-4" />

        {/* H. TEMUAN DAN REKOMENDASI */}
        <h2 className="text-[13px] font-bold text-[#1B4973] uppercase mb-2">
          H. TEMUAN DAN REKOMENDASI
        </h2>
        <div className="mb-3">
          <p className="text-[11.5px] font-semibold text-[#0068B7] mb-1">
            H.1 Temuan / Permasalahan
          </p>
          <div className="border border-slate-300 px-3 py-2 min-h-[60px] text-[11px] whitespace-pre-line">
            {data.temuan ? (
              data.temuan
            ) : (
              <span className="italic text-slate-400">
                Tuliskan temuan/permasalahan yang ditemukan selama monitoring:
              </span>
            )}
          </div>
        </div>
        <div className="mb-5">
          <p className="text-[11.5px] font-semibold text-[#0068B7] mb-1">
            H.2 Rekomendasi / Tindak Lanjut
          </p>
          <div className="border border-slate-300 px-3 py-2 min-h-[60px] text-[11px] whitespace-pre-line">
            {data.rekomendasi ? (
              data.rekomendasi
            ) : (
              <span className="italic text-slate-400">
                Tuliskan rekomendasi dan rencana tindak lanjut:
              </span>
            )}
          </div>
        </div>

        {/* I. PENGESAHAN */}
        <div className="print-break-inside-avoid">
          <h2 className="text-[13px] font-bold text-[#1B4973] uppercase mb-2">I. PENGESAHAN</h2>
          <p className="text-[11.5px] mb-3">
            Monitoring dilaksanakan di:{' '}
            <span className="border-b border-slate-500 inline-block min-w-[160px] px-1">
              {identity.lokasiPengesahan || ''}
            </span>
            , pada tanggal{' '}
            <span className="border-b border-slate-500 inline-block min-w-[150px] px-1">
              {identity.tanggalPengesahan || formattedMonDate || ''}
            </span>
          </p>

          <table className="w-full border-collapse text-[11px]">
            <thead>
              <tr className="bg-[#DCE4EC] font-bold text-center">
                <th className="border border-slate-400 py-1.5 w-1/3">Mengetahui,</th>
                <th className="border border-slate-400 py-1.5 w-1/3">Diperiksa oleh,</th>
                <th className="border border-slate-400 py-1.5 w-1/3">Pelaksana Monitoring,</th>
              </tr>
            </thead>
            <tbody>
              <tr className="text-center">
                <td className="border-x border-slate-400 pt-2 pb-12">Kepala Sekolah</td>
                <td className="border-x border-slate-400 pt-2 pb-12">Pengawas Sekolah</td>
                <td className="border-x border-slate-400 pt-2 pb-12">Panitia / Guru</td>
              </tr>
              <tr className="text-center bg-[#F8FAFC]">
                <td className="border border-slate-400 px-2 py-2">
                  <div className="font-semibold underline underline-offset-4">
                    {identity.namaKepalaSekolah || '______________________'}
                  </div>
                  <div className="mt-1 tabular-nums text-[10.5px]">
                    NIP: {identity.nipKepalaSekolah || '______________________'}
                  </div>
                </td>
                <td className="border border-slate-400 px-2 py-2">
                  <div className="font-semibold underline underline-offset-4">
                    {identity.namaPengawas || '______________________'}
                  </div>
                  <div className="mt-1 tabular-nums text-[10.5px]">
                    NIP: {identity.nipPengawas || '______________________'}
                  </div>
                </td>
                <td className="border border-slate-400 px-2 py-2">
                  <div className="font-semibold underline underline-offset-4">
                    {identity.namaPelaksana || '______________________'}
                  </div>
                  <div className="mt-1 tabular-nums text-[10.5px]">
                    NIP: {identity.nipPelaksana || '______________________'}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <p className="text-center italic text-[10px] text-slate-600 mt-4 leading-snug">
            Dokumen ini merupakan instrumen resmi pelaksanaan monitoring dan evaluasi asesmen.
            <br />
            Harap diisi dengan lengkap, jujur, dan bertanggung jawab.
          </p>
        </div>

        <PageRunningFooter page={6} total={6} />
      </section>
    </div>
  );
};
