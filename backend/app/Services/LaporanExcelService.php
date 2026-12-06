<?php

namespace App\Services;

use App\Models\Keluarga;
use Illuminate\Support\Collection;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\PageSetup;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LaporanExcelService
{
    private const WARNA_JUDUL_BG = '1E3A8A';
    private const WARNA_HEADER_BG = '1D4ED8';
    private const WARNA_GRUP_BG = 'DBEAFE';
    private const WARNA_SUBTOTAL_BG = 'EFF6FF';
    private const WARNA_ZEBRA_BG = 'F8FAFC';
    private const WARNA_BORDER = 'CBD5E1';

    private const DAFTAR_KELOMPOK_UMUR = [
        ['kode' => '0_11_bulan', 'rentang' => '0 - 11 bulan', 'kategori' => 'Bayi'],
        ['kode' => '12_59_bulan', 'rentang' => '12 - 59 bulan', 'kategori' => 'Balita'],
        ['kode' => '60_72_bulan', 'rentang' => '60 - 72 bulan', 'kategori' => 'Anak Pra-Sekolah'],
        ['kode' => '6_10_anak', 'rentang' => '> 6 thn - < 10 thn', 'kategori' => 'Anak'],
        ['kode' => '10_18_remaja', 'rentang' => '10 - 18 tahun', 'kategori' => 'Remaja'],
        ['kode' => '19_59_dewasa', 'rentang' => '19 - 59 tahun', 'kategori' => 'Dewasa'],
        ['kode' => '60_plus_lansia', 'rentang' => '> 60 tahun', 'kategori' => 'Lansia'],
    ];

    private const LABEL_JKN = [
        'semua_terdaftar' => 'Semua Anggota Terdaftar JKN',
        'sebagian_terdaftar' => 'Sebagian Terdaftar JKN',
        'belum_terdaftar' => 'Belum Terdaftar JKN',
    ];

    private const LABEL_HUBUNGAN = [
        'kepala_keluarga' => 'Kepala Keluarga',
        'istri' => 'Istri',
        'suami' => 'Suami',
        'anak' => 'Anak',
        'orang_tua' => 'Orang Tua',
        'lainnya' => 'Lainnya',
    ];

    private const LABEL_TEMPAT_LAHIR = [
        'rumah_sakit' => 'Rumah Sakit',
        'bidan' => 'Bidan',
        'dukun' => 'Dukun',
        'rumah_sendiri' => 'Rumah Sendiri',
    ];

    /**
     * Menghasilkan objek Spreadsheet terkelompok per desa beserta rekap dan detail anggota.
     *
     * @param  Collection<int, Keluarga>  $daftarKeluarga
     * @param  array<string, mixed>  $filterAktif
     */
    public function bangunWorkbook(Collection $daftarKeluarga, array $filterAktif = []): Spreadsheet
    {
        $grupDesa = $daftarKeluarga
            ->groupBy(fn (Keluarga $k) => trim((string) $k->desa_kelurahan) !== '' ? trim((string) $k->desa_kelurahan) : 'Tidak Diketahui')
            ->sortKeys(SORT_NATURAL | SORT_FLAG_CASE)
            ->map(function (Collection $items) {
                return $items->sortBy([
                    fn (Keluarga $a, Keluarga $b) => strcasecmp((string) $a->nama_posyandu, (string) $b->nama_posyandu),
                    fn (Keluarga $a, Keluarga $b) => strcasecmp((string) $a->nama_kepala_keluarga, (string) $b->nama_kepala_keluarga),
                ])->values();
            });

        $spreadsheet = new Spreadsheet();
        $spreadsheet->getProperties()
            ->setCreator('SAPA KELUARGA Puskesmas')
            ->setTitle('Laporan Pendataan Keluarga & Jiwa Per Desa')
            ->setSubject('Rekapitulasi Pendataan Keluarga Terkelompok per Desa');

        $spreadsheet->getDefaultStyle()->getFont()
            ->setName('Calibri')
            ->setSize(10);

        $ketFilter = $this->formatKeteranganFilter($filterAktif);

        $sheetRekap = $spreadsheet->getActiveSheet();
        $this->isiSheetRekapDesa($sheetRekap, $grupDesa, $ketFilter);

        $sheetKk = $spreadsheet->createSheet();
        $this->isiSheetDetailKkPerDesa($sheetKk, $grupDesa, $ketFilter);

        $sheetAnggota = $spreadsheet->createSheet();
        $this->isiSheetAnggotaPerDesa($sheetAnggota, $grupDesa, $ketFilter);

        $sheetBumil = $spreadsheet->createSheet();
        $this->isiSheetIbuHamil($sheetBumil, $grupDesa, $ketFilter);

        $sheetBalita = $spreadsheet->createSheet();
        $this->isiSheetBalita($sheetBalita, $grupDesa, $ketFilter);

        $sheetUmur = $spreadsheet->createSheet();
        $this->isiSheetKelompokUmur($sheetUmur, $grupDesa, $ketFilter);

        $spreadsheet->setActiveSheetIndex(0);

        return $spreadsheet;
    }

    /**
     * Mengalirkan file .xlsx siap unduh ke browser petugas Puskesmas.
     *
     * @param  Collection<int, Keluarga>  $daftarKeluarga
     * @param  array<string, mixed>  $filterAktif
     */
    public function streamDownload(Collection $daftarKeluarga, array $filterAktif = []): StreamedResponse
    {
        $spreadsheet = $this->bangunWorkbook($daftarKeluarga, $filterAktif);
        $writer = new Xlsx($spreadsheet);
        $namaFile = 'laporan-keluarga-per-desa-'.now()->format('Ymd-His').'.xlsx';

        return response()->streamDownload(function () use ($writer, $spreadsheet) {
            $writer->save('php://output');
            $spreadsheet->disconnectWorksheets();
        }, $namaFile, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }

    /**
     * Sheet 1: Ringkasan jumlah KK, jumlah jiwa, jenis kelamin & kelompok rentan per desa.
     *
     * @param  Collection<string, Collection<int, Keluarga>>  $grupDesa
     */
    private function isiSheetRekapDesa(Worksheet $sheet, Collection $grupDesa, string $ketFilter): void
    {
        $sheet->setTitle('Rekap Per Desa');
        $kolomAkhir = 'K';

        $this->terapkanJudulSheet(
            $sheet,
            'LAPORAN REKAPITULASI DATA KELUARGA & JIWA PER DESA',
            "Dicetak: ".now()->format('d/m/Y H:i')." | Jumlah Desa: {$grupDesa->count()} | Filter: {$ketFilter}",
            $kolomAkhir
        );

        $headers = [
            'No',
            'Desa / Kelurahan',
            'Kecamatan',
            'Kabupaten / Kota',
            'Jumlah KK',
            'Jumlah Jiwa',
            'Laki-laki (L)',
            'Perempuan (P)',
            'Balita',
            'Ibu Hamil',
            'Lansia',
        ];
        $this->terapkanHeaderTabel($sheet, 4, $headers);

        $barisMulai = 5;
        $baris = $barisMulai;
        $nomor = 1;

        foreach ($grupDesa as $namaDesa => $keluargaDesa) {
            $statistik = $this->hitungStatistikDesa($keluargaDesa);
            $samplePertama = $keluargaDesa->first();

            $sheet->setCellValue("A{$baris}", $nomor);
            $sheet->setCellValue("B{$baris}", $namaDesa);
            $sheet->setCellValue("C{$baris}", $samplePertama?->kecamatan ?? '-');
            $sheet->setCellValue("D{$baris}", $samplePertama?->kabupaten_kota ?? '-');
            $sheet->setCellValue("E{$baris}", $statistik['jumlah_kk']);
            $sheet->setCellValue("F{$baris}", $statistik['jumlah_jiwa']);
            $sheet->setCellValue("G{$baris}", $statistik['laki_laki']);
            $sheet->setCellValue("H{$baris}", $statistik['perempuan']);
            $sheet->setCellValue("I{$baris}", $statistik['balita']);
            $sheet->setCellValue("J{$baris}", $statistik['ibu_hamil']);
            $sheet->setCellValue("K{$baris}", $statistik['lansia']);

            $this->styleBarisData($sheet, "A{$baris}:{$kolomAkhir}{$baris}", $nomor % 2 === 0);
            $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
            $sheet->getStyle("E{$baris}:{$kolomAkhir}{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $sheet->getStyle("E{$baris}:{$kolomAkhir}{$baris}")->getNumberFormat()->setFormatCode('#,##0');
            $sheet->getRowDimension($baris)->setRowHeight(21);

            $nomor++;
            $baris++;
        }

        if ($grupDesa->isEmpty()) {
            $sheet->mergeCells("A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->setCellValue("A{$baris}", 'Belum ada data keluarga yang sesuai filter.');
            $this->styleBarisData($sheet, "A{$baris}:{$kolomAkhir}{$baris}", false);
            $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
            $baris++;
        } else {
            $barisAkhirData = $baris - 1;
            $sheet->mergeCells("A{$baris}:D{$baris}");
            $sheet->setCellValue("A{$baris}", 'TOTAL KESELURUHAN');
            for ($colIdx = 5; $colIdx <= 11; $colIdx++) {
                $col = Coordinate::stringFromColumnIndex($colIdx);
                $sheet->setCellValue("{$col}{$baris}", "=SUM({$col}{$barisMulai}:{$col}{$barisAkhirData})");
            }
            $this->terapkanStyleTotal($sheet, "A{$baris}:{$kolomAkhir}{$baris}", true);
            $sheet->getStyle("E{$baris}:{$kolomAkhir}{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $sheet->getStyle("E{$baris}:{$kolomAkhir}{$baris}")->getNumberFormat()->setFormatCode('#,##0');
            $sheet->setAutoFilter("A4:{$kolomAkhir}{$barisAkhirData}");
        }

        $this->aturLebarKolom($sheet, [
            'A' => 6,
            'B' => 24,
            'C' => 20,
            'D' => 24,
            'E' => 12,
            'F' => 13,
            'G' => 14,
            'H' => 14,
            'I' => 11,
            'J' => 12,
            'K' => 11,
        ]);

        $this->siapkanHalamanCetak($sheet, 'A5');
    }

    /**
     * Sheet 2: Detail seluruh Kepala Keluarga dikelompokkan rapi per Desa/Kelurahan beserta subtotalnya.
     *
     * @param  Collection<string, Collection<int, Keluarga>>  $grupDesa
     */
    private function isiSheetDetailKkPerDesa(Worksheet $sheet, Collection $grupDesa, string $ketFilter): void
    {
        $sheet->setTitle('Data KK Per Desa');
        $kolomAkhir = 'R';

        $this->terapkanJudulSheet(
            $sheet,
            'LAPORAN DETAIL DATA KEPALA KELUARGA TERKELOMPOK PER DESA',
            "Dikelompokkan berdasarkan Desa/Kelurahan | Dicetak: ".now()->format('d/m/Y H:i')." | Filter: {$ketFilter}",
            $kolomAkhir
        );

        $headers = [
            'No',
            'Nomor KK',
            'No. Urut',
            'Nama Posyandu',
            'Nama Kepala Keluarga',
            'JK KK',
            'Umur KK',
            'No. HP',
            'Alamat Lengkap',
            'RT/RW',
            'Dusun / Lingkungan',
            'Kecamatan',
            'Jumlah Jiwa',
            'Laki-laki (L)',
            'Perempuan (P)',
            'Kepemilikan JKN',
            'No. BPJS KK',
            'Tgl Pendataan',
        ];
        $this->terapkanHeaderTabel($sheet, 4, $headers);

        $baris = 5;
        $barisSubtotal = [];
        $totalKkSemua = 0;

        foreach ($grupDesa as $namaDesa => $keluargaDesa) {
            $stat = $this->hitungStatistikDesa($keluargaDesa);
            $contoh = $keluargaDesa->first();
            $wilayah = trim(collect([$contoh?->kecamatan ? 'Kec. '.$contoh->kecamatan : null, $contoh?->kabupaten_kota])->filter()->implode(', '));

            $sheet->mergeCells("A{$baris}:{$kolomAkhir}{$baris}");
            $judulGrup = "DESA / KELURAHAN: {$namaDesa}"
                .($wilayah !== '' ? " ({$wilayah})" : '')
                ." — {$stat['jumlah_kk']} KK | {$stat['jumlah_jiwa']} Jiwa (L: {$stat['laki_laki']}, P: {$stat['perempuan']})";
            $sheet->setCellValue("A{$baris}", $judulGrup);
            $this->terapkanStyleHeaderGrup($sheet, "A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->getRowDimension($baris)->setRowHeight(24);
            $baris++;

            $barisAwalGrup = $baris;
            $nomorDalamDesa = 1;

            foreach ($keluargaDesa as $item) {
                $anggota = $item->anggotaKeluarga ?? collect();
                $jmlJiwa = $anggota->count();
                $jmlLaki = $anggota->where('jenis_kelamin', 'L')->count();
                $jmlPerempuan = $anggota->where('jenis_kelamin', 'P')->count();

                $sheet->setCellValue("A{$baris}", $nomorDalamDesa);
                $sheet->setCellValueExplicit("B{$baris}", (string) $item->nomor_kk, DataType::TYPE_STRING);
                $sheet->setCellValueExplicit("C{$baris}", (string) ($item->no_urut ?? '-'), DataType::TYPE_STRING);
                $sheet->setCellValue("D{$baris}", $item->nama_posyandu ?: '-');
                $sheet->setCellValue("E{$baris}", $item->nama_kepala_keluarga);
                $sheet->setCellValue("F{$baris}", $item->jenis_kelamin_kepala ?? '-');
                $sheet->setCellValue("G{$baris}", $item->umur_kepala !== null ? (int) $item->umur_kepala : '-');
                $sheet->setCellValueExplicit("H{$baris}", (string) ($item->no_hp_keluarga ?: '-'), DataType::TYPE_STRING);
                $sheet->setCellValue("I{$baris}", $item->alamat_lengkap);
                $sheet->setCellValueExplicit("J{$baris}", "{$item->rt}/{$item->rw}", DataType::TYPE_STRING);
                $sheet->setCellValue("K{$baris}", $item->dusun_lingkungan ?: '-');
                $sheet->setCellValue("L{$baris}", $item->kecamatan ?: '-');
                $sheet->setCellValue("M{$baris}", $jmlJiwa);
                $sheet->setCellValue("N{$baris}", $jmlLaki);
                $sheet->setCellValue("O{$baris}", $jmlPerempuan);
                $sheet->setCellValue("P{$baris}", self::LABEL_JKN[$item->kepemilikan_jkn] ?? $item->kepemilikan_jkn);
                $sheet->setCellValueExplicit("Q{$baris}", (string) ($item->nomor_bpjs_kepala ?: '-'), DataType::TYPE_STRING);
                $sheet->setCellValue("R{$baris}", $item->tanggal_pendataan?->format('d/m/Y') ?? '-');

                $this->styleBarisData($sheet, "A{$baris}:{$kolomAkhir}{$baris}", $nomorDalamDesa % 2 === 0);
                $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                $sheet->getStyle("F{$baris}:G{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                $sheet->getStyle("J{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                $sheet->getStyle("R{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                $sheet->getStyle("M{$baris}:O{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
                $sheet->getStyle("M{$baris}:O{$baris}")->getNumberFormat()->setFormatCode('#,##0');
                $sheet->getStyle("I{$baris}")->getAlignment()->setWrapText(true);
                $sheet->getRowDimension($baris)->setOutlineLevel(1)->setVisible(true);
                $sheet->getRowDimension($baris)->setRowHeight(21);

                $nomorDalamDesa++;
                $baris++;
            }

            $barisAkhirGrup = $baris - 1;
            $sheet->mergeCells("A{$baris}:L{$baris}");
            $sheet->setCellValue("A{$baris}", "Subtotal Desa {$namaDesa} ({$stat['jumlah_kk']} KK)");
            $sheet->setCellValue("M{$baris}", "=SUM(M{$barisAwalGrup}:M{$barisAkhirGrup})");
            $sheet->setCellValue("N{$baris}", "=SUM(N{$barisAwalGrup}:N{$barisAkhirGrup})");
            $sheet->setCellValue("O{$baris}", "=SUM(O{$barisAwalGrup}:O{$barisAkhirGrup})");
            $this->terapkanStyleTotal($sheet, "A{$baris}:{$kolomAkhir}{$baris}", false);
            $sheet->getStyle("M{$baris}:O{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $sheet->getStyle("M{$baris}:O{$baris}")->getNumberFormat()->setFormatCode('#,##0');

            $barisSubtotal[] = $baris;
            $totalKkSemua += $stat['jumlah_kk'];
            $baris += 2;
        }

        if ($grupDesa->isEmpty()) {
            $sheet->mergeCells("A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->setCellValue("A{$baris}", 'Belum ada data kepala keluarga.');
            $this->styleBarisData($sheet, "A{$baris}:{$kolomAkhir}{$baris}", false);
            $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        } else {
            $sheet->mergeCells("A{$baris}:L{$baris}");
            $sheet->setCellValue("A{$baris}", "GRAND TOTAL SELURUH DESA ({$totalKkSemua} KK)");
            foreach (['M', 'N', 'O'] as $col) {
                $ref = implode(',', array_map(fn (int $r) => "{$col}{$r}", $barisSubtotal));
                $sheet->setCellValue("{$col}{$baris}", "=SUM({$ref})");
            }
            $this->terapkanStyleTotal($sheet, "A{$baris}:{$kolomAkhir}{$baris}", true);
            $sheet->getStyle("M{$baris}:O{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $sheet->getStyle("M{$baris}:O{$baris}")->getNumberFormat()->setFormatCode('#,##0');
        }

        $sheet->setShowSummaryBelow(true);

        $this->aturLebarKolom($sheet, [
            'A' => 6,
            'B' => 19,
            'C' => 10,
            'D' => 23,
            'E' => 24,
            'F' => 7,
            'G' => 9,
            'H' => 15,
            'I' => 30,
            'J' => 10,
            'K' => 18,
            'L' => 18,
            'M' => 12,
            'N' => 13,
            'O' => 14,
            'P' => 23,
            'Q' => 18,
            'R' => 14,
        ]);

        $this->siapkanHalamanCetak($sheet, 'A5');
    }

    /**
     * Sheet 3: Rincian Anggota Keluarga (jiwa & jenis kelamin) dikelompokkan per Desa/Kelurahan.
     *
     * @param  Collection<string, Collection<int, Keluarga>>  $grupDesa
     */
    private function isiSheetAnggotaPerDesa(Worksheet $sheet, Collection $grupDesa, string $ketFilter): void
    {
        $sheet->setTitle('Anggota Per Desa');
        $kolomAkhir = 'M';

        $this->terapkanJudulSheet(
            $sheet,
            'LAPORAN RINCIAN ANGGOTA KELUARGA (JIWA) TERKELOMPOK PER DESA',
            "Dicetak: ".now()->format('d/m/Y H:i')." | Filter: {$ketFilter}",
            $kolomAkhir
        );

        $headers = [
            'No',
            'Nomor KK',
            'Nama Posyandu',
            'Nama Kepala Keluarga',
            'Nama Anggota',
            'NIK',
            'Hubungan Keluarga',
            'JK',
            'Tgl Lahir',
            'Usia (Th)',
            'Laki-laki',
            'Perempuan',
            'No. BPJS / Status',
        ];
        $this->terapkanHeaderTabel($sheet, 4, $headers);

        $baris = 5;
        $barisSubtotal = [];
        $totalJiwaSemua = 0;

        foreach ($grupDesa as $namaDesa => $keluargaDesa) {
            $stat = $this->hitungStatistikDesa($keluargaDesa);

            $sheet->mergeCells("A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->setCellValue(
                "A{$baris}",
                "DESA / KELURAHAN: {$namaDesa} — {$stat['jumlah_jiwa']} Jiwa (Laki-laki: {$stat['laki_laki']}, Perempuan: {$stat['perempuan']})"
            );
            $this->terapkanStyleHeaderGrup($sheet, "A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->getRowDimension($baris)->setRowHeight(24);
            $baris++;

            $barisAwalGrup = $baris;
            $nomorDalamDesa = 1;

            foreach ($keluargaDesa as $keluarga) {
                foreach ($keluarga->anggotaKeluarga ?? [] as $anggota) {
                    $statusKhusus = collect([
                        $anggota->status_balita ? 'Balita' : null,
                        $anggota->status_hamil ? 'Bumil' : null,
                        $anggota->status_lansia ? 'Lansia' : null,
                        $anggota->kepemilikan_bpjs ? ($anggota->nomor_bpjs ?: 'BPJS Aktif') : null,
                    ])->filter()->implode(' | ');

                    $sheet->setCellValue("A{$baris}", $nomorDalamDesa);
                    $sheet->setCellValueExplicit("B{$baris}", (string) $keluarga->nomor_kk, DataType::TYPE_STRING);
                    $sheet->setCellValue("C{$baris}", $keluarga->nama_posyandu ?: '-');
                    $sheet->setCellValue("D{$baris}", $keluarga->nama_kepala_keluarga);
                    $sheet->setCellValue("E{$baris}", $anggota->nama_lengkap);
                    $sheet->setCellValueExplicit("F{$baris}", (string) ($anggota->nik ?: '-'), DataType::TYPE_STRING);
                    $sheet->setCellValue("G{$baris}", self::LABEL_HUBUNGAN[$anggota->hubungan_keluarga] ?? $anggota->hubungan_keluarga);
                    $sheet->setCellValue("H{$baris}", $anggota->jenis_kelamin);
                    $sheet->setCellValue("I{$baris}", $anggota->tanggal_lahir?->format('d/m/Y') ?? '-');
                    $sheet->setCellValue("J{$baris}", $anggota->usia_tahun !== null ? (int) $anggota->usia_tahun : '-');
                    $sheet->setCellValue("K{$baris}", $anggota->jenis_kelamin === 'L' ? 1 : 0);
                    $sheet->setCellValue("L{$baris}", $anggota->jenis_kelamin === 'P' ? 1 : 0);
                    $sheet->setCellValueExplicit("M{$baris}", $statusKhusus !== '' ? $statusKhusus : '-', DataType::TYPE_STRING);

                    $this->styleBarisData($sheet, "A{$baris}:{$kolomAkhir}{$baris}", $nomorDalamDesa % 2 === 0);
                    $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                    $sheet->getStyle("H{$baris}:J{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                    $sheet->getStyle("K{$baris}:L{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
                    $sheet->getStyle("K{$baris}:L{$baris}")->getNumberFormat()->setFormatCode('#,##0');
                    $sheet->getRowDimension($baris)->setOutlineLevel(1)->setVisible(true);
                    $sheet->getRowDimension($baris)->setRowHeight(20);

                    $nomorDalamDesa++;
                    $baris++;
                }
            }

            $barisAkhirGrup = $baris - 1;
            $sheet->mergeCells("A{$baris}:J{$baris}");
            $sheet->setCellValue("A{$baris}", "Subtotal Jiwa Desa {$namaDesa} ({$stat['jumlah_jiwa']} Jiwa)");
            if ($barisAkhirGrup >= $barisAwalGrup) {
                $sheet->setCellValue("K{$baris}", "=SUM(K{$barisAwalGrup}:K{$barisAkhirGrup})");
                $sheet->setCellValue("L{$baris}", "=SUM(L{$barisAwalGrup}:L{$barisAkhirGrup})");
            } else {
                $sheet->setCellValue("K{$baris}", 0);
                $sheet->setCellValue("L{$baris}", 0);
            }
            $this->terapkanStyleTotal($sheet, "A{$baris}:{$kolomAkhir}{$baris}", false);
            $sheet->getStyle("K{$baris}:L{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $sheet->getStyle("K{$baris}:L{$baris}")->getNumberFormat()->setFormatCode('#,##0');

            $barisSubtotal[] = $baris;
            $totalJiwaSemua += $stat['jumlah_jiwa'];
            $baris += 2;
        }

        if ($grupDesa->isEmpty()) {
            $sheet->mergeCells("A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->setCellValue("A{$baris}", 'Belum ada data anggota keluarga.');
            $this->styleBarisData($sheet, "A{$baris}:{$kolomAkhir}{$baris}", false);
            $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        } else {
            $sheet->mergeCells("A{$baris}:J{$baris}");
            $sheet->setCellValue("A{$baris}", "GRAND TOTAL SELURUH DESA ({$totalJiwaSemua} Jiwa)");
            foreach (['K', 'L'] as $col) {
                $ref = implode(',', array_map(fn (int $r) => "{$col}{$r}", $barisSubtotal));
                $sheet->setCellValue("{$col}{$baris}", "=SUM({$ref})");
            }
            $this->terapkanStyleTotal($sheet, "A{$baris}:{$kolomAkhir}{$baris}", true);
            $sheet->getStyle("K{$baris}:L{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $sheet->getStyle("K{$baris}:L{$baris}")->getNumberFormat()->setFormatCode('#,##0');
        }

        $sheet->setShowSummaryBelow(true);

        $this->aturLebarKolom($sheet, [
            'A' => 6,
            'B' => 19,
            'C' => 23,
            'D' => 23,
            'E' => 23,
            'F' => 19,
            'G' => 17,
            'H' => 6,
            'I' => 12,
            'J' => 10,
            'K' => 11,
            'L' => 12,
            'M' => 25,
        ]);

        $this->siapkanHalamanCetak($sheet, 'A5');
    }

    /**
     * Sheet 4: Daftar Ibu Hamil dikelompokkan per Desa/Kelurahan beserta data kehamilan SMD.
     *
     * @param  Collection<string, Collection<int, Keluarga>>  $grupDesa
     */
    private function isiSheetIbuHamil(Worksheet $sheet, Collection $grupDesa, string $ketFilter): void
    {
        $this->isiSheetKelompokSasaran($sheet, $grupDesa, $ketFilter, [
            'tabTitle' => 'Data Ibu Hamil',
            'judul' => 'LAPORAN DATA IBU HAMIL TERKELOMPOK PER DESA',
            'headers' => [
                'No',
                'Nomor KK',
                'Nama Posyandu',
                'Nama Kepala Keluarga',
                'Nama Ibu Hamil',
                'NIK',
                'Tgl Lahir',
                'Usia (Th)',
                'No. HP Keluarga',
                'Alamat & RT/RW',
                'No. BPJS',
                'Rencana Bersalin',
                'Periksa >= 6x',
                'Konsumsi TTD',
                'Gangguan Kehamilan',
            ],
            'lebarKolom' => [
                'A' => 6,
                'B' => 19,
                'C' => 22,
                'D' => 22,
                'E' => 23,
                'F' => 19,
                'G' => 12,
                'H' => 10,
                'I' => 15,
                'J' => 28,
                'K' => 18,
                'L' => 17,
                'M' => 13,
                'N' => 13,
                'O' => 24,
            ],
            'kolomTeks' => ['B', 'F', 'I', 'K'],
            'kolomTengah' => ['A', 'G', 'H', 'M', 'N'],
            'pesanKosong' => 'Belum ada data ibu hamil pada filter terpilih.',
            'saring' => fn ($anggota) => (bool) $anggota->status_hamil,
            'formatHeaderGrup' => fn (string $desa, Collection $daftar) => "DESA / KELURAHAN: {$desa} — {$daftar->count()} Ibu Hamil",
            'formatSubtotal' => fn (string $desa, Collection $daftar) => "Subtotal Ibu Hamil Desa {$desa}: {$daftar->count()} Orang",
            'formatGrandTotal' => fn (Collection $semua) => "GRAND TOTAL IBU HAMIL SELURUH DESA: {$semua->count()} Orang",
            'petakanBaris' => function (int $no, Keluarga $k, $a) {
                $smd = $k->kuesionerSmd;
                $gangguan = $this->formatYaTidak($smd?->b6_gangguan_kehamilan);
                if ($smd?->b6_gangguan_kehamilan === 'ya' && ! empty($smd->b6_gangguan_kehamilan_ket)) {
                    $gangguan .= ' ('.$smd->b6_gangguan_kehamilan_ket.')';
                }

                return [
                    $no,
                    (string) $k->nomor_kk,
                    $k->nama_posyandu ?: '-',
                    $k->nama_kepala_keluarga,
                    $a->nama_lengkap,
                    (string) ($a->nik ?: '-'),
                    $a->tanggal_lahir?->format('d/m/Y') ?? '-',
                    $a->usia_tahun !== null ? (int) $a->usia_tahun : '-',
                    (string) ($k->no_hp_keluarga ?: '-'),
                    "{$k->alamat_lengkap}, RT {$k->rt}/RW {$k->rw}",
                    (string) ($a->kepemilikan_bpjs ? ($a->nomor_bpjs ?: 'BPJS Aktif') : '-'),
                    self::LABEL_TEMPAT_LAHIR[$smd?->b2_rencana_tempat_melahirkan ?? ''] ?? '-',
                    $this->formatYaTidak($smd?->b3_periksa_kehamilan_6_kali),
                    $this->formatYaTidak($smd?->b5_konsumsi_ttd),
                    $gangguan,
                ];
            },
        ]);
    }

    /**
     * Sheet 5: Daftar Balita (< 5 tahun) dikelompokkan per Desa/Kelurahan beserta imunisasi & gizi.
     *
     * @param  Collection<string, Collection<int, Keluarga>>  $grupDesa
     */
    private function isiSheetBalita(Worksheet $sheet, Collection $grupDesa, string $ketFilter): void
    {
        $this->isiSheetKelompokSasaran($sheet, $grupDesa, $ketFilter, [
            'tabTitle' => 'Data Balita',
            'judul' => 'LAPORAN DATA BALITA TERKELOMPOK PER DESA',
            'headers' => [
                'No',
                'Nomor KK',
                'Nama Posyandu',
                'Nama Kepala Keluarga',
                'Nama Balita',
                'NIK',
                'JK',
                'Tgl Lahir',
                'Usia (Th/Bln/Hr)',
                'Alamat & RT/RW',
                'No. BPJS',
                'Imunisasi',
                'Timbang >= 8x',
                'Gizi Kurang/BGM',
                'ASI Eksklusif',
                'Vitamin A',
            ],
            'lebarKolom' => [
                'A' => 6,
                'B' => 19,
                'C' => 22,
                'D' => 22,
                'E' => 23,
                'F' => 19,
                'G' => 6,
                'H' => 12,
                'I' => 23,
                'J' => 28,
                'K' => 18,
                'L' => 20,
                'M' => 14,
                'N' => 20,
                'O' => 14,
                'P' => 12,
            ],
            'kolomTeks' => ['B', 'F', 'K'],
            'kolomTengah' => ['A', 'G', 'H', 'M', 'O', 'P'],
            'pesanKosong' => 'Belum ada data balita pada filter terpilih.',
            'saring' => fn ($anggota) => (bool) $anggota->status_balita || ($anggota->usia_tahun !== null && $anggota->usia_tahun < 5),
            'formatHeaderGrup' => function (string $desa, Collection $daftar) {
                $l = $daftar->where('anggota.jenis_kelamin', 'L')->count();
                $p = $daftar->where('anggota.jenis_kelamin', 'P')->count();

                return "DESA / KELURAHAN: {$desa} — {$daftar->count()} Balita (L: {$l}, P: {$p})";
            },
            'formatSubtotal' => function (string $desa, Collection $daftar) {
                $l = $daftar->where('anggota.jenis_kelamin', 'L')->count();
                $p = $daftar->where('anggota.jenis_kelamin', 'P')->count();

                return "Subtotal Balita Desa {$desa}: {$daftar->count()} Balita (L: {$l}, P: {$p})";
            },
            'formatGrandTotal' => function (Collection $semua) {
                $l = $semua->where('anggota.jenis_kelamin', 'L')->count();
                $p = $semua->where('anggota.jenis_kelamin', 'P')->count();

                return "GRAND TOTAL BALITA SELURUH DESA: {$semua->count()} Balita (L: {$l}, P: {$p})";
            },
            'petakanBaris' => function (int $no, Keluarga $k, $a) {
                $smd = $k->kuesionerSmd;
                $gizi = $this->formatYaTidak($smd?->b11_balita_gizi_kurang);
                if ($smd?->b11_balita_gizi_kurang === 'ya' && ! empty($smd->b11_tindakan)) {
                    $gizi .= ' ('.$smd->b11_tindakan.')';
                }

                $vitA = match ($smd?->b14_vitamin_a) {
                    'sudah' => 'Sudah',
                    'belum' => 'Belum',
                    default => '-',
                };

                return [
                    $no,
                    (string) $k->nomor_kk,
                    $k->nama_posyandu ?: '-',
                    $k->nama_kepala_keluarga,
                    $a->nama_lengkap,
                    (string) ($a->nik ?: '-'),
                    $a->jenis_kelamin,
                    $a->tanggal_lahir?->format('d/m/Y') ?? '-',
                    $a->usia_lengkap ?: '-',
                    "{$k->alamat_lengkap}, RT {$k->rt}/RW {$k->rw}",
                    (string) ($a->kepemilikan_bpjs ? ($a->nomor_bpjs ?: 'BPJS Aktif') : '-'),
                    $a->status_vaksin_imunisasi ?: $this->formatYaTidak($smd?->b8_imunisasi_lengkap_atas_10_bln),
                    $this->formatYaTidak($smd?->b10_timbang_posyandu_8_kali),
                    $gizi,
                    $this->formatYaTidak($smd?->b12_asi_eksklusif),
                    $vitA,
                ];
            },
        ]);
    }

    /**
     * Helper bersama untuk menyusun sheet kelompok sasaran (Ibu Hamil / Balita) terkelompok per desa.
     *
     * @param  Collection<string, Collection<int, Keluarga>>  $grupDesa
     * @param  array<string, mixed>  $konfig
     */
    private function isiSheetKelompokSasaran(Worksheet $sheet, Collection $grupDesa, string $ketFilter, array $konfig): void
    {
        $sheet->setTitle($konfig['tabTitle']);
        $kolomAkhir = Coordinate::stringFromColumnIndex(count($konfig['headers']));

        $this->terapkanJudulSheet(
            $sheet,
            $konfig['judul'],
            "Dikelompokkan berdasarkan Desa/Kelurahan | Dicetak: ".now()->format('d/m/Y H:i')." | Filter: {$ketFilter}",
            $kolomAkhir
        );
        $this->terapkanHeaderTabel($sheet, 4, $konfig['headers']);

        $semuaEntri = collect();
        $baris = 5;

        foreach ($grupDesa as $namaDesa => $keluargaDesa) {
            $entriDesa = collect();
            foreach ($keluargaDesa as $keluarga) {
                foreach ($keluarga->anggotaKeluarga ?? [] as $anggota) {
                    if (($konfig['saring'])($anggota)) {
                        $entriDesa->push(['keluarga' => $keluarga, 'anggota' => $anggota]);
                    }
                }
            }

            if ($entriDesa->isEmpty()) {
                continue;
            }

            $semuaEntri = $semuaEntri->concat($entriDesa);

            $sheet->mergeCells("A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->setCellValue("A{$baris}", ($konfig['formatHeaderGrup'])($namaDesa, $entriDesa));
            $this->terapkanStyleHeaderGrup($sheet, "A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->getRowDimension($baris)->setRowHeight(24);
            $baris++;

            $nomor = 1;
            foreach ($entriDesa as $entri) {
                $nilaiBaris = ($konfig['petakanBaris'])($nomor, $entri['keluarga'], $entri['anggota']);
                foreach ($nilaiBaris as $idx => $nilai) {
                    $col = Coordinate::stringFromColumnIndex($idx + 1);
                    if (in_array($col, $konfig['kolomTeks'], true)) {
                        $sheet->setCellValueExplicit("{$col}{$baris}", (string) $nilai, DataType::TYPE_STRING);
                    } else {
                        $sheet->setCellValue("{$col}{$baris}", $nilai);
                    }
                }

                $this->styleBarisData($sheet, "A{$baris}:{$kolomAkhir}{$baris}", $nomor % 2 === 0);
                foreach ($konfig['kolomTengah'] as $colTengah) {
                    $sheet->getStyle("{$colTengah}{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                }
                $sheet->getStyle("J{$baris}")->getAlignment()->setWrapText(true);
                $sheet->getRowDimension($baris)->setOutlineLevel(1)->setVisible(true);
                $sheet->getRowDimension($baris)->setRowHeight(21);

                $nomor++;
                $baris++;
            }

            $sheet->mergeCells("A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->setCellValue("A{$baris}", ($konfig['formatSubtotal'])($namaDesa, $entriDesa));
            $this->terapkanStyleTotal($sheet, "A{$baris}:{$kolomAkhir}{$baris}", false);
            $baris += 2;
        }

        if ($semuaEntri->isEmpty()) {
            $sheet->mergeCells("A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->setCellValue("A{$baris}", $konfig['pesanKosong']);
            $this->styleBarisData($sheet, "A{$baris}:{$kolomAkhir}{$baris}", false);
            $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        } else {
            $sheet->mergeCells("A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->setCellValue("A{$baris}", ($konfig['formatGrandTotal'])($semuaEntri));
            $this->terapkanStyleTotal($sheet, "A{$baris}:{$kolomAkhir}{$baris}", true);
        }

        $sheet->setShowSummaryBelow(true);
        $this->aturLebarKolom($sheet, $konfig['lebarKolom']);
        $this->siapkanHalamanCetak($sheet, 'A5');
    }

    /**
     * Sheet 6: Pengelompokan umur penduduk per Desa/Kelurahan sesuai 7 kategori usia resmi.
     *
     * @param  Collection<string, Collection<int, Keluarga>>  $grupDesa
     */
    private function isiSheetKelompokUmur(Worksheet $sheet, Collection $grupDesa, string $ketFilter): void
    {
        $sheet->setTitle('Kelompok Umur');
        $kolomAkhir = 'F';

        $this->terapkanJudulSheet(
            $sheet,
            'LAPORAN PENGELOMPOKAN UMUR PENDUDUK TERKELOMPOK PER DESA',
            "Rentang Usia: 0-11 bln, 12-59 bln, 60-72 bln, >6-<10 thn, 10-18 thn, 19-59 thn, >60 thn | Dicetak: ".now()->format('d/m/Y H:i')." | Filter: {$ketFilter}",
            $kolomAkhir
        );

        $headers = [
            'No',
            'Kelompok Umur',
            'Kategori',
            'Laki-laki (L)',
            'Perempuan (P)',
            'Total Jiwa',
        ];
        $this->terapkanHeaderTabel($sheet, 4, $headers);

        $baris = 5;
        $barisPerKelompok = [];
        foreach (self::DAFTAR_KELOMPOK_UMUR as $k) {
            $barisPerKelompok[$k['kode']] = [];
        }

        foreach ($grupDesa as $namaDesa => $keluargaDesa) {
            $hitungan = [];
            foreach (self::DAFTAR_KELOMPOK_UMUR as $k) {
                $hitungan[$k['kode']] = ['L' => 0, 'P' => 0];
            }

            $totalLDesa = 0;
            $totalPDesa = 0;

            foreach ($keluargaDesa as $keluarga) {
                foreach ($keluarga->anggotaKeluarga ?? [] as $anggota) {
                    $kode = $anggota->kelompokUmur();
                    if ($kode === null || ! isset($hitungan[$kode])) {
                        continue;
                    }
                    $jk = $anggota->jenis_kelamin === 'L' ? 'L' : 'P';
                    $hitungan[$kode][$jk]++;
                    if ($jk === 'L') {
                        $totalLDesa++;
                    } else {
                        $totalPDesa++;
                    }
                }
            }

            $totalDesa = $totalLDesa + $totalPDesa;

            $sheet->mergeCells("A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->setCellValue(
                "A{$baris}",
                "DESA / KELURAHAN: {$namaDesa} — {$totalDesa} Jiwa (Laki-laki: {$totalLDesa}, Perempuan: {$totalPDesa})"
            );
            $this->terapkanStyleHeaderGrup($sheet, "A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->getRowDimension($baris)->setRowHeight(24);
            $baris++;

            $barisAwal = $baris;
            $barisAkhir = $baris + count(self::DAFTAR_KELOMPOK_UMUR) - 1;
            $barisSubtotal = $barisAkhir + 1;

            foreach (self::DAFTAR_KELOMPOK_UMUR as $idx => $kelompok) {
                $kode = $kelompok['kode'];
                $nomor = $idx + 1;

                $sheet->setCellValue("A{$baris}", $nomor);
                $sheet->setCellValue("B{$baris}", $kelompok['rentang']);
                $sheet->setCellValue("C{$baris}", $kelompok['kategori']);
                $sheet->setCellValue("D{$baris}", $hitungan[$kode]['L']);
                $sheet->setCellValue("E{$baris}", $hitungan[$kode]['P']);
                $sheet->setCellValue("F{$baris}", "=D{$baris}+E{$baris}");

                $this->styleBarisData($sheet, "A{$baris}:{$kolomAkhir}{$baris}", $nomor % 2 === 0);
                $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                $sheet->getStyle("D{$baris}:F{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
                $sheet->getStyle("D{$baris}:F{$baris}")->getNumberFormat()->setFormatCode('#,##0');
                $sheet->getRowDimension($baris)->setOutlineLevel(1)->setVisible(true);
                $sheet->getRowDimension($baris)->setRowHeight(20);

                $barisPerKelompok[$kode][] = $baris;
                $baris++;
            }

            $sheet->mergeCells("A{$barisSubtotal}:C{$barisSubtotal}");
            $sheet->setCellValue("A{$barisSubtotal}", "Subtotal Desa {$namaDesa}");
            $sheet->setCellValue("D{$barisSubtotal}", "=SUM(D{$barisAwal}:D{$barisAkhir})");
            $sheet->setCellValue("E{$barisSubtotal}", "=SUM(E{$barisAwal}:E{$barisAkhir})");
            $sheet->setCellValue("F{$barisSubtotal}", "=SUM(F{$barisAwal}:F{$barisAkhir})");
            $this->terapkanStyleTotal($sheet, "A{$barisSubtotal}:{$kolomAkhir}{$barisSubtotal}", false);
            $sheet->getStyle("D{$barisSubtotal}:F{$barisSubtotal}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $sheet->getStyle("D{$barisSubtotal}:F{$barisSubtotal}")->getNumberFormat()->setFormatCode('#,##0');

            $baris = $barisSubtotal + 2;
        }

        if ($grupDesa->isEmpty()) {
            $sheet->mergeCells("A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->setCellValue("A{$baris}", 'Belum ada data penduduk untuk pengelompokan umur.');
            $this->styleBarisData($sheet, "A{$baris}:{$kolomAkhir}{$baris}", false);
            $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        } else {
            $sheet->mergeCells("A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->setCellValue("A{$baris}", 'REKAPITULASI TOTAL SELURUH DESA MENURUT KELOMPOK UMUR');
            $this->terapkanStyleHeaderGrup($sheet, "A{$baris}:{$kolomAkhir}{$baris}");
            $sheet->getRowDimension($baris)->setRowHeight(24);
            $baris++;

            $barisRekapAwal = $baris;
            $barisRekapAkhir = $baris + count(self::DAFTAR_KELOMPOK_UMUR) - 1;
            $barisGrandTotal = $barisRekapAkhir + 1;

            foreach (self::DAFTAR_KELOMPOK_UMUR as $idx => $kelompok) {
                $kode = $kelompok['kode'];
                $nomor = $idx + 1;
                $daftarRef = $barisPerKelompok[$kode];
                $refL = implode(',', array_map(fn (int $r) => "D{$r}", $daftarRef));
                $refP = implode(',', array_map(fn (int $r) => "E{$r}", $daftarRef));

                $sheet->setCellValue("A{$baris}", $nomor);
                $sheet->setCellValue("B{$baris}", $kelompok['rentang']);
                $sheet->setCellValue("C{$baris}", $kelompok['kategori']);
                $sheet->setCellValue("D{$baris}", $refL !== '' ? "=SUM({$refL})" : 0);
                $sheet->setCellValue("E{$baris}", $refP !== '' ? "=SUM({$refP})" : 0);
                $sheet->setCellValue("F{$baris}", "=D{$baris}+E{$baris}");

                $this->styleBarisData($sheet, "A{$baris}:{$kolomAkhir}{$baris}", $nomor % 2 === 0);
                $sheet->getStyle("A{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                $sheet->getStyle("D{$baris}:F{$baris}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
                $sheet->getStyle("D{$baris}:F{$baris}")->getNumberFormat()->setFormatCode('#,##0');
                $sheet->getRowDimension($baris)->setRowHeight(20);
                $baris++;
            }

            $sheet->mergeCells("A{$barisGrandTotal}:C{$barisGrandTotal}");
            $sheet->setCellValue("A{$barisGrandTotal}", 'GRAND TOTAL PENDUDUK SELURUH DESA');
            $sheet->setCellValue("D{$barisGrandTotal}", "=SUM(D{$barisRekapAwal}:D{$barisRekapAkhir})");
            $sheet->setCellValue("E{$barisGrandTotal}", "=SUM(E{$barisRekapAwal}:E{$barisRekapAkhir})");
            $sheet->setCellValue("F{$barisGrandTotal}", "=SUM(F{$barisRekapAwal}:F{$barisRekapAkhir})");
            $this->terapkanStyleTotal($sheet, "A{$barisGrandTotal}:{$kolomAkhir}{$barisGrandTotal}", true);
            $sheet->getStyle("D{$barisGrandTotal}:F{$barisGrandTotal}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            $sheet->getStyle("D{$barisGrandTotal}:F{$barisGrandTotal}")->getNumberFormat()->setFormatCode('#,##0');
        }

        $sheet->setShowSummaryBelow(true);
        $this->aturLebarKolom($sheet, [
            'A' => 6,
            'B' => 24,
            'C' => 20,
            'D' => 15,
            'E' => 15,
            'F' => 14,
        ]);
        $this->siapkanHalamanCetak($sheet, 'A5');
    }

    private function formatYaTidak(?string $nilai): string
    {
        return match ($nilai) {
            'ya' => 'Ya',
            'tidak' => 'Tidak',
            default => '-',
        };
    }

    /**
     * Menghitung statistik agregat desa dari koleksi Keluarga beserta relasi anggotanya.
     *
     * @param  Collection<int, Keluarga>  $keluargaDesa
     * @return array<string, int>
     */
    private function hitungStatistikDesa(Collection $keluargaDesa): array
    {
        $anggotaSemua = $keluargaDesa->flatMap(fn (Keluarga $k) => $k->anggotaKeluarga ?? collect());

        return [
            'jumlah_kk' => $keluargaDesa->count(),
            'jumlah_jiwa' => $anggotaSemua->count(),
            'laki_laki' => $anggotaSemua->where('jenis_kelamin', 'L')->count(),
            'perempuan' => $anggotaSemua->where('jenis_kelamin', 'P')->count(),
            'balita' => $anggotaSemua->where('status_balita', true)->count(),
            'ibu_hamil' => $anggotaSemua->where('status_hamil', true)->count(),
            'lansia' => $anggotaSemua->where('status_lansia', true)->count(),
        ];
    }

    /**
     * Menerapkan blok judul & subjudul di baris 1 dan 2 setiap sheet.
     */
    private function terapkanJudulSheet(Worksheet $sheet, string $judul, string $subjudul, string $kolomAkhir): void
    {
        $sheet->mergeCells("A1:{$kolomAkhir}1");
        $sheet->setCellValue('A1', $judul);
        $sheet->getStyle("A1:{$kolomAkhir}1")->applyFromArray([
            'font' => ['bold' => true, 'size' => 13, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => self::WARNA_JUDUL_BG]],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_LEFT, 'vertical' => Alignment::VERTICAL_CENTER, 'indent' => 1],
        ]);
        $sheet->getRowDimension(1)->setRowHeight(30);

        $sheet->mergeCells("A2:{$kolomAkhir}2");
        $sheet->setCellValue('A2', $subjudul);
        $sheet->getStyle("A2:{$kolomAkhir}2")->applyFromArray([
            'font' => ['italic' => true, 'size' => 9.5, 'color' => ['rgb' => '1E3A8A']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => self::WARNA_SUBTOTAL_BG]],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_LEFT, 'vertical' => Alignment::VERTICAL_CENTER, 'indent' => 1],
        ]);
        $sheet->getRowDimension(2)->setRowHeight(20);
        $sheet->getRowDimension(3)->setRowHeight(8);
    }

    /**
     * Menulis dan memformat baris header kolom tabel.
     *
     * @param  array<int, string>  $headers
     */
    private function terapkanHeaderTabel(Worksheet $sheet, int $baris, array $headers): void
    {
        foreach ($headers as $idx => $label) {
            $col = Coordinate::stringFromColumnIndex($idx + 1);
            $sheet->setCellValue("{$col}{$baris}", $label);
        }

        $kolomAkhir = Coordinate::stringFromColumnIndex(count($headers));
        $sheet->getStyle("A{$baris}:{$kolomAkhir}{$baris}")->applyFromArray([
            'font' => ['bold' => true, 'size' => 10, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => self::WARNA_HEADER_BG]],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_CENTER,
                'vertical' => Alignment::VERTICAL_CENTER,
                'wrapText' => true,
            ],
            'borders' => [
                'allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => '1E40AF']],
            ],
        ]);
        $sheet->getRowDimension($baris)->setRowHeight(28);
    }

    private function terapkanStyleHeaderGrup(Worksheet $sheet, string $range): void
    {
        $sheet->getStyle($range)->applyFromArray([
            'font' => ['bold' => true, 'size' => 10.5, 'color' => ['rgb' => self::WARNA_JUDUL_BG]],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => self::WARNA_GRUP_BG]],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_LEFT, 'vertical' => Alignment::VERTICAL_CENTER, 'indent' => 1],
            'borders' => [
                'allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => '93C5FD']],
            ],
        ]);
    }

    private function styleBarisData(Worksheet $sheet, string $range, bool $zebra): void
    {
        $style = [
            'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
            'borders' => [
                'allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => self::WARNA_BORDER]],
            ],
        ];
        if ($zebra) {
            $style['fill'] = ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => self::WARNA_ZEBRA_BG]];
        }
        $sheet->getStyle($range)->applyFromArray($style);
    }

    private function terapkanStyleTotal(Worksheet $sheet, string $range, bool $grandTotal): void
    {
        $sheet->getStyle($range)->applyFromArray([
            'font' => ['bold' => true, 'size' => $grandTotal ? 10.5 : 10, 'color' => ['rgb' => self::WARNA_JUDUL_BG]],
            'fill' => [
                'fillType' => Fill::FILL_SOLID,
                'startColor' => ['rgb' => $grandTotal ? self::WARNA_GRUP_BG : self::WARNA_SUBTOTAL_BG],
            ],
            'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
            'borders' => [
                'allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => '93C5FD']],
                'bottom' => [
                    'borderStyle' => $grandTotal ? Border::BORDER_DOUBLE : Border::BORDER_MEDIUM,
                    'color' => ['rgb' => self::WARNA_JUDUL_BG],
                ],
            ],
        ]);
        $baris = (int) preg_replace('/^.*?(\d+).*$/', '$1', $range);
        $sheet->getRowDimension($baris)->setRowHeight($grandTotal ? 24 : 22);
    }

    /**
     * @param  array<string, int|float>  $lebarKolom
     */
    private function aturLebarKolom(Worksheet $sheet, array $lebarKolom): void
    {
        foreach ($lebarKolom as $col => $width) {
            $sheet->getColumnDimension($col)->setWidth($width);
        }
    }

    private function siapkanHalamanCetak(Worksheet $sheet, string $freezeCell): void
    {
        $sheet->freezePane($freezeCell);
        $sheet->getPageSetup()
            ->setOrientation(PageSetup::ORIENTATION_LANDSCAPE)
            ->setPaperSize(PageSetup::PAPERSIZE_A4)
            ->setFitToWidth(1)
            ->setFitToHeight(0);
    }

    /**
     * @param  array<string, mixed>  $filter
     */
    private function formatKeteranganFilter(array $filter): string
    {
        $bagian = [];
        if (! empty($filter['desa_kelurahan'])) {
            $bagian[] = 'Desa: '.$filter['desa_kelurahan'];
        }
        if (! empty($filter['cari'])) {
            $bagian[] = 'Cari: "'.$filter['cari'].'"';
        }
        if (! empty($filter['id_kader'])) {
            $bagian[] = 'Kader #'.$filter['id_kader'];
        }

        return $bagian ? implode(' | ', $bagian) : 'Semua Data';
    }
}
