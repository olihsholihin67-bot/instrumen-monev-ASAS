export type SemesterType = 'Ganjil' | 'Genap';

export type YesNoAnswer = 'ya' | 'tidak' | null;

export type ScaleScore = 1 | 2 | 3 | 4 | null;

export type ExamSystemType = 'cbt' | 'kertas' | 'blended' | null;

export interface MonevIdentity {
  semester: SemesterType;
  tahunAjaran: string;
  namaSekolah: string;
  npsn: string;
  alamatSekolah: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  namaPengawas: string;
  nipPengawas: string;
  namaPelaksana: string;
  nipPelaksana: string;
  tanggalMonitoring: string;
  waktuMonitoring: string;
  jenjangKelas: string;
  lokasiPengesahan: string;
  tanggalPengesahan: string;
}

export interface ClassCountEntry {
  kelas: number;
  terdaftarL: string;
  terdaftarP: string;
  hadirL: string;
  hadirP: string;
  tidakHadirL: string;
  tidakHadirP: string;
}

export interface YesNoResponse {
  answer: YesNoAnswer;
  catatan: string;
}

export interface ScaleResponse {
  score: ScaleScore;
  catatan: string;
}

export interface AttendanceRow {
  id: string;
  namaSiswa: string;
  kelas: string;
  status: 'hadir' | 'tidak_hadir' | null;
  keterangan: string;
  paraf: string;
}

export interface AttendanceMeta {
  mataPelajaran: string;
  kelas: string;
  ruangNo: string;
  tanggal: string;
}

export interface MonevDocumentData {
  identity: MonevIdentity;
  peserta: ClassCountEntry[];
  sistemUjian: ExamSystemType;
  c1Administrasi: Record<number, YesNoResponse>;
  c2KesiapanTeknis: Record<number, YesNoResponse>;
  p1Pengawasan: Record<number, YesNoResponse>;
  p2Ketertiban: Record<number, YesNoResponse>;
  dKualitasSoal: Record<number, ScaleResponse>;
  ePenilaian: Record<number, ScaleResponse>;
  daftarHadirMeta: AttendanceMeta;
  daftarHadir: AttendanceRow[];
  temuan: string;
  rekomendasi: string;
  updatedAt: string;
}

export interface QuestionItem {
  no: number;
  label: string;
}

export interface RecapRow {
  no: number;
  komponen: string;
  jumlahItem: number;
  diisi: number;
  ya: number;
  tidak: number;
  persentase: number | null;
  keterangan: string;
  predikatKode: 'A' | 'B' | 'C' | 'D' | '-';
  type: 'binary' | 'scale';
  totalSkor?: number;
  maxSkor?: number;
}

export interface RecapSummary {
  rows: RecapRow[];
  totalItem: number;
  totalDiisi: number;
  totalYa: number;
  totalTidak: number;
  overallPersentase: number | null;
  overallKeterangan: string;
  overallKode: 'A' | 'B' | 'C' | 'D' | '-';
}
