<?php

namespace App\Services;

use App\Models\Setting;

class SchoolPresetService
{
    /**
     * In-memory memoized terminology dictionary per-request.
     */
    protected ?array $memoizedTerminology = null;

    public function __construct(
        protected SettingService $settingService
    ) {}

    public const PRESETS = [
        'reguler_formal' => [
            'name' => 'Sekolah Formal (SD/SMP/SMA/SMK)',
            'description' => 'Sistem sekolah reguler standar nasional dengan kurikulum merdeka/nasional, rombel kelas, dan rapor formal.',
            'features' => [
                'feature_lms' => true,
                'feature_cbt' => true,
                'feature_homeschooling' => false,
                'feature_extracurricular' => true,
                'feature_library' => true,
            ],
            'terminology' => [
                'teacher' => 'Guru',
                'student' => 'Siswa',
                'class' => 'Kelas / Rombel',
                'subject' => 'Mata Pelajaran',
                'report_card' => 'Rapor Semester',
                'guardian' => 'Orang Tua / Wali',
            ],
        ],
        'homeschooling' => [
            'name' => 'Homeschooling / Pendidikan Mandiri',
            'description' => 'Sistem pendidikan fleksibel berpusat pada minat bakat anak, jalur belajar mandiri, IEP, dan portofolio karya.',
            'features' => [
                'feature_lms' => true,
                'feature_cbt' => true,
                'feature_homeschooling' => true,
                'feature_extracurricular' => true,
                'feature_library' => true,
            ],
            'terminology' => [
                'teacher' => 'Fasilitator / Mentor',
                'student' => 'Learner / Anak',
                'class' => 'Kluster / Kelompok Belajar',
                'subject' => 'Modul / Proyek Belajar',
                'report_card' => 'Laporan Perkembangan & Portofolio',
                'guardian' => 'Orang Tua / Pendamping',
            ],
        ],
        'pkbm' => [
            'name' => 'Pusat Kegiatan Belajar Masyarakat (Paket A/B/C)',
            'description' => 'Pendidikan nonformal kesetaraan, warga belajar dengan sistem modul fleksibel dan uji kesetaraan.',
            'features' => [
                'feature_lms' => true,
                'feature_cbt' => true,
                'feature_homeschooling' => true,
                'feature_extracurricular' => false,
                'feature_library' => true,
            ],
            'terminology' => [
                'teacher' => 'Tutor',
                'student' => 'Warga Belajar',
                'class' => 'Kelompok Belajar',
                'subject' => 'Mata Pelajaran / Modul',
                'report_card' => 'Rapor Kesetaraan',
                'guardian' => 'Wali / Pendamping Warga Belajar',
            ],
        ],
        'pesantren' => [
            'name' => 'Pondok Pesantren / Islamic Boarding',
            'description' => 'Institusi pendidikan terpadu asrama dengan kurikulum umum dan diniyah, halaqah tahfidz, dan setoran hafalan.',
            'features' => [
                'feature_lms' => true,
                'feature_cbt' => true,
                'feature_homeschooling' => false,
                'feature_extracurricular' => true,
                'feature_library' => true,
            ],
            'terminology' => [
                'teacher' => 'Ustadz / Ustadzah',
                'student' => 'Santri',
                'class' => 'Halaqah / Kamar',
                'subject' => 'Mata Pelajaran / Diniyah',
                'report_card' => 'Buku Rapor Santri & Tahfidz',
                'guardian' => 'Wali Santri',
            ],
        ],
    ];

    /**
     * Apply a predefined school preset and update settings.
     */
    public function applyPreset(string $presetKey): void
    {
        if (!array_key_exists($presetKey, self::PRESETS)) {
            $presetKey = 'reguler_formal';
        }

        $preset = self::PRESETS[$presetKey];

        // 1. Simpan preset aktif
        $this->setSetting('school_preset', $presetKey, 'string', 'general');

        // 2. Terapkan fitur sakelar bawaan
        foreach ($preset['features'] as $featureKey => $enabled) {
            $this->setSetting($featureKey, $enabled ? 'true' : 'false', 'boolean', 'features');
        }

        // 3. Terapkan kamus istilah bawaan
        foreach ($preset['terminology'] as $termKey => $termValue) {
            $this->setSetting('terminology_' . $termKey, $termValue, 'string', 'terminology');
        }
    }

