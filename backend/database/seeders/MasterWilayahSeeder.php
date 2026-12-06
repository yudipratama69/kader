<?php

namespace Database\Seeders;

use App\Models\MasterWilayah;
use Illuminate\Database\Seeder;

class MasterWilayahSeeder extends Seeder
{
    /**
     * Peta hierarki wilayah Jawa Barat: Kabupaten/Kota -> Kecamatan -> Desa/Kelurahan (atau daftar desa).
     * Khusus wilayah Puskesmas Sukahaji dan seeder bawaan menggunakan daftar dusun/blok eksplisit.
     */
    private static function petaHierarki(): array
    {
        return [
            'Kabupaten Majalengka' => [
                'Sukahaji' => [
                    'Sukahaji' => ['Dusun Krajan', 'Blok Manis', 'Blok Pahing', 'Blok Pon', 'Blok Wage'],
                    'Babakanmanjeti' => ['Dusun Babakanmanjeti', 'Dusun Sukamulya', 'Blok Timur', 'Blok Barat'],
                    'Candrajaya' => ['Dusun Candrajaya', 'Blok Wage', 'Blok Kulon'],
                    'Cikalong' => ['Dusun Cikalong', 'Blok Pon', 'Blok Wetan'],
                    'Cikeusik' => ['Dusun Cikeusik', 'Blok Kaliwon', 'Blok Kidul'],
                    'Cikoneng' => ['Dusun Cikoneng Wetan', 'Dusun Cikoneng Kulon', 'Blok Tengah'],
                    'Ciomas' => ['Dusun Ciomas', 'Dusun Mekar', 'Blok Sari'],
                    'Jayi' => ['Dusun Jayi', 'Dusun Kidul', 'Dusun Lor'],
                    'Nanggewer' => ['Dusun Nanggewer', 'Dusun Lor', 'Blok Tengah'],
                    'Padahanten' => ['Dusun Padahanten', 'Dusun Babakan', 'Blok Girang'],
                    'Palabuan' => ['Dusun Palabuan', 'Dusun Tengah', 'Blok Hilir'],
                    'Salagedang' => ['Dusun Salagedang', 'Dusun Babakan Salagedang', 'Blok Barat'],
                    'Tanjungsari' => ['Dusun Tanjungsari', 'Dusun Sari', 'Blok Timur'],
                ],
                'Cigasong' => ['Baribis', 'Batujaya', 'Cicenang', 'Cigasong', 'Karayunan', 'Kawunghilir', 'Kutamanggu', 'Simpeureum', 'Tajur', 'Tenjolayar'],
                'Majalengka' => ['Babakan Jawa', 'Cibodas', 'Cicurug', 'Cijati', 'Cikasarung', 'Kawunggirang', 'Kulur', 'Majalengka Kulon', 'Majalengka Wetan', 'Munjul', 'Sidamukti', 'Sindangkasih', 'Tarikolot', 'Tonjong'],
                'Sindang' => ['Bayureja', 'Garawastu', 'Gunungkuning', 'Indrakila', 'Pasirayu', 'Sangkanhurip', 'Sindang'],
                'Rajagaluh' => ['Babakankareo', 'Cipinang', 'Cisetu', 'Kumbung', 'Pajajar', 'Payung', 'Rajagaluh', 'Rajagaluh Kidul', 'Rajagaluh Lor', 'Sadomas', 'Sindangpano', 'Singawada', 'Teja'],
                'Sindangwangi' => ['Balagedog', 'Bantaragung', 'Buahkapas', 'Jerukleueut', 'Lengkong Kulon', 'Lengkong Wetan', 'Leuwilaja', 'Padaherang', 'Sindangwangi', 'Ujungberung'],
                'Panyingkiran' => ['Bantrangsana', 'Bonang', 'Cijurey', 'Jatipamor', 'Jatiserang', 'Karyamukti', 'Leuwiseeng', 'Panyingkiran', 'Pasirmuncang'],
                'Kadipaten' => ['Babakan Anyar', 'Cipaku', 'Heuleut', 'Kadipaten', 'Karangsambung', 'Liangjulang', 'Pagandon'],
                'Jatiwangi' => ['Andir', 'Burujul Kulon', 'Burujul Wetan', 'Cibentar', 'Cibolerang', 'Cicadas', 'Jatisura', 'Jatiwangi', 'Leuweunggede', 'Loji', 'Mekarsari', 'Pinangraja', 'Sukaraja Kulon', 'Sukaraja Wetan', 'Surawangi', 'Sutawangi'],
                'Kasokandel' => ['Gandasari', 'Girimukti', 'Gunungsari', 'Jatimulya', 'Jatisawit', 'Kasokandel', 'Leuwikidang', 'Ranji Kulon', 'Ranji Wetan', 'Wanajaya'],
                'Maja' => ['Anggrawati', 'Banjaran', 'Cengal', 'Cicalung', 'Cieurih', 'Cihaur', 'Cipicung', 'Kartabasuki', 'Maja Selatan', 'Maja Utara', 'Malongpong', 'Nunuk Baru', 'Pageraji', 'Paniis', 'Pasanggrahan', 'Sindangkerta', 'Tegalsari', 'Wanahayu'],
                'Argapura' => ['Argalingga', 'Argamukti', 'Cibunut', 'Cikaracak', 'Gunungwangi', 'Haurseah', 'Heubeulisuk', 'Mekarwangi', 'Sadasari', 'Sagara', 'Sukadana', 'Sukasari Kaler', 'Sukasari Kidul', 'Tejamulya'],
                'Banjaran' => ['Banjaran', 'Cimeong', 'Darmalarang', 'Genteng', 'Girimulya', 'Hegarmanah', 'Kagok', 'Kareo', 'Panyindangan', 'Sangiang', 'Sindangpala', 'Sunia', 'Suniabaru'],
                'Bantarujeg' => ['Babakansari', 'Bantarujeg', 'Cikidang', 'Cimangguhilir', 'Cinambo', 'Cipeundeuy', 'Gununglarang', 'Haurgeulis', 'Salawangi', 'Silihwangi', 'Sindanghurip', 'Sukamenak', 'Wadowetan'],
                'Cikijing' => ['Bagjasari', 'Banjaransari', 'Cidulang', 'Cikijing', 'Cilancang', 'Cipulus', 'Cisoka', 'Jagasari', 'Kancana', 'Kasturi', 'Sindang', 'Sindangpanji', 'Sukamukti', 'Sukasari', 'Sunalari'],
                'Cingambul' => ['Cidadap', 'Cikondang', 'Cimanggugirang', 'Cingambul', 'Cintaasih', 'Ciranjeng', 'Kondangmekar', 'Maniis', 'Muktisari', 'Nagarakembang', 'Rawa', 'Sedaraja', 'Wangkelang'],
                'Talaga' => ['Argasari', 'Campaga', 'Cibeureum', 'Cicanir', 'Cikeusal', 'Ganeas', 'Gunungmanik', 'Jatipamor', 'Kertarahayu', 'Lampuyang', 'Margamukti', 'Mekarharja', 'Mekarraharja', 'Salado', 'Sukaperna', 'Talaga Kulon', 'Talaga Wetan'],
                'Dawuan' => ['Balida', 'Baturuyuk', 'Dawuan', 'Gandu', 'Genteng', 'Karanganyar', 'Mandapa', 'Pasirmalati', 'Salawana', 'Sinarjati'],
                'Jatitujuh' => ['Babajurang', 'Biyawak', 'Jatitengah', 'Jatitujuh', 'Jatiserang', 'Pangkalanpari', 'Panongan', 'Pasirmalang', 'Pilangsari', 'Randegan Kulon', 'Randegan Wetan', 'Sumber Kulon', 'Sumber Wetan'],
                'Kertajati' => ['Babakan', 'Bantarjati', 'Kertajati', 'Kertasari', 'Kertawinangun', 'Mekarjaya', 'Mekarmulya', 'Pakubeureum', 'Palasah', 'Pasiripis', 'Sahbandar', 'Sukakerta', 'Sukamulya'],
                'Lemahsugih' => ['Bangbayang', 'Borogojol', 'Cigaleuh', 'Cikalong', 'Cipulus', 'Cisalak', 'Dayeuhwangi', 'Kalapadua', 'Kepuh', 'Lemahputih', 'Lemahsugih', 'Margajaya', 'Mekarmulya', 'Padarek', 'Sadawangi', 'Setiawargi', 'Sinargalih', 'Sukajadi'],
                'Leuwimunding' => ['Ciparay', 'Heuleut', 'Karangasem', 'Lame', 'Leuwikujang', 'Leuwimunding', 'Mindi', 'Mirat', 'Nanggerang', 'Parungjaya', 'Patuanan', 'Rajawangi', 'Tanjungsari'],
                'Ligung' => ['Ampel', 'Bantrangsana', 'Beusi', 'Buntu', 'Cibogor', 'Gandasari', 'Kedungkancana', 'Kertasari', 'Kodasari', 'Leuwiliang Baru', 'Ligung', 'Ligung Lor', 'Majasari', 'Sukawera', 'Tegalaren', 'Werasari'],
                'Malausma' => ['Bantaragung', 'Buninagara', 'Cimuncang', 'Girimukti', 'Jagasari', 'Kramat', 'Lebakwangi', 'Malausma', 'Mekarmulya', 'Sukasari', 'Werasari'],
                'Palasah' => ['Bantarwaru', 'Cisambeng', 'Enggalwangi', 'Karangsambung', 'Majasuka', 'Palasah', 'Pasir', 'Sindanghaji', 'Sindangwasa', 'Taraju', 'Trajaya', 'Waringin', 'Weragati'],
                'Sumberjaya' => ['Banjaran', 'Bongas Kulon', 'Bongas Wetan', 'Cidenok', 'Garawangi', 'Gelok Mulya', 'Lojikobong', 'Paningkiran', 'Panjalin Kidul', 'Panjalin Lor', 'Parapatan', 'Sepat', 'Sumberjaya'],
            ],
            'Kabupaten Bandung' => [
                'Sukamaju' => [
                    'Sukamaju' => ['Dusun Tengah', 'Dusun Barat'],
                    'Mekarjaya' => ['Dusun Timur', 'Dusun Selatan'],
                ],
                'Soreang' => ['Cingcin', 'Karamatmulya', 'Pamekaran', 'Panyirapan', 'Parungserab', 'Sadu', 'Sekarwangi', 'Soreang', 'Sukajadi', 'Sukanagara'],
                'Baleendah' => ['Andir', 'Baleendah', 'Bojongmalaka', 'Jelekong', 'Malakasari', 'Manggahang', 'Rancamanyar', 'Wargamekar'],
                'Banjaran' => ['Banjaran', 'Banjaran Wetan', 'Ciherang', 'Kamasan', 'Kiangroke', 'Margahurip', 'Mekarjaya', 'Neglasari', 'Pasirmulya', 'Sindangpanon', 'Tarajusari'],
                'Bojongsoang' => ['Bojongsoang', 'Bojongsari', 'Buahbatu', 'Cipagalo', 'Lengkong', 'Tegalluar'],
                'Cileunyi' => ['Cibiru Hilir', 'Cibiru Wetan', 'Cileunyi Kulon', 'Cileunyi Wetan', 'Cimekar', 'Cinunuk'],
                'Dayeuhkolot' => ['Cangkuang Kulon', 'Cangkuang Wetan', 'Citeureup', 'Dayeuhkolot', 'Pasawahan', 'Sukapura'],
                'Majalaya' => ['Biru', 'Bojong', 'Majakerta', 'Majalaya', 'Majasetra', 'Neglasari', 'Padaulun', 'Padamulya', 'Sukamaju', 'Sukamukti', 'Wangisagara'],
                'Rancaekek' => ['Bojongloa', 'Bojongsalam', 'Cangkuang', 'Haurpugur', 'Jelegong', 'Linggar', 'Nanjungmekar', 'Rancaekek Kencana', 'Rancaekek Kulon', 'Rancaekek Wetan', 'Sukamulya', 'Tegalsumedang'],
            ],
            'Kabupaten Cirebon' => [
                'Sumber' => ['Babakan', 'Gegunung', 'Kaliwadas', 'Kemantren', 'Kenanga', 'Matangaji', 'Pasalakan', 'Pejambon', 'Perbutulan', 'Sendang', 'Sidawangi', 'Sumber', 'Tukmudal', 'Watubelah'],
                'Weru' => ['Karangsari', 'Kertasari', 'Megu Cilik', 'Megu Gede', 'Setu Kulon', 'Setu Wetan', 'Tegalwangi', 'Weru Kidul', 'Weru Lor'],
                'Kedawung' => ['Kalikoa', 'Kedawung', 'Kedungdawa', 'Kedungjaya', 'Kertawinangun', 'Pilangsari', 'Sutawinangun', 'Tuk'],
                'Dukupuntang' => ['Balad', 'Bobos', 'Cangkoak', 'Cikalahang', 'Cipanas', 'Cisaat', 'Dukupuntang', 'Girinata', 'Kedongdong Kidul', 'Mandala', 'Sindangjawa', 'Sindangmekar'],
                'Palimanan' => ['Balerante', 'Beberan', 'Cengkuang', 'Ciawi', 'Cilukrak', 'Kepuh', 'Lungbenda', 'Palimanan Timur', 'Panongan', 'Pegagan', 'Semplo', 'Tegalkarang'],
                'Plumbon' => ['Bodesari', 'Bodelor', 'Cempaka', 'Danamulya', 'Gombang', 'Karangmulya', 'Kebarepan', 'Kedungsana', 'Lurah', 'Marikangen', 'Pamijahan', 'Pasanggrahan', 'Plumbon', 'Purbawinangun'],
                'Arjawinangun' => ['Arjawinangun', 'Bulak', 'Geyongan', 'Jungjang', 'Jungjang Wetan', 'Karangsambung', 'Kebonturi', 'Rawagatel', 'Sende', 'Tegalgubug', 'Tegalgubug Lor'],
            ],
            'Kabupaten Sumedang' => [
                'Sumedang Utara' => ['Giriharja', 'Jatihurip', 'Jatimulya', 'Kebonjati', 'Kotakaler', 'Mekarjaya', 'Mulyasari', 'Padasuka', 'Rancamulya', 'Sirnamulya', 'Situ', 'Talun'],
                'Sumedang Selatan' => ['Baginda', 'Ciherang', 'Cipancar', 'Citengah', 'Gunungmanik', 'Kotakulon', 'Margalaksana', 'Mekarahayu', 'Pasanggrahan Baru', 'Regol Wetan', 'Sukagalih', 'Sukajaya'],
                'Jatinangor' => ['Cibeusi', 'Cikeruh', 'Cilayung', 'Cileles', 'Cintamulya', 'Cipacing', 'Cisempur', 'Hegarmanah', 'Jatimukti', 'Jatiroke', 'Mekargalih', 'Sayang'],
                'Tanjungsari' => ['Cijambu', 'Cinanjung', 'Gudang', 'Gunungmanik', 'Jatisari', 'Kadakajaya', 'Kutamandiri', 'Margajaya', 'Margaluyu', 'Pasigaran', 'Raharja', 'Tanjungsari'],
                'Cimalaka' => ['Cibeureum Kulon', 'Cibeureum Wetan', 'Cikole', 'Cimalaka', 'Cimuja', 'Citimun', 'Galudra', 'Licin', 'Mandalajaya', 'Nyalindung', 'Padasari', 'Serang', 'Trunamanggala'],
                'Tomo' => ['Bugel', 'Cicarimanah', 'Cipeles', 'Darangdan', 'Jemah', 'Karyamukti', 'Marongge', 'Mekarwangi', 'Tolengas', 'Tomo'],
            ],
            'Kabupaten Kuningan' => [
                'Kuningan' => ['Ancaran', 'Awirarangan', 'Cibinuang', 'Cigintung', 'Cijoho', 'Ciporang', 'Cirendang', 'Citangtu', 'Kasturi', 'Kedungarum', 'Kuningan', 'Padarek', 'Purwawinangun', 'Winduhaji', 'Windusengkahan'],
                'Cilimus' => ['Bandorasa Kulon', 'Bandorasa Wetan', 'Bojong', 'Caracas', 'Cibeureum', 'Cilimus', 'Kaliaren', 'Linggamekar', 'Linggarjati', 'Linggajaya', 'Sampora', 'Setianegara'],
                'Cigugur' => ['Babakanmulya', 'Cigadung', 'Cigugur', 'Cileuleuy', 'Cipari', 'Cisantana', 'Gunungkeling', 'Puncak', 'Sukamulya', 'Winduherang'],
                'Ciawigebang' => ['Ciawigebang', 'Ciawilor', 'Cigarukgak', 'Cihaur', 'Cikubangmulya', 'Ciputat', 'Dukuhdalem', 'Geresik', 'Kadurama', 'Kapandayan', 'Karangkamulyan', 'Kramatmulya', 'Lebaksiuh', 'Mekarjaya', 'Pajawanlor', 'Pangkalan', 'Sidaraja', 'Sukadana', 'Sukaraja'],
                'Jalaksana' => ['Babakanmulya', 'Ciniru', 'Jalaksana', 'Maniskidul', 'Manislor', 'Nanggerang', 'Padamenak', 'Peusing', 'Sadamanik', 'Sangkanerang', 'Sayana', 'Sembawa', 'Sidamulya', 'Sindangbarang', 'Sukamukti'],
            ],
        ];
    }

