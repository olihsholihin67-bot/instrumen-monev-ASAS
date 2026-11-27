import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  FileText,
  PenLine,
  Printer,
  RotateCcw,
  Upload,
  Wand2,
} from 'lucide-react';
import { FormSections } from './components/FormSections';
import { OfficialPrintView } from './components/OfficialPrintView';
import {
  calculateRecap,
  createInitialMonevData,
  createSampleMonevData,
} from './data/monevSchema';
import { MonevDocumentData } from './types/monev';
import { downloadMonevPdf } from './utils/exportPdf';

const STORAGE_KEY = 'monev_asas_document_v1';

type WorkspaceMode = 'form' | 'preview';

function loadInitialData(): MonevDocumentData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialMonevData();
    const parsed = JSON.parse(raw) as MonevDocumentData;
    if (!parsed || !parsed.identity || !parsed.peserta) {
      return createInitialMonevData();
    }
    return parsed;
  } catch {
    return createInitialMonevData();
  }
}

export default function App() {
  const [data, setData] = useState<MonevDocumentData>(() => loadInitialData());
  const [mode, setMode] = useState<WorkspaceMode>('form');
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [lastPdfDownload, setLastPdfDownload] = useState<{
    fileName: string;
    downloadUrl: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [data]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const recap = calculateRecap(data);
  const progressPct =
    recap.totalItem > 0 ? Math.round((recap.totalDiisi / recap.totalItem) * 100) : 0;

  const jumpToSection = (sectionId: string) => {
    if (mode !== 'form') {
      setMode('form');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      if (lastPdfDownload?.downloadUrl) {
        URL.revokeObjectURL(lastPdfDownload.downloadUrl);
      }
      const result = downloadMonevPdf(data);
      setLastPdfDownload(result);
      setNotice(`PDF siap: "${result.fileName}".`);
    } catch {
      setNotice('Gagal membuat file PDF. Silakan coba lagi.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeSchool = (data.identity.namaSekolah || 'sekolah')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_');
    a.href = url;
    a.download = `monev_asas_${safeSchool}_${data.identity.semester.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('Berkas cadangan JSON berhasil diunduh.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as MonevDocumentData;
        if (!parsed.identity || !parsed.peserta || !parsed.c1Administrasi) {
          setNotice('Format file JSON tidak sesuai struktur instrumen Monev ASAS.');
          return;
        }
        setData(parsed);
        setNotice('Data instrumen berhasil dimuat dari file JSON.');
      } catch {
        setNotice('Gagal membaca file JSON. Pastikan format file valid.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleLoadSample = () => {
    setData(createSampleMonevData());
    setConfirmReset(false);
    setNotice('Contoh pengisian lengkap berhasil dimuat.');
  };

  const handleConfirmReset = () => {
    setData(createInitialMonevData());
    setConfirmReset(false);
    setNotice('Instrumen dikembalikan ke formulir kosong awal.');
  };

  const navSections = [
    { id: 'bagian-a', code: 'A', label: 'Identitas' },
    { id: 'bagian-b', code: 'B', label: 'Peserta & Sistem' },
    { id: 'bagian-c', code: 'C', label: 'Persiapan & Pelaksanaan' },
    { id: 'bagian-d', code: 'D', label: 'Kualitas Soal' },
    { id: 'bagian-e', code: 'E', label: 'Penilaian Hasil' },
    { id: 'bagian-f', code: 'F', label: 'Daftar Hadir' },
    { id: 'bagian-g', code: 'G', label: 'Rekapitulasi' },
    { id: 'bagian-h', code: 'H', label: 'Temuan & Rekomendasi' },
    { id: 'bagian-i', code: 'I', label: 'Pengesahan' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* TOP BAR (Strict 3-Zone Contract) */}
      <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-[#1D4E7B] whitespace-nowrap shrink-0"
          >
            Instrumen Monev ASAS
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => jumpToSection('bagian-a')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Identitas
            </button>
            <button
              type="button"
              onClick={() => jumpToSection('bagian-b')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Peserta
            </button>
            <button
              type="button"
              onClick={() => jumpToSection('bagian-c')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Instrumen
            </button>
            <button
              type="button"
              onClick={() => jumpToSection('bagian-g')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Rekapitulasi
            </button>
            <button
              type="button"
              onClick={() => jumpToSection('bagian-i')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Pengesahan
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1D4E7B] rounded-lg hover:bg-[#163C5F] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{isGeneratingPdf ? 'Menyimpan PDF...' : 'Simpan PDF'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* WORKSPACE BODY (Hidden on Print) */}
      <div className="no-print max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
        {/* Workspace Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{data.identity.namaSekolah || 'Sekolah'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">NPSN {data.identity.npsn || '—'}</span>
            <span aria-hidden="true">·</span>
            <span>Semester {data.identity.semester} {data.identity.tahunAjaran}</span>
            {notice && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-emerald-700">{notice}</span>
              </>
            )}
            {lastPdfDownload && (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href={lastPdfDownload.downloadUrl}
                  download={lastPdfDownload.fileName}
                  className="font-semibold text-[#1D4E7B] underline underline-offset-2 hover:text-[#163C5F]"
                >
                  Unduh File PDF
                </a>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setMode('form')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'form'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pengisian Instrumen</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('preview')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'preview'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pratinjau Dokumen A4</span>
            </button>
          </div>
        </div>

        {/* Two-Column Workspace */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left Sidebar */}
          <aside className="w-full lg:w-[260px] shrink-0 lg:sticky lg:top-24 space-y-5">
            {/* Progress & Recap Summary */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-slate-600">Kelengkapan Isian</span>
                <span className="text-xs font-mono font-bold text-slate-900 tabular-nums">
                  {recap.totalDiisi}/{recap.totalItem} ({progressPct}%)
                </span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1D4E7B] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Capaian Sementara</span>
                <span className="font-semibold text-[#1D4E7B] tabular-nums">
                  {recap.overallPersentase !== null
                    ? `${Math.round(recap.overallPersentase)}% · ${recap.overallKeterangan}`
                    : 'Belum dinilai'}
                </span>
              </div>
            </div>

            {/* Section Navigator */}
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <div className="px-2 pb-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Daftar Bagian
              </div>
              <div className="space-y-0.5">
                {navSections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => jumpToSection(sec.id)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 text-left text-xs font-medium text-slate-700 rounded-md hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <span className="font-mono text-[11px] font-bold text-[#1D4E7B] w-4 shrink-0">
                      {sec.code}.
                    </span>
                    <span className="truncate">{sec.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Utility Controls */}
            <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
              <div className="px-1 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Pengelolaan Data
              </div>

              <button
                type="button"
                onClick={handleLoadSample}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5 text-[#1D4E7B]" aria-hidden="true" />
                <span>Isi Contoh Lengkap</span>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Ekspor Backup (.json)</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Impor Backup (.json)</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                className="hidden"
              />

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-700 bg-white border border-slate-200 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Formulir</span>
                </button>
              ) : (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-md space-y-2">
                  <p className="text-[11px] font-medium text-red-800">
                    Kosongkan semua isian monitoring?
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleConfirmReset}
                      className="flex-1 py-1.5 text-[11px] font-semibold text-white bg-red-700 rounded hover:bg-red-800 cursor-pointer"
                    >
                      Ya, Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="flex-1 py-1.5 text-[11px] font-semibold text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}

              <p className="px-1 pt-1 text-[11px] text-slate-400 leading-snug">
                Perubahan tersimpan otomatis di peramban perangkat ini.
              </p>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0">
            {mode === 'form' ? (
              <FormSections data={data} onChange={setData} />
            ) : (
              <div className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-600">
                    Pratinjau dokumen cetak 6 halaman (ukuran A4). Klik tombol cetak untuk
                    menyimpan sebagai PDF atau mencetak langsung.
                  </p>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1D4E7B] rounded-md hover:bg-[#163C5F] cursor-pointer whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Cetak Dokumen</span>
                  </button>
                </div>
                <OfficialPrintView data={data} />
              </div>
            )}
          </main>
        </div>
      </div>

      {/* PRINT-ONLY CONTAINER (Always reflects latest state when user clicks Print from any mode) */}
      <div className="hidden print-only-container">
        <OfficialPrintView data={data} />
      </div>
    </div>
  );
}