    /**
     * Get the active dynamic terminology dictionary.
     */
    public function getTerminology(): array
    {
        if ($this->memoizedTerminology !== null) {
            return $this->memoizedTerminology;
        }

        $activePresetKey = $this->getSetting('school_preset', 'reguler_formal');
        $defaultTerminology = self::PRESETS[$activePresetKey]['terminology'] ?? self::PRESETS['reguler_formal']['terminology'];

        $result = [];
        foreach ($defaultTerminology as $key => $defaultValue) {
            $result[$key] = $this->getSetting('terminology_' . $key, $defaultValue);
        }

        return $this->memoizedTerminology = $result;
    }

    /**
     * Update custom terminology overrides.
     */
    public function updateCustomTerminology(array $customTerminology): void
    {
        foreach ($customTerminology as $key => $value) {
            if ($value !== null && trim((string) $value) !== '') {
                $this->setSetting('terminology_' . $key, trim((string) $value), 'string', 'terminology');
            }
        }
    }

    /**
     * Update CMS content for public landing page.
     */
    public function updateCmsContent(array $cmsData): void
    {
        foreach ($cmsData as $key => $value) {
            if ($value !== null) {
                $this->setSetting($key, is_array($value) ? json_encode($value) : (string) $value, 'string', 'cms');
            }
        }
    }

    /**
     * Get all CMS public website data with sensible defaults.
     */
    public function getCmsData(): array
    {
        $schoolName = $this->getSetting('school_name', 'Sekolah Terpadu Nusantara');

        $defaultPrograms = [
            ['title' => 'Kurikulum Holistik', 'desc' => 'Perpaduan kompetensi akademik terukur, karakter berbudi pekerti luhur, dan kecakapan abad ke-21.'],
            ['title' => 'Digital Campus Terintegrasi', 'desc' => 'Layanan E-Learning, CBT Anti-Curang, Buku Nilai transparan, dan portal komunikasi orang tua real-time.'],
            ['title' => 'Pengembangan Minat & Bakat', 'desc' => 'Ekstrakurikuler unggulan sains, robotik, bahasa asing, seni budaya, dan olahraga terarah.'],
        ];

        $rawPrograms = $this->getSetting('cms_featured_programs');
        if (is_string($rawPrograms)) {
            $featuredPrograms = json_decode($rawPrograms, true) ?: $defaultPrograms;
        } elseif (is_array($rawPrograms)) {
            $featuredPrograms = $rawPrograms;
        } else {
            $featuredPrograms = $defaultPrograms;
        }

        $defaultSliders = $this->getDefaultSliders($schoolName);
        $rawSliders = $this->getSetting('cms_public_sliders');
        if (is_string($rawSliders)) {
            $sliders = json_decode($rawSliders, true) ?: $defaultSliders;
        } elseif (is_array($rawSliders)) {
            $sliders = $rawSliders;
        } else {
            $sliders = $defaultSliders;
        }

        $defaultFooterCards = $this->getDefaultFooterCards();
        $rawFooterCards = $this->getSetting('cms_public_footer_cards');
        if (is_string($rawFooterCards)) {
            $footerCards = json_decode($rawFooterCards, true) ?: $defaultFooterCards;
        } elseif (is_array($rawFooterCards)) {
            $footerCards = $rawFooterCards;
        } else {
            $footerCards = $defaultFooterCards;
        }

        $defaultFooterInfo = $this->getDefaultFooterInfo($schoolName);
        $rawFooterInfo = $this->getSetting('cms_public_footer_info');
        if (is_string($rawFooterInfo)) {
            $decodedFooterInfo = json_decode($rawFooterInfo, true) ?: [];
            $footerInfo = array_merge($defaultFooterInfo, $decodedFooterInfo);
        } elseif (is_array($rawFooterInfo)) {
            $footerInfo = array_merge($defaultFooterInfo, $rawFooterInfo);
        } else {
            $footerInfo = $defaultFooterInfo;
        }

        return [
            'headline' => $this->getSetting('cms_headline', "Selamat Datang di {$schoolName}"),
            'subheadline' => $this->getSetting('cms_subheadline', 'Membangun generasi cerdas, berintegritas, mandiri, dan berwawasan global.'),
            'vision' => $this->getSetting('cms_vision', 'Menjadi lembaga pendidikan unggul dan rujukan dalam mencetak insan cendekia berakhlak mulia.'),
            'mission' => $this->getSetting('cms_mission', "1. Menyelenggarakan proses pembelajaran yang inovatif, adaptif, dan menyenangkan.\n2. Membina karakter religius, disiplin, dan berbudi pekerti luhur.\n3. Menumbuhkan jiwa kepemimpinan, kreativitas, dan literasi teknologi digital."),
            'featured_programs' => $featuredPrograms,
            'facilities_summary' => $this->getSetting('cms_facilities', 'Ruang Kelas Ber-AC, Laboratorium Komputer & Sains, Perpustakaan Digital, Lapangan Olahraga, Musholla, dan Ruang Konseling Ramah Anak.'),
            'testimonials' => $this->getSetting('cms_testimonials', json_encode([
                ['name' => 'Bunda Dian S.', 'role' => 'Wali Murid Kelas 10', 'text' => 'Sistem sekolah ini sangat transparan. Saya bisa langsung memantau absensi harian dan perkembangan belajar ananda dari HP saya setiap saat.'],
                ['name' => 'Bapak Hendra W.', 'role' => 'Wali Murid', 'text' => 'Guru-gurunya sangat suportif dan komunikatif. Fasilitas digital dan ujian CBT-nya membuat anak-anak terbiasa dengan teknologi secara positif.'],
            ])),
            'sliders' => $sliders,
            'footer_cards' => $footerCards,
            'footer_info' => $footerInfo,
        ];
    }