    public static function daftarBawaan(): array
    {
        $hasil = [];
        foreach (self::petaHierarki() as $kabupaten => $kecamatanMap) {
            foreach ($kecamatanMap as $kecamatan => $desaItem) {
                foreach ($desaItem as $kunciDesa => $nilaiDesa) {
                    if (is_array($nilaiDesa)) {
                        $desa = $kunciDesa;
                        $daftarDusun = $nilaiDesa;
                    } else {
                        $desa = $nilaiDesa;
                        $daftarDusun = [
                            "Dusun {$desa}",
                            'Dusun Krajan',
                            'Dusun Tengah',
                        ];
                    }

                    foreach ($daftarDusun as $dusun) {
                        $hasil[] = [
                            'dusun_lingkungan' => $dusun,
                            'desa_kelurahan' => $desa,
                            'kecamatan' => $kecamatan,
                            'kabupaten_kota' => $kabupaten,
                            'provinsi' => 'Jawa Barat',
                        ];
                    }
                }
            }
        }

        return $hasil;
    }

    public function run(): void
    {
        $sekarang = now();
        $baris = array_map(fn (array $wilayah) => [
            ...$wilayah,
            'status_aktif' => true,
            'dibuat_pada' => $sekarang,
            'diperbarui_pada' => $sekarang,
        ], self::daftarBawaan());

        MasterWilayah::query()->delete();

        foreach (array_chunk($baris, 250) as $potongan) {
            MasterWilayah::upsert(
                $potongan,
                ['dusun_lingkungan', 'desa_kelurahan', 'kecamatan', 'kabupaten_kota'],
                ['provinsi', 'status_aktif', 'diperbarui_pada']
            );
        }
    }
}
