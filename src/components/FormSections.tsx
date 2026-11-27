import React from 'react';
import {
  Check,
  FilePlus2,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  C2_ITEMS,
  D_KUALITAS_ITEMS,
  E_PENILAIAN_ITEMS,
  P1_PENGAWASAN_ITEMS,
  P2_KETERTIBAN_ITEMS,
  calculateRecap,
  generateDraftFindingsAndRecommendations,
  getC1Items,
} from '../data/monevSchema';
import {
  AttendanceRow,
  ClassCountEntry,
  ExamSystemType,
  MonevDocumentData,
  QuestionItem,
  ScaleResponse,
  ScaleScore,
  YesNoAnswer,
  YesNoResponse,
} from '../types/monev';

interface FormSectionsProps {
  data: MonevDocumentData;
  onChange: (updater: (prev: MonevDocumentData) => MonevDocumentData) => void;
}

function parseIntSafe(val: string): number {
  const n = parseInt(val, 10);
  return Number.isNaN(n) || n < 0 ? 0 : n;
}

const SectionHeader: React.FC<{
  id: string;
  code: string;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}> = ({ id, code, title, subtitle, rightSlot }) => (
  <div
    id={id}
    className="scroll-mt-24 flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-slate-200 mb-5"
  >
    <div>
      <div className="text-xs font-semibold text-[#1D4E7B] tracking-wide uppercase">
        Bagian {code}
      </div>
      <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5 text-balance">
        {title}
      </h2>
      {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
    </div>
    {rightSlot && <div className="shrink-0">{rightSlot}</div>}
  </div>
);

const YesNoTableEditor: React.FC<{
  title: string;
  items: QuestionItem[];
  responses: Record<number, YesNoResponse>;
  onUpdate: (no: number, next: YesNoResponse) => void;
  onMarkAllYa: () => void;
}> = ({ title, items, responses, onUpdate, onMarkAllYa }) => {
  const answeredCount = items.filter((i) => responses[i.no]?.answer !== null).length;
  const yaCount = items.filter((i) => responses[i.no]?.answer === 'ya').length;

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Terisi {answeredCount}/{items.length} · Sesuai (Ya): {yaCount}
          </p>
        </div>
        <button
          type="button"
          onClick={onMarkAllYa}
          className="px-3 py-1.5 text-xs font-medium text-[#1D4E7B] bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Tandai Semua Ya
        </button>
      </div>

      <div className="divide-y divide-slate-200">
        {items.map((item) => {
          const current = responses[item.no] ?? { answer: null, catatan: '' };
          return (
            <div
              key={item.no}
              className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-start hover:bg-slate-50/70 transition-colors"
            >
              <div className="lg:col-span-6 flex gap-3">
                <span className="text-xs font-mono font-semibold text-slate-500 pt-0.5 w-6 shrink-0 tabular-nums">
                  {String(item.no).padStart(2, '0')}.
                </span>
                <span className="text-sm text-slate-800 leading-relaxed">{item.label}</span>
              </div>

              <div className="lg:col-span-2 flex items-center gap-1.5">
                {(['ya', 'tidak'] as const).map((opt) => {
                  const active = current.answer === opt;
                  const nextVal: YesNoAnswer = active ? null : opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onUpdate(item.no, { ...current, answer: nextVal })}
                      aria-pressed={active}
                      className={`flex-1 min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        active && opt === 'ya'
                          ? 'bg-[#1D4E7B] text-white border-[#1D4E7B]'
                          : active && opt === 'tidak'
                            ? 'bg-red-700 text-white border-red-700'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {opt === 'ya' ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{opt === 'ya' ? 'Ya' : 'Tidak'}</span>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-4">
                <input
                  type="text"
                  value={current.catatan}
                  onChange={(e) =>
                    onUpdate(item.no, { ...current, catatan: e.target.value })
                  }
                  placeholder="Catatan pengamatan (opsional)"
                  aria-label={`Catatan untuk ${item.label}`}
                  className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ScaleTableEditor: React.FC<{
  title: string;
  items: QuestionItem[];
  responses: Record<number, ScaleResponse>;
  onUpdate: (no: number, next: ScaleResponse) => void;
  onMarkAllScore: (score: 4 | 3) => void;
}> = ({ title, items, responses, onUpdate, onMarkAllScore }) => {
  const answeredCount = items.filter((i) => responses[i.no]?.score !== null).length;
  const totalScore = items.reduce((acc, i) => acc + (responses[i.no]?.score ?? 0), 0);
  const maxScore = items.length * 4;

  const scaleOptions: Array<{ value: ScaleScore; short: string; label: string }> = [
    { value: 4, short: '4', label: 'Sangat Baik' },
    { value: 3, short: '3', label: 'Baik' },
    { value: 2, short: '2', label: 'Cukup' },
    { value: 1, short: '1', label: 'Kurang' },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Terisi {answeredCount}/{items.length} · Total Skor: {totalScore}/{maxScore}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onMarkAllScore(4)}
            className="px-3 py-1.5 text-xs font-medium text-[#1D4E7B] bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Semua Skor 4
          </button>
          <button
            type="button"
            onClick={() => onMarkAllScore(3)}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Semua Skor 3
          </button>
        </div>
      </div>

      <div className="px-4 py-2 bg-slate-50/50 border-b border-slate-200 text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
        <span>
          <strong className="text-slate-800">4</strong> = Sangat Baik
        </span>
        <span>
          <strong className="text-slate-800">3</strong> = Baik
        </span>
        <span>
          <strong className="text-slate-800">2</strong> = Cukup
        </span>
        <span>
          <strong className="text-slate-800">1</strong> = Kurang
        </span>
      </div>

      <div className="divide-y divide-slate-200">
        {items.map((item) => {
          const current = responses[item.no] ?? { score: null, catatan: '' };
          return (
            <div
              key={item.no}
              className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-start hover:bg-slate-50/70 transition-colors"
            >
              <div className="lg:col-span-5 flex gap-3">
                <span className="text-xs font-mono font-semibold text-slate-500 pt-0.5 w-6 shrink-0 tabular-nums">
                  {String(item.no).padStart(2, '0')}.
                </span>
                <span className="text-sm text-slate-800 leading-relaxed">{item.label}</span>
              </div>

              <div className="lg:col-span-3 grid grid-cols-4 gap-1.5">
                {scaleOptions.map((opt) => {
                  const active = current.score === opt.value;
                  const nextScore = active ? null : opt.value;
                  let activeClass = 'bg-[#1D4E7B] text-white border-[#1D4E7B]';
                  if (active && opt.value === 2) {
                    activeClass = 'bg-amber-600 text-white border-amber-600';
                  } else if (active && opt.value === 1) {
                    activeClass = 'bg-red-700 text-white border-red-700';
                  }

                  return (
                    <button
                      key={opt.short}
                      type="button"
                      title={opt.label}
                      aria-label={`Skor ${opt.short} (${opt.label}) untuk ${item.label}`}
                      aria-pressed={active}
                      onClick={() => onUpdate(item.no, { ...current, score: nextScore })}
                      className={`min-h-[38px] px-2 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? activeClass
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {opt.short}
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-4">
                <input
                  type="text"
                  value={current.catatan}
                  onChange={(e) =>
                    onUpdate(item.no, { ...current, catatan: e.target.value })
                  }
                  placeholder="Catatan penilaian (opsional)"
                  aria-label={`Catatan untuk ${item.label}`}
                  className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const FormSections: React.FC<FormSectionsProps> = ({ data, onChange }) => {
  const c1Items = getC1Items(data.identity.semester);
  const recap = calculateRecap(data);

  const updateIdentity = (key: keyof MonevDocumentData['identity'], value: string) => {
    onChange((prev) => ({
      ...prev,
      identity: { ...prev.identity, [key]: value },
      updatedAt: new Date().toISOString(),
    }));
  };

  const updatePeserta = (
    kelas: number,
    field: keyof Omit<ClassCountEntry, 'kelas'>,
    value: string
  ) => {
    const clean = value.replace(/[^\d]/g, '');
    onChange((prev) => ({
      ...prev,
      peserta: prev.peserta.map((row) => {
        if (row.kelas !== kelas) return row;
        const next = { ...row, [field]: clean };
        // Auto-sync Tidak Hadir when Terdaftar or Hadir changes and both are provided
        if (field === 'terdaftarL' || field === 'hadirL') {
          if (next.terdaftarL !== '' && next.hadirL !== '') {
            next.tidakHadirL = String(
              Math.max(0, parseIntSafe(next.terdaftarL) - parseIntSafe(next.hadirL))
            );
          }
        }
        if (field === 'terdaftarP' || field === 'hadirP') {
          if (next.terdaftarP !== '' && next.hadirP !== '') {
            next.tidakHadirP = String(
              Math.max(0, parseIntSafe(next.terdaftarP) - parseIntSafe(next.hadirP))
            );
          }
        }
        return next;
      }),
      updatedAt: new Date().toISOString(),
    }));
  };

  const totalPesertaSummary = data.peserta.reduce(
    (acc, cls) => {
      acc.regL += parseIntSafe(cls.terdaftarL);
      acc.regP += parseIntSafe(cls.terdaftarP);
      acc.hadirL += parseIntSafe(cls.hadirL);
      acc.hadirP += parseIntSafe(cls.hadirP);
      acc.absL += parseIntSafe(cls.tidakHadirL);
      acc.absP += parseIntSafe(cls.tidakHadirP);
      return acc;
    },
    { regL: 0, regP: 0, hadirL: 0, hadirP: 0, absL: 0, absP: 0 }
  );

  const addAttendanceRows = (count: number) => {
    onChange((prev) => {
      const nextRows: AttendanceRow[] = Array.from({ length: count }, (_, idx) => ({
        id: `row-${Date.now()}-${idx}`,
        namaSiswa: '',
        kelas: prev.daftarHadirMeta.kelas || '',
        status: null,
        keterangan: '',
        paraf: '',
      }));
      return {
        ...prev,
        daftarHadir: [...prev.daftarHadir, ...nextRows],
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const removeAttendanceRow = (id: string) => {
    onChange((prev) => ({
      ...prev,
      daftarHadir:
        prev.daftarHadir.length > 1
          ? prev.daftarHadir.filter((r) => r.id !== id)
          : prev.daftarHadir,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleGenerateFindings = () => {
    const draft = generateDraftFindingsAndRecommendations(data);
    onChange((prev) => ({
      ...prev,
      temuan: draft.temuan,
      rekomendasi: draft.rekomendasi,
      updatedAt: new Date().toISOString(),
    }));
  };

  const totalSiswaDiisi = data.daftarHadir.filter((r) => r.namaSiswa.trim() !== '').length;
  const totalSiswaHadir = data.daftarHadir.filter((r) => r.status === 'hadir').length;

  return (
    <div className="space-y-12 pb-16">
      {/* TUJUAN INSTRUMEN BANNER */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-[#1D4E7B] uppercase tracking-wide">
              Instrumen Resmi Monitoring dan Evaluasi
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 text-balance">
              Asesmen Sumatif Akhir Semester {data.identity.semester} · Tahun Ajaran{' '}
              {data.identity.tahunAjaran}
            </h1>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 self-start">
            {(['Ganjil', 'Genap'] as const).map((sem) => (
              <button
                key={sem}
                type="button"
                onClick={() => updateIdentity('semester', sem)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  data.identity.semester === sem
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semester {sem}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700">
          <div className="flex gap-2.5">
            <span className="font-mono text-xs font-semibold text-[#1D4E7B] pt-0.5">01.</span>
            <span>
              Memantau keterlaksanaan Asesmen Sumatif Akhir Semester {data.identity.semester}{' '}
              secara menyeluruh.
            </span>
          </div>
          <div className="flex gap-2.5">
            <span className="font-mono text-xs font-semibold text-[#1D4E7B] pt-0.5">02.</span>
            <span>Mengevaluasi kesesuaian pelaksanaan asesmen dengan ketentuan yang berlaku.</span>
          </div>
          <div className="flex gap-2.5">
            <span className="font-mono text-xs font-semibold text-[#1D4E7B] pt-0.5">03.</span>
            <span>Mengidentifikasi hambatan dan permasalahan dalam pelaksanaan asesmen.</span>
          </div>
          <div className="flex gap-2.5">
            <span className="font-mono text-xs font-semibold text-[#1D4E7B] pt-0.5">04.</span>
            <span>
              Memberikan rekomendasi perbaikan untuk peningkatan kualitas asesmen berikutnya.
            </span>
          </div>
        </div>
      </section>

      {/* BAGIAN A: IDENTITAS */}
      <section>
        <SectionHeader
          id="bagian-a"
          code="A"
          title="Identitas Pelaksanaan Monitoring"
          subtitle="Data satuan pendidikan, kepala sekolah, pengawas/monitor, dan waktu pelaksanaan."
        />

        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Sekolah
              </label>
              <input
                type="text"
                value={data.identity.namaSekolah}
                onChange={(e) => updateIdentity('namaSekolah', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">NPSN</label>
                <input
                  type="text"
                  value={data.identity.npsn}
                  onChange={(e) => updateIdentity('npsn', e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tahun Ajaran
                </label>
                <input
                  type="text"
                  value={data.identity.tahunAjaran}
                  onChange={(e) => updateIdentity('tahunAjaran', e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Alamat Sekolah
              </label>
              <input
                type="text"
                value={data.identity.alamatSekolah}
                onChange={(e) => updateIdentity('alamatSekolah', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Kepala Sekolah
              </label>
              <input
                type="text"
                value={data.identity.namaKepalaSekolah}
                onChange={(e) => updateIdentity('namaKepalaSekolah', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                NIP Kepala Sekolah
              </label>
              <input
                type="text"
                value={data.identity.nipKepalaSekolah}
                onChange={(e) => updateIdentity('nipKepalaSekolah', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Pengawas / Monitor
              </label>
              <input
                type="text"
                value={data.identity.namaPengawas}
                onChange={(e) => updateIdentity('namaPengawas', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                NIP Pengawas / Monitor
              </label>
              <input
                type="text"
                value={data.identity.nipPengawas}
                onChange={(e) => updateIdentity('nipPengawas', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:col-span-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tanggal Monitoring
                </label>
                <input
                  type="date"
                  value={data.identity.tanggalMonitoring}
                  onChange={(e) => updateIdentity('tanggalMonitoring', e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Waktu Monitoring
                </label>
                <input
                  type="text"
                  value={data.identity.waktuMonitoring}
                  onChange={(e) => updateIdentity('waktuMonitoring', e.target.value)}
                  placeholder="Contoh: 07:30 - 10:00 WIB"
                  className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Jenjang / Kelas
                </label>
                <input
                  type="text"
                  value={data.identity.jenjangKelas}
                  onChange={(e) => updateIdentity('jenjangKelas', e.target.value)}
                  placeholder="Contoh: SD / Kelas 1 - 6"
                  className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAGIAN B: PESERTA ASESMEN */}
      <section>
        <SectionHeader
          id="bagian-b"
          code="B"
          title="Peserta Asesmen & Sistem Ujian"
          subtitle="Jumlah peserta terdaftar, hadir, dan tidak hadir per kelas (Kelas 1–6) serta moda pelaksanaan ujian."
          rightSlot={
            <div className="text-xs text-slate-600 tabular-nums">
              Total Terdaftar:{' '}
              <strong className="text-slate-900">
                {totalPesertaSummary.regL + totalPesertaSummary.regP}
              </strong>{' '}
              · Hadir:{' '}
              <strong className="text-emerald-700">
                {totalPesertaSummary.hadirL + totalPesertaSummary.hadirP}
              </strong>{' '}
              · Tidak Hadir:{' '}
              <strong className="text-red-700">
                {totalPesertaSummary.absL + totalPesertaSummary.absP}
              </strong>
            </div>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {data.peserta.map((cls) => {
            const regSum = parseIntSafe(cls.terdaftarL) + parseIntSafe(cls.terdaftarP);
            const hadirSum = parseIntSafe(cls.hadirL) + parseIntSafe(cls.hadirP);
            const absSum = parseIntSafe(cls.tidakHadirL) + parseIntSafe(cls.tidakHadirP);

            return (
              <div
                key={cls.kelas}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden"
              >
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#1D4E7B]">Kelas {cls.kelas}</h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    Kehadiran: {regSum > 0 ? `${Math.round((hadirSum / regSum) * 100)}%` : '—'}
                  </span>
                </div>
                <div className="p-3 overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-slate-500 border-b border-slate-200">
                        <th className="text-left py-1.5 font-semibold">Status</th>
                        <th className="text-center py-1.5 font-semibold w-20">L</th>
                        <th className="text-center py-1.5 font-semibold w-20">P</th>
                        <th className="text-right py-1.5 font-semibold w-16">Jumlah</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-2 font-medium text-slate-800">1. Terdaftar</td>
                        <td className="py-1.5 px-1">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cls.terdaftarL}
                            onChange={(e) => updatePeserta(cls.kelas, 'terdaftarL', e.target.value)}
                            placeholder="0"
                            aria-label={`Kelas ${cls.kelas} Terdaftar Laki-laki`}
                            className="w-full h-9 text-center font-mono border border-slate-300 rounded px-1.5 focus:outline-none focus:border-[#1D4E7B]"
                          />
                        </td>
                        <td className="py-1.5 px-1">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cls.terdaftarP}
                            onChange={(e) => updatePeserta(cls.kelas, 'terdaftarP', e.target.value)}
                            placeholder="0"
                            aria-label={`Kelas ${cls.kelas} Terdaftar Perempuan`}
                            className="w-full h-9 text-center font-mono border border-slate-300 rounded px-1.5 focus:outline-none focus:border-[#1D4E7B]"
                          />
                        </td>
                        <td className="py-2 text-right font-mono font-semibold text-slate-900 tabular-nums">
                          {cls.terdaftarL !== '' || cls.terdaftarP !== '' ? regSum : '—'}
                        </td>
                      </tr>

                      <tr>
                        <td className="py-2 font-medium text-slate-800">2. Hadir</td>
                        <td className="py-1.5 px-1">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cls.hadirL}
                            onChange={(e) => updatePeserta(cls.kelas, 'hadirL', e.target.value)}
                            placeholder="0"
                            aria-label={`Kelas ${cls.kelas} Hadir Laki-laki`}
                            className="w-full h-9 text-center font-mono border border-slate-300 rounded px-1.5 focus:outline-none focus:border-[#1D4E7B]"
                          />
                        </td>
                        <td className="py-1.5 px-1">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cls.hadirP}
                            onChange={(e) => updatePeserta(cls.kelas, 'hadirP', e.target.value)}
                            placeholder="0"
                            aria-label={`Kelas ${cls.kelas} Hadir Perempuan`}
                            className="w-full h-9 text-center font-mono border border-slate-300 rounded px-1.5 focus:outline-none focus:border-[#1D4E7B]"
                          />
                        </td>
                        <td className="py-2 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                          {cls.hadirL !== '' || cls.hadirP !== '' ? hadirSum : '—'}
                        </td>
                      </tr>

                      <tr>
                        <td className="py-2 font-medium text-slate-800">3. Tidak Hadir</td>
                        <td className="py-1.5 px-1">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cls.tidakHadirL}
                            onChange={(e) => updatePeserta(cls.kelas, 'tidakHadirL', e.target.value)}
                            placeholder="0"
                            aria-label={`Kelas ${cls.kelas} Tidak Hadir Laki-laki`}
                            className="w-full h-9 text-center font-mono border border-slate-300 rounded px-1.5 focus:outline-none focus:border-[#1D4E7B]"
                          />
                        </td>
                        <td className="py-1.5 px-1">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cls.tidakHadirP}
                            onChange={(e) => updatePeserta(cls.kelas, 'tidakHadirP', e.target.value)}
                            placeholder="0"
                            aria-label={`Kelas ${cls.kelas} Tidak Hadir Perempuan`}
                            className="w-full h-9 text-center font-mono border border-slate-300 rounded px-1.5 focus:outline-none focus:border-[#1D4E7B]"
                          />
                        </td>
                        <td className="py-2 text-right font-mono font-semibold text-red-700 tabular-nums">
                          {cls.tidakHadirL !== '' || cls.tidakHadirP !== '' ? absSum : '—'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sistem Ujian */}
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Sistem Ujian yang Digunakan Sekolah
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(
              [
                {
                  id: 'cbt',
                  title: 'Berbasis CBT / e-Ujian',
                  desc: 'Menggunakan komputer, Chromebook, atau Android',
                },
                {
                  id: 'kertas',
                  title: 'Berbasis Kertas (Hard copy)',
                  desc: 'Naskah soal cetak dan lembar jawaban fisik',
                },
                {
                  id: 'blended',
                  title: 'Blended (Keduanya)',
                  desc: 'Kombinasi CBT / e-Ujian dan berbasis kertas',
                },
              ] as Array<{ id: ExamSystemType; title: string; desc: string }>
            ).map((opt) => {
              const selected = data.sistemUjian === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      sistemUjian: prev.sistemUjian === opt.id ? null : opt.id,
                      updatedAt: new Date().toISOString(),
                    }))
                  }
                  aria-pressed={selected}
                  className={`text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#EBF3F9] border-[#1D4E7B] text-slate-900'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{opt.title}</span>
                    <span
                      className={`w-5 h-5 rounded flex items-center justify-center border text-xs ${
                        selected
                          ? 'bg-[#1D4E7B] border-[#1D4E7B] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {selected ? <Check className="w-3.5 h-3.5" /> : null}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{opt.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* BAGIAN C: PERSIAPAN PELAKSANAAN ASESMEN */}
      <section className="space-y-6">
        <SectionHeader
          id="bagian-c"
          code="C"
          title="Komponen Persiapan & Pelaksanaan Asesmen"
          subtitle="Penilaian aspek administrasi, kesiapan teknis ruang, pengawasan, serta ketertiban dan keamanan."
        />

        <YesNoTableEditor
          title="C.1 Administrasi dan Kelengkapan Dokumen"
          items={c1Items}
          responses={data.c1Administrasi}
          onUpdate={(no, next) =>
            onChange((prev) => ({
              ...prev,
              c1Administrasi: { ...prev.c1Administrasi, [no]: next },
              updatedAt: new Date().toISOString(),
            }))
          }
          onMarkAllYa={() =>
            onChange((prev) => {
              const updated = { ...prev.c1Administrasi };
              c1Items.forEach((i) => {
                updated[i.no] = { ...(updated[i.no] ?? { catatan: '' }), answer: 'ya' };
              });
              return { ...prev, c1Administrasi: updated, updatedAt: new Date().toISOString() };
            })
          }
        />

        <YesNoTableEditor
          title="C.2 Kesiapan Teknis"
          items={C2_ITEMS}
          responses={data.c2KesiapanTeknis}
          onUpdate={(no, next) =>
            onChange((prev) => ({
              ...prev,
              c2KesiapanTeknis: { ...prev.c2KesiapanTeknis, [no]: next },
              updatedAt: new Date().toISOString(),
            }))
          }
          onMarkAllYa={() =>
            onChange((prev) => {
              const updated = { ...prev.c2KesiapanTeknis };
              C2_ITEMS.forEach((i) => {
                updated[i.no] = { ...(updated[i.no] ?? { catatan: '' }), answer: 'ya' };
              });
              return { ...prev, c2KesiapanTeknis: updated, updatedAt: new Date().toISOString() };
            })
          }
        />

        <YesNoTableEditor
          title="C.3 Pengawasan di Ruang Asesmen"
          items={P1_PENGAWASAN_ITEMS}
          responses={data.p1Pengawasan}
          onUpdate={(no, next) =>
            onChange((prev) => ({
              ...prev,
              p1Pengawasan: { ...prev.p1Pengawasan, [no]: next },
              updatedAt: new Date().toISOString(),
            }))
          }
          onMarkAllYa={() =>
            onChange((prev) => {
              const updated = { ...prev.p1Pengawasan };
              P1_PENGAWASAN_ITEMS.forEach((i) => {
                updated[i.no] = { ...(updated[i.no] ?? { catatan: '' }), answer: 'ya' };
              });
              return { ...prev, p1Pengawasan: updated, updatedAt: new Date().toISOString() };
            })
          }
        />

        <YesNoTableEditor
          title="C.4 Ketertiban dan Keamanan Pelaksanaan"
          items={P2_KETERTIBAN_ITEMS}
          responses={data.p2Ketertiban}
          onUpdate={(no, next) =>
            onChange((prev) => ({
              ...prev,
              p2Ketertiban: { ...prev.p2Ketertiban, [no]: next },
              updatedAt: new Date().toISOString(),
            }))
          }
          onMarkAllYa={() =>
            onChange((prev) => {
              const updated = { ...prev.p2Ketertiban };
              P2_KETERTIBAN_ITEMS.forEach((i) => {
                updated[i.no] = { ...(updated[i.no] ?? { catatan: '' }), answer: 'ya' };
              });
              return { ...prev, p2Ketertiban: updated, updatedAt: new Date().toISOString() };
            })
          }
        />
      </section>

      {/* BAGIAN D: EVALUASI KUALITAS SOAL */}
      <section>
        <SectionHeader
          id="bagian-d"
          code="D"
          title="Evaluasi Kualitas Soal dan Instrumen Asesmen"
          subtitle="Penilaian kesesuaian kisi-kisi, Capaian Pembelajaran, bahasa, ilustrasi, dan rubrik penilaian."
        />

        <ScaleTableEditor
          title="Indikator Kualitas Soal & Instrumen"
          items={D_KUALITAS_ITEMS}
          responses={data.dKualitasSoal}
          onUpdate={(no, next) =>
            onChange((prev) => ({
              ...prev,
              dKualitasSoal: { ...prev.dKualitasSoal, [no]: next },
              updatedAt: new Date().toISOString(),
            }))
          }
          onMarkAllScore={(score) =>
            onChange((prev) => {
              const updated = { ...prev.dKualitasSoal };
              D_KUALITAS_ITEMS.forEach((i) => {
                updated[i.no] = { ...(updated[i.no] ?? { catatan: '' }), score };
              });
              return { ...prev, dKualitasSoal: updated, updatedAt: new Date().toISOString() };
            })
          }
        />
      </section>

      {/* BAGIAN E: PENILAIAN DAN PENGOLAHAN HASIL */}
      <section>
        <SectionHeader
          id="bagian-e"
          code="E"
          title="Penilaian dan Pengolahan Hasil Asesmen"
          subtitle="Objektivitas koreksi, penskoran, pengolahan nilai, analisis butir soal, dan tindak lanjut remedial/pengayaan."
        />

        <ScaleTableEditor
          title="Indikator Penilaian & Pengolahan Hasil"
          items={E_PENILAIAN_ITEMS}
          responses={data.ePenilaian}
          onUpdate={(no, next) =>
            onChange((prev) => ({
              ...prev,
              ePenilaian: { ...prev.ePenilaian, [no]: next },
              updatedAt: new Date().toISOString(),
            }))
          }
          onMarkAllScore={(score) =>
            onChange((prev) => {
              const updated = { ...prev.ePenilaian };
              E_PENILAIAN_ITEMS.forEach((i) => {
                updated[i.no] = { ...(updated[i.no] ?? { catatan: '' }), score };
              });
              return { ...prev, ePenilaian: updated, updatedAt: new Date().toISOString() };
            })
          }
        />
      </section>

      {/* BAGIAN F: DAFTAR HADIR PESERTA */}
      <section>
        <SectionHeader
          id="bagian-f"
          code="F"
          title="Daftar Hadir Peserta Asesmen"
          subtitle="Pencatatan kehadiran sampel peserta atau ruang yang dipantau."
          rightSlot={
            <div className="text-xs font-semibold text-slate-700 tabular-nums">
              Total Hadir: {totalSiswaHadir} / {totalSiswaDiisi} siswa
            </div>
          }
        />

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Mata Pelajaran
              </label>
              <input
                type="text"
                value={data.daftarHadirMeta.mataPelajaran}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    daftarHadirMeta: { ...prev.daftarHadirMeta, mataPelajaran: e.target.value },
                    updatedAt: new Date().toISOString(),
                  }))
                }
                placeholder="Contoh: Bahasa Indonesia"
                className="w-full h-9 px-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1D4E7B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Kelas</label>
              <input
                type="text"
                value={data.daftarHadirMeta.kelas}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    daftarHadirMeta: { ...prev.daftarHadirMeta, kelas: e.target.value },
                    updatedAt: new Date().toISOString(),
                  }))
                }
                placeholder="Contoh: 6"
                className="w-full h-9 px-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1D4E7B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Ruang No.</label>
              <input
                type="text"
                value={data.daftarHadirMeta.ruangNo}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    daftarHadirMeta: { ...prev.daftarHadirMeta, ruangNo: e.target.value },
                    updatedAt: new Date().toISOString(),
                  }))
                }
                placeholder="Contoh: 01"
                className="w-full h-9 px-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1D4E7B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tanggal</label>
              <input
                type="date"
                value={data.daftarHadirMeta.tanggal}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    daftarHadirMeta: { ...prev.daftarHadirMeta, tanggal: e.target.value },
                    updatedAt: new Date().toISOString(),
                  }))
                }
                className="w-full h-9 px-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1D4E7B]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-3 text-center w-12">No.</th>
                  <th className="py-2.5 px-3 text-left min-w-[180px]">Nama Siswa</th>
                  <th className="py-2.5 px-2 text-center w-20">Kelas</th>
                  <th className="py-2.5 px-3 text-center w-44">Kehadiran</th>
                  <th className="py-2.5 px-3 text-left min-w-[160px]">Keterangan</th>
                  <th className="py-2.5 px-3 text-left w-28">Paraf</th>
                  <th className="py-2.5 px-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.daftarHadir.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/60">
                    <td className="py-2 px-3 text-center text-xs font-mono text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        value={row.namaSiswa}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            daftarHadir: prev.daftarHadir.map((r) =>
                              r.id === row.id ? { ...r, namaSiswa: e.target.value } : r
                            ),
                            updatedAt: new Date().toISOString(),
                          }))
                        }
                        placeholder="Nama lengkap siswa"
                        className="w-full h-9 px-2.5 text-sm border border-slate-300 rounded focus:outline-none focus:border-[#1D4E7B]"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        value={row.kelas}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            daftarHadir: prev.daftarHadir.map((r) =>
                              r.id === row.id ? { ...r, kelas: e.target.value } : r
                            ),
                            updatedAt: new Date().toISOString(),
                          }))
                        }
                        placeholder="Kls"
                        className="w-full h-9 px-2 text-center text-sm border border-slate-300 rounded focus:outline-none focus:border-[#1D4E7B]"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              daftarHadir: prev.daftarHadir.map((r) =>
                                r.id === row.id
                                  ? { ...r, status: r.status === 'hadir' ? null : 'hadir' }
                                  : r
                              ),
                              updatedAt: new Date().toISOString(),
                            }))
                          }
                          className={`flex-1 h-9 px-2 text-xs font-semibold rounded border cursor-pointer whitespace-nowrap ${
                            row.status === 'hadir'
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChange((prev) => ({
                              ...prev,
                              daftarHadir: prev.daftarHadir.map((r) =>
                                r.id === row.id
                                  ? {
                                      ...r,
                                      status: r.status === 'tidak_hadir' ? null : 'tidak_hadir',
                                    }
                                  : r
                              ),
                              updatedAt: new Date().toISOString(),
                            }))
                          }
                          className={`flex-1 h-9 px-2 text-xs font-semibold rounded border cursor-pointer whitespace-nowrap ${
                            row.status === 'tidak_hadir'
                              ? 'bg-red-700 text-white border-red-700'
                              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          Absen
                        </button>
                      </div>
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        value={row.keterangan}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            daftarHadir: prev.daftarHadir.map((r) =>
                              r.id === row.id ? { ...r, keterangan: e.target.value } : r
                            ),
                            updatedAt: new Date().toISOString(),
                          }))
                        }
                        placeholder="Keterangan"
                        className="w-full h-9 px-2.5 text-sm border border-slate-300 rounded focus:outline-none focus:border-[#1D4E7B]"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        value={row.paraf}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            daftarHadir: prev.daftarHadir.map((r) =>
                              r.id === row.id ? { ...r, paraf: e.target.value } : r
                            ),
                            updatedAt: new Date().toISOString(),
                          }))
                        }
                        placeholder="Paraf"
                        className="w-full h-9 px-2 text-center text-sm border border-slate-300 rounded focus:outline-none focus:border-[#1D4E7B]"
                      />
                    </td>
                    <td className="py-2 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => removeAttendanceRow(row.id)}
                        disabled={data.daftarHadir.length <= 1}
                        title="Hapus baris"
                        className="p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => addAttendanceRows(1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah 1 Baris
              </button>
              <button
                type="button"
                onClick={() => addAttendanceRows(5)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                Tambah 5 Baris
              </button>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              Menampilkan {data.daftarHadir.length} baris peserta
            </span>
          </div>
        </div>
      </section>

      {/* BAGIAN G: REKAPITULASI HASIL MONITORING */}
      <section>
        <SectionHeader
          id="bagian-g"
          code="G"
          title="Rekapitulasi Hasil Monitoring"
          subtitle="Dihitung otomatis secara real-time berdasarkan seluruh komponen penilaian yang telah diisi."
        />

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-[#1D4E7B] text-white text-xs">
                  <th className="py-3 px-3 text-center w-12">No.</th>
                  <th className="py-3 px-4 text-left">Komponen</th>
                  <th className="py-3 px-3 text-center w-24">Jumlah Item</th>
                  <th className="py-3 px-3 text-center w-24">Ya / Baik</th>
                  <th className="py-3 px-3 text-center w-28">Tidak / Kurang</th>
                  <th className="py-3 px-4 text-left w-44">Capaian</th>
                  <th className="py-3 px-4 text-left w-40">Kategori</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {recap.rows.map((row) => {
                  const pct = row.persentase !== null ? Math.round(row.persentase) : null;
                  let barColor = 'bg-slate-300';
                  let textColor = 'text-slate-500';
                  if (row.predikatKode === 'A') {
                    barColor = 'bg-emerald-600';
                    textColor = 'text-emerald-700';
                  } else if (row.predikatKode === 'B') {
                    barColor = 'bg-[#1D4E7B]';
                    textColor = 'text-[#1D4E7B]';
                  } else if (row.predikatKode === 'C') {
                    barColor = 'bg-amber-500';
                    textColor = 'text-amber-700';
                  } else if (row.predikatKode === 'D') {
                    barColor = 'bg-red-600';
                    textColor = 'text-red-700';
                  }

                  return (
                    <tr key={row.no} className="hover:bg-slate-50/70">
                      <td className="py-3 px-3 text-center font-mono text-xs text-slate-500 tabular-nums">
                        {row.no}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{row.komponen}</div>
                        <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {row.diisi}/{row.jumlahItem} item diisi
                          {row.type === 'scale' && row.diisi > 0
                            ? ` · Skor ${row.totalSkor}/${row.maxSkor}`
                            : ''}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-700">
                        {row.jumlahItem}
                      </td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-900">
                        {row.diisi > 0 ? row.ya : '—'}
                      </td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-900">
                        {row.diisi > 0 ? row.tidak : '—'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${barColor}`}
                              style={{ width: `${pct ?? 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono font-semibold text-slate-800 w-10 text-right tabular-nums">
                            {pct !== null ? `${pct}%` : '—'}
                          </span>
                        </div>
                      </td>
                      <td className={`py-3 px-4 text-xs font-semibold ${textColor}`}>
                        {row.persentase !== null ? row.keterangan : 'Belum diisi'}
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-slate-100 font-bold border-t-2 border-slate-300">
                  <td className="py-3.5 px-3"></td>
                  <td className="py-3.5 px-4 text-slate-900">TOTAL KESELURUHAN</td>
                  <td className="py-3.5 px-3 text-center font-mono tabular-nums">
                    {recap.totalItem}
                  </td>
                  <td className="py-3.5 px-3 text-center font-mono tabular-nums">
                    {recap.totalDiisi > 0 ? recap.totalYa : '—'}
                  </td>
                  <td className="py-3.5 px-3 text-center font-mono tabular-nums">
                    {recap.totalDiisi > 0 ? recap.totalTidak : '—'}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-900">
                    {recap.overallPersentase !== null
                      ? `${Math.round(recap.overallPersentase)}%`
                      : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-bold text-[#1D4E7B]">
                    {recap.overallPersentase !== null ? recap.overallKeterangan : 'Belum diisi'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 flex flex-wrap gap-x-5 gap-y-1">
            <span className="font-semibold text-slate-800">Kategori Penilaian:</span>
            <span>85% – 100% : Sangat Baik (A)</span>
            <span>70% – 84% : Baik (B)</span>
            <span>55% – 69% : Cukup (C)</span>
            <span>&lt; 55% : Kurang (D)</span>
          </div>
        </div>
      </section>

      {/* BAGIAN H: TEMUAN DAN REKOMENDASI */}
      <section>
        <SectionHeader
          id="bagian-h"
          code="H"
          title="Temuan dan Rekomendasi"
          subtitle="Catatan permasalahan yang ditemukan di lapangan serta rencana tindak lanjut."
          rightSlot={
            <button
              type="button"
              onClick={handleGenerateFindings}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1D4E7B] bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Buat Draf dari Hasil Isian
            </button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              H.1 Temuan / Permasalahan
            </label>
            <textarea
              rows={5}
              value={data.temuan}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  temuan: e.target.value,
                  updatedAt: new Date().toISOString(),
                }))
              }
              placeholder="Tuliskan temuan atau permasalahan yang ditemukan selama monitoring..."
              className="w-full p-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B] leading-relaxed"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              H.2 Rekomendasi / Tindak Lanjut
            </label>
            <textarea
              rows={5}
              value={data.rekomendasi}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  rekomendasi: e.target.value,
                  updatedAt: new Date().toISOString(),
                }))
              }
              placeholder="Tuliskan rekomendasi dan rencana tindak lanjut..."
              className="w-full p-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4E7B]/25 focus:border-[#1D4E7B] leading-relaxed"
            />
          </div>
        </div>
      </section>

      {/* BAGIAN I: PENGESAHAN */}
      <section>
        <SectionHeader
          id="bagian-i"
          code="I"
          title="Pengesahan"
          subtitle="Lokasi, tanggal pengesahan, dan identitas penandatangan dokumen resmi."
        />

        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Monitoring dilaksanakan di (Lokasi / Desa / Kec.)
              </label>
              <input
                type="text"
                value={data.identity.lokasiPengesahan}
                onChange={(e) => updateIdentity('lokasiPengesahan', e.target.value)}
                placeholder="Contoh: Sukajaya"
                className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1D4E7B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal Pengesahan
              </label>
              <input
                type="text"
                value={data.identity.tanggalPengesahan}
                onChange={(e) => updateIdentity('tanggalPengesahan', e.target.value)}
                placeholder="Contoh: 7 Desember 2026"
                className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1D4E7B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-md space-y-3">
              <div>
                <div className="text-xs font-semibold text-slate-500">Mengetahui,</div>
                <div className="text-sm font-bold text-slate-900">Kepala Sekolah</div>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={data.identity.namaKepalaSekolah}
                  onChange={(e) => updateIdentity('namaKepalaSekolah', e.target.value)}
                  className="w-full h-9 px-2.5 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:border-[#1D4E7B]"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">NIP</label>
                <input
                  type="text"
                  value={data.identity.nipKepalaSekolah}
                  onChange={(e) => updateIdentity('nipKepalaSekolah', e.target.value)}
                  className="w-full h-9 px-2.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-[#1D4E7B]"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-md space-y-3">
              <div>
                <div className="text-xs font-semibold text-slate-500">Diperiksa oleh,</div>
                <div className="text-sm font-bold text-slate-900">Pengawas Sekolah</div>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={data.identity.namaPengawas}
                  onChange={(e) => updateIdentity('namaPengawas', e.target.value)}
                  className="w-full h-9 px-2.5 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:border-[#1D4E7B]"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">NIP</label>
                <input
                  type="text"
                  value={data.identity.nipPengawas}
                  onChange={(e) => updateIdentity('nipPengawas', e.target.value)}
                  className="w-full h-9 px-2.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-[#1D4E7B]"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-md space-y-3">
              <div>
                <div className="text-xs font-semibold text-slate-500">Pelaksana Monitoring,</div>
                <div className="text-sm font-bold text-slate-900">Panitia / Guru</div>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={data.identity.namaPelaksana}
                  onChange={(e) => updateIdentity('namaPelaksana', e.target.value)}
                  placeholder="Nama Panitia / Guru"
                  className="w-full h-9 px-2.5 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:border-[#1D4E7B]"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">NIP</label>
                <input
                  type="text"
                  value={data.identity.nipPelaksana}
                  onChange={(e) => updateIdentity('nipPelaksana', e.target.value)}
                  placeholder="NIP (jika ada)"
                  className="w-full h-9 px-2.5 text-sm font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-[#1D4E7B]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