    /**
     * Update public website sliders, highlight footer cards, and footer info.
     */
    public function updatePublicSliders(array $sliders, array $footerCards, ?array $footerInfo = null): void
    {
        $this->setSetting('cms_public_sliders', json_encode(array_values($sliders)), 'json', 'cms');
        $this->setSetting('cms_public_footer_cards', json_encode(array_values($footerCards)), 'json', 'cms');
        if ($footerInfo !== null) {
            $this->setSetting('cms_public_footer_info', json_encode($footerInfo), 'json', 'cms');
        }
    }

    /**
     * Default slider contents for public portal.
     */
    public function getDefaultSliders(string $schoolName): array
    {
        return [
            [
                'id' => 'slide_1',
                'tag' => 'Simulasi Belajar Gratis',
                'title' => 'Trial Class Interaktif',
                'description' => 'Ajak ananda mencoba langsung suasana belajar nyata, fasilitas modern, dan metode pengajaran aktif bersama guru pendamping ramah.',
                'image' => 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1400&q=80',
                'is_active' => true,
            ],
            [
                'id' => 'slide_2',
                'tag' => 'Gedung & Kampus Terpadu',
                'title' => "Selamat Datang di {$schoolName}",
                'description' => 'Membentuk generasi cerdas, berkarakter mulia, mandiri, dan berwawasan global dengan lingkungan belajar aman & nyaman.',
                'image' => 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1400&q=80',
                'is_active' => true,
            ],
            [
                'id' => 'slide_3',
                'tag' => 'Fasilitas & Sains Digital',
                'title' => 'Laboratorium & Teknologi Modern',
                'description' => 'Ruang kelas ber-AC, laboratorium komputer & sains digital, arena olahraga, serta perpustakaan multimedia.',
                'image' => 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1400&q=80',
                'is_active' => true,
            ],
            [
                'id' => 'slide_4',
                'tag' => 'Literasi & Karakter',
                'title' => 'Eksplorasi Minat & Bakat',
                'description' => 'Setiap anak unik! Kami mengobservasi minat dan bakat setiap calon siswa untuk memaksimalkan potensi terbaiknya.',
                'image' => 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1400&q=80',
                'is_active' => true,
            ],
        ];
    }

    /**
     * Default 3 highlight cards for public desktop footer strip.
     */
    public function getDefaultFooterCards(): array
    {
        return [
            [
                'title' => 'Trial Gratis',
                'subtitle' => 'Simulasi KBM & Observasi Siswa',
                'color' => 'indigo',
            ],
            [
                'title' => 'PPDB Online',
                'subtitle' => 'Admisi Terpadu & Jalur Beasiswa',
                'color' => 'emerald',
            ],
            [
                'title' => 'Informasi Lengkap',
                'subtitle' => 'Website Profil Resmi Sekolah',
                'color' => 'amber',
            ],
        ];
    }

    /**
     * Default footer additional info.
     */
    public function getDefaultFooterInfo(string $schoolName): array
    {
        return [
            'badge_text' => 'Pendaftaran & Trial Dibuka',
            'help_title' => 'Butuh Bantuan Pendaftaran?',
            'help_subtitle' => 'Hubungi WhatsApp tim admisi kami untuk konsultasi jadwal.',
            'copyright_text' => "© " . date('Y') . " {$schoolName}. All rights reserved.",
        ];
    }

    /**
     * Helper to set setting value with cache invalidation.
     */
    protected function setSetting(string $key, mixed $value, string $type = 'string', string $group = 'general'): void
    {
        $this->memoizedTerminology = null;
        $this->settingService->set($key, $value, $group, $type);
    }

    /**
     * Helper to get setting value using cached SettingService.
     */
    protected function getSetting(string $key, mixed $default = null): mixed
    {
        return $this->settingService->get($key, $default);
    }
}

