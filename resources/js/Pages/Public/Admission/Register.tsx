import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { AdmissionBatchItem, PageProps } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface Props {
    batches: AdmissionBatchItem[];
    gradeLevels: Array<{ id: number; name: string; level_number: number }>;
}

export default function AdmissionRegister({ batches, gradeLevels }: Props) {
    const { systemSettings } = usePage<PageProps>().props;

    const schoolName = systemSettings?.school_name || 'Sekolah Karakter Bangsa';
    const schoolNpsn = systemSettings?.school_npsn || '69781234';
    const schoolPhone = systemSettings?.school_phone || '(021) 7890-1234';
    const schoolEmail = systemSettings?.school_email || 'info@sekolahkarakterbangsa.sch.id';

    const [currentStep, setCurrentStep] = useState<number>(1);
    const [uploadedFileNames, setUploadedFileNames] = useState<Record<string, string>>({});

    const activeBatch = batches.find((b) => b.is_open) || batches[0];

    const { data, setData, post, processing, errors } = useForm<{
        admission_batch_id: number;
        target_grade_level_id: number | null;
        learning_type: 'reguler' | 'homeschooling';
        name: string;
        gender: 'L' | 'P';
        birth_place: string;
        birth_date: string;
        nisn: string;
        nik: string;
        religion: string;
        blood_type: string;
        address: string;
        phone: string;
        email: string;
        previous_school: string;
        father_name: string;
        father_phone: string;
        father_occupation: string;
        mother_name: string;
        mother_phone: string;
        mother_occupation: string;
        guardian_name: string;
        guardian_phone: string;
        custom_fields: {
            minat_bakat: string;
            riwayat_kesehatan: string;
            kebutuhan_khusus: string;
            catatan_tambahan: string;
        };
        files: Record<string, File | null>;
    }>({
        admission_batch_id: activeBatch?.id || 0,
        target_grade_level_id: gradeLevels[0]?.id || null,
        learning_type: 'reguler',
        name: '',
        gender: 'L',
        birth_place: '',
        birth_date: '',
        nisn: '',
        nik: '',
        religion: 'Islam',
        blood_type: '',
        address: '',
        phone: '',
        email: '',
        previous_school: '',
        father_name: '',
        father_phone: '',
        father_occupation: '',
        mother_name: '',
        mother_phone: '',
        mother_occupation: '',
        guardian_name: '',
        guardian_phone: '',
        custom_fields: {
            minat_bakat: '',
            riwayat_kesehatan: '',
            kebutuhan_khusus: '',
            catatan_tambahan: '',
        },
        files: {},
    });

    const selectedBatch = batches.find((b) => b.id === Number(data.admission_batch_id)) || activeBatch;

    const handleFileChange = (key: string, file: File | null) => {
        setData('files', {
            ...data.files,
            [key]: file,
        });

        if (file) {
            setUploadedFileNames((prev) => ({ ...prev, [key]: file.name }));
        } else {
            const next = { ...uploadedFileNames };
            delete next[key];
            setUploadedFileNames(next);
        }
    };

    const handleNext = () => {
        if (currentStep < 6) setCurrentStep(currentStep + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleBack = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('ppdb.store'), {
            forceFormData: true,
        });
    };

    const steps = [
        { id: 1, label: 'Jalur & Gelombang' },
        { id: 2, label: 'Biodata Calon Siswa' },
        { id: 3, label: 'Orang Tua / Wali' },
        { id: 4, label: 'Kebutuhan & Minat' },
        { id: 5, label: 'Unggah Berkas' },
        { id: 6, label: 'Konfirmasi' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-100 to-indigo-50/30 text-slate-800 font-sans antialiased selection:bg-indigo-500 selection:text-white pb-20">
            <Head title={`Pendaftaran PPDB Online - ${schoolName}`} />

            {/* Navbar Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-sm group-hover:scale-105 transition">
                            SKB
                        </div>
                        <div>
                            <span className="font-extrabold text-sm tracking-tight text-slate-900 block group-hover:text-indigo-600 transition">
                                {schoolName}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400 block tracking-wider uppercase">
                                Penerimaan Peserta Didik Baru (PPDB)
                            </span>
                        </div>
                    </Link>

                    <div className="flex items-center gap-2">
                        <Link
                            href={route('ppdb.check')}
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 transition flex items-center gap-1.5"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <span>Cek Status Pendaftaran</span>
                        </Link>
                        <Link
                            href="/"
                            className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition"
                        >
                            Beranda
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Form Container */}
            <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
                {/* Hero Title */}
                <div className="text-center max-w-2xl mx-auto mb-8">
                    <span className="px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-indigo-100 text-indigo-800 border border-indigo-200 inline-block mb-2">
                        Tahun Ajaran 2026/2027
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                        Formulir Pendaftaran Siswa Baru
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        Lengkapi seluruh isian dengan data yang valid dan benar untuk mempermudah verifikasi admisi sekolah.
                    </p>
                </div>

                {/* Kondisi Jika Tidak Ada Gelombang Dibuka */}
                {batches.length === 0 || !activeBatch ? (
                    <div className="bg-white rounded-3xl border border-amber-200 p-8 shadow-sm text-center max-w-md mx-auto">
                        <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl mx-auto flex items-center justify-center mb-3">
                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">Pendaftaran Belum Dibuka</h3>
                        <p className="text-xs text-slate-500 mt-1">
                            Saat ini belum ada gelombang PPDB yang aktif. Silakan hubungi bagian Tata Usaha sekolah di nomor <strong>{schoolPhone}</strong> atau email <strong>{schoolEmail}</strong>.
                        </p>
                        <div className="mt-6">
                            <Link
                                href="/"
                                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition inline-block"
                            >
                                Kembali ke Beranda
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
                        {/* Stepper Wizard Indicator */}
                        <div className="bg-slate-50 border-b border-slate-200 p-4 sm:p-6">
                            <div className="flex items-center justify-between max-w-2xl mx-auto relative">
                                <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 -translate-y-1/2 z-0" />
                                {steps.map((st) => {
                                    const isDone = st.id < currentStep;
                                    const isCurrent = st.id === currentStep;

                                    return (
                                        <div key={st.id} className="relative z-10 flex flex-col items-center">
                                            <div
                                                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-bold text-xs transition ${
                                                    isCurrent
                                                        ? 'bg-indigo-600 text-white ring-4 ring-indigo-100 shadow-sm'
                                                        : isDone
                                                        ? 'bg-emerald-500 text-white'
                                                        : 'bg-white text-slate-400 border-2 border-slate-200'
                                                }`}
                                            >
                                                {isDone ? '✓' : st.id}
                                            </div>
                                            <span
                                                className={`hidden sm:block text-[10px] font-semibold mt-1.5 transition text-center max-w-[80px] ${
                                                    isCurrent
                                                        ? 'text-indigo-600 font-bold'
                                                        : isDone
                                                        ? 'text-slate-700'
                                                        : 'text-slate-400'
                                                }`}
                                            >
                                                {st.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Form Content */}
                        <form onSubmit={handleSubmit} className="p-6 sm:p-8">
                            {/* ============================================================== */}
                            {/* STEP 1: JALUR & GELOMBANG */}
                            {/* ============================================================== */}
                            {currentStep === 1 && (
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900">
                                            Pilih Gelombang & Jalur Pendidikan
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Pilih gelombang pendaftaran yang tersedia dan jalur kurikulum pembelajaran.
                                        </p>
                                    </div>

                                    {/* Gelombang Selection Cards */}
                                    <div className="space-y-3">
                                        <InputLabel value="Gelombang Pendaftaran *" />
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {batches.map((b) => (
                                                <label
                                                    key={b.id}
                                                    className={`p-4 rounded-2xl border-2 cursor-pointer transition relative block ${
                                                        data.admission_batch_id === b.id
                                                            ? 'border-indigo-600 bg-indigo-50/40 shadow-xs'
                                                            : 'border-slate-200 hover:border-slate-300 bg-white'
                                                    }`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="admission_batch_id"
                                                        value={b.id}
                                                        checked={data.admission_batch_id === b.id}
                                                        onChange={() => setData('admission_batch_id', b.id)}
                                                        className="sr-only"
                                                    />
                                                    <div className="flex items-start justify-between">
                                                        <div>
                                                            <span className="font-bold text-slate-900 text-xs block">
                                                                {b.name}
                                                            </span>
                                                            <span className="text-[11px] text-slate-500 mt-1 block">
                                                                Periode: {new Date(b.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - {new Date(b.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                            </span>
                                                        </div>
                                                        <span
                                                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                                b.is_open
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : 'bg-slate-100 text-slate-500'
                                                            }`}
                                                        >
                                                            {b.is_open ? 'Buka' : 'Tutup'}
                                                        </span>
                                                    </div>
                                                    {b.description && (
                                                        <p className="text-[11px] text-slate-400 mt-2 line-clamp-2">
                                                            {b.description}
                                                        </p>
                                                    )}
                                                </label>
                                            ))}
                                        </div>
                                        <InputError message={errors.admission_batch_id} />
                                    </div>

                                    {/* Jalur Pembelajaran: Reguler vs Homeschooling */}
                                    <div className="space-y-3">
                                        <InputLabel value="Jalur Kurikulum Pembelajaran *" />
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <label
                                                className={`p-4 rounded-2xl border-2 cursor-pointer transition block ${
                                                    data.learning_type === 'reguler'
                                                        ? 'border-indigo-600 bg-indigo-50/40'
                                                        : 'border-slate-200 hover:border-slate-300'
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="learning_type"
                                                    value="reguler"
                                                    checked={data.learning_type === 'reguler'}
                                                    onChange={() => setData('learning_type', 'reguler')}
                                                    className="sr-only"
                                                />
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                                                        🏫
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-slate-900 text-xs block">
                                                            Kelas Reguler (Tatap Muka)
                                                        </span>
                                                        <span className="text-[11px] text-slate-500 block">
                                                            KBM harian di sekolah, fasilitas kelas terpadu.
                                                        </span>
                                                    </div>
                                                </div>
                                            </label>

                                            <label
                                                className={`p-4 rounded-2xl border-2 cursor-pointer transition block ${
                                                    data.learning_type === 'homeschooling'
                                                        ? 'border-indigo-600 bg-indigo-50/40'
                                                        : 'border-slate-200 hover:border-slate-300'
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="learning_type"
                                                    value="homeschooling"
                                                    checked={data.learning_type === 'homeschooling'}
                                                    onChange={() => setData('learning_type', 'homeschooling')}
                                                    className="sr-only"
                                                />
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-sm">
                                                        🏡
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-slate-900 text-xs block">
                                                            Homeschooling / Mandiri
                                                        </span>
                                                        <span className="text-[11px] text-slate-500 block">
                                                            Belajar fleksibel, kurikulum IEP personal, mentoring.
                                                        </span>
                                                    </div>
                                                </div>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Jenjang yang dituju */}
                                    <div>
                                        <InputLabel htmlFor="target_grade_level_id" value="Jenjang Kelas yang Dituju *" />
                                        <select
                                            id="target_grade_level_id"
                                            value={data.target_grade_level_id || ''}
                                            onChange={(e) => setData('target_grade_level_id', e.target.value ? Number(e.target.value) : null)}
                                            className="mt-1 w-full text-xs border-slate-300 rounded-xl focus:border-indigo-500 focus:ring-indigo-500"
                                            required
                                        >
                                            <option value="">-- Pilih Jenjang Kelas --</option>
                                            {gradeLevels.map((gl) => (
                                                <option key={gl.id} value={gl.id}>
                                                    {gl.name}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={errors.target_grade_level_id} className="mt-1" />
                                    </div>
                                </div>
                            )}

                            {/* ============================================================== */}
                            {/* STEP 2: BIODATA CALON SISWA */}
                            {/* ============================================================== */}
                            {currentStep === 2 && (
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900">
                                            Biodata Pribadi Calon Siswa
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Isikan nama lengkap sesuai yang tertera pada Akta Kelahiran resmi.
                                        </p>
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="name" value="Nama Lengkap Calon Siswa *" />
                                        <TextInput
                                            id="name"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            placeholder="Contoh: Muhammad Farhan Al-Fatih"
                                            className="mt-1 w-full text-xs"
                                            required
                                        />
                                        <InputError message={errors.name} className="mt-1" />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <InputLabel value="Jenis Kelamin *" />
                                            <div className="mt-1 flex gap-4">
                                                <label className="flex items-center gap-2 cursor-pointer text-xs">
                                                    <input
                                                        type="radio"
                                                        name="gender"
                                                        value="L"
                                                        checked={data.gender === 'L'}
                                                        onChange={() => setData('gender', 'L')}
                                                        className="text-indigo-600 focus:ring-indigo-500"
                                                    />
                                                    <span>Laki-Laki</span>
                                                </label>
                                                <label className="flex items-center gap-2 cursor-pointer text-xs">
                                                    <input
                                                        type="radio"
                                                        name="gender"
                                                        value="P"
                                                        checked={data.gender === 'P'}
                                                        onChange={() => setData('gender', 'P')}
                                                        className="text-indigo-600 focus:ring-indigo-500"
                                                    />
                                                    <span>Perempuan</span>
                                                </label>
                                            </div>
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="religion" value="Agama *" />
                                            <select
                                                id="religion"
                                                value={data.religion}
                                                onChange={(e) => setData('religion', e.target.value)}
                                                className="mt-1 w-full text-xs border-slate-300 rounded-xl focus:border-indigo-500 focus:ring-indigo-500"
                                            >
                                                <option value="Islam">Islam</option>
                                                <option value="Kristen">Kristen</option>
                                                <option value="Katolik">Katolik</option>
                                                <option value="Hindu">Hindu</option>
                                                <option value="Buddha">Buddha</option>
                                                <option value="Konghucu">Konghucu</option>
                                                <option value="Lainnya">Lainnya</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <InputLabel htmlFor="birth_place" value="Tempat Lahir *" />
                                            <TextInput
                                                id="birth_place"
                                                value={data.birth_place}
                                                onChange={(e) => setData('birth_place', e.target.value)}
                                                placeholder="Kota Lahir (misal: Jakarta)"
                                                className="mt-1 w-full text-xs"
                                                required
                                            />
                                            <InputError message={errors.birth_place} className="mt-1" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="birth_date" value="Tanggal Lahir *" />
                                            <TextInput
                                                id="birth_date"
                                                type="date"
                                                value={data.birth_date}
                                                onChange={(e) => setData('birth_date', e.target.value)}
                                                className="mt-1 w-full text-xs"
                                                required
                                            />
                                            <InputError message={errors.birth_date} className="mt-1" />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <InputLabel htmlFor="nik" value="NIK (Nomor Induk Kependudukan)" />
                                            <TextInput
                                                id="nik"
                                                value={data.nik}
                                                onChange={(e) => setData('nik', e.target.value)}
                                                placeholder="16 Digit NIK di Kartu Keluarga"
                                                className="mt-1 w-full text-xs"
                                            />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="nisn" value="NISN (Jika dari jenjang sebelumnya)" />
                                            <TextInput
                                                id="nisn"
                                                value={data.nisn}
                                                onChange={(e) => setData('nisn', e.target.value)}
                                                placeholder="10 Digit NISN Nasional"
                                                className="mt-1 w-full text-xs"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <InputLabel htmlFor="previous_school" value="Asal Sekolah / Lembaga Sebelumnya" />
                                            <TextInput
                                                id="previous_school"
                                                value={data.previous_school}
                                                onChange={(e) => setData('previous_school', e.target.value)}
                                                placeholder="Contoh: TK Islam Terpadu Al-Fatih"
                                                className="mt-1 w-full text-xs"
                                            />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="blood_type" value="Golongan Darah" />
                                            <select
                                                id="blood_type"
                                                value={data.blood_type}
                                                onChange={(e) => setData('blood_type', e.target.value)}
                                                className="mt-1 w-full text-xs border-slate-300 rounded-xl focus:border-indigo-500 focus:ring-indigo-500"
                                            >
                                                <option value="">-- Pilih --</option>
                                                <option value="A">A</option>
                                                <option value="B">B</option>
                                                <option value="AB">AB</option>
                                                <option value="O">O</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="address" value="Alamat Domisili Lengkap *" />
                                        <textarea
                                            id="address"
                                            rows={2}
                                            value={data.address}
                                            onChange={(e) => setData('address', e.target.value)}
                                            placeholder="Jalan, No Rumah, RT/RW, Kelurahan, Kecamatan, Kota..."
                                            className="mt-1 w-full text-xs border-slate-300 rounded-xl focus:border-indigo-500 focus:ring-indigo-500"
                                            required
                                        />
                                        <InputError message={errors.address} className="mt-1" />
                                    </div>
                                </div>
                            )}

                            {/* ============================================================== */}
                            {/* STEP 3: ORANG TUA / WALI */}
                            {/* ============================================================== */}
                            {currentStep === 3 && (
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900">
                                            Data Orang Tua & Narahubung
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Nomor WhatsApp aktif digunakan untuk pengiriman konfirmasi jadwal observasi dan hasil seleksi.
                                        </p>
                                    </div>

                                    {/* Data Ayah */}
                                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                                        <h4 className="font-bold text-slate-800 text-xs flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                                            Data Ayah Kandung
                                        </h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            <div className="sm:col-span-1">
                                                <InputLabel htmlFor="father_name" value="Nama Lengkap Ayah *" />
                                                <TextInput
                                                    id="father_name"
                                                    value={data.father_name}
                                                    onChange={(e) => setData('father_name', e.target.value)}
                                                    className="mt-1 w-full text-xs"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <InputLabel htmlFor="father_phone" value="No. WhatsApp Ayah *" />
                                                <TextInput
                                                    id="father_phone"
                                                    value={data.father_phone}
                                                    onChange={(e) => setData('father_phone', e.target.value)}
                                                    placeholder="0812xxxxxxxx"
                                                    className="mt-1 w-full text-xs"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <InputLabel htmlFor="father_occupation" value="Pekerjaan Ayah" />
                                                <TextInput
                                                    id="father_occupation"
                                                    value={data.father_occupation}
                                                    onChange={(e) => setData('father_occupation', e.target.value)}
                                                    placeholder="PNS / Swasta / Wiraswasta"
                                                    className="mt-1 w-full text-xs"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Data Ibu */}
                                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                                        <h4 className="font-bold text-slate-800 text-xs flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                                            Data Ibu Kandung
                                        </h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            <div className="sm:col-span-1">
                                                <InputLabel htmlFor="mother_name" value="Nama Lengkap Ibu *" />
                                                <TextInput
                                                    id="mother_name"
                                                    value={data.mother_name}
                                                    onChange={(e) => setData('mother_name', e.target.value)}
                                                    className="mt-1 w-full text-xs"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <InputLabel htmlFor="mother_phone" value="No. WhatsApp Ibu" />
                                                <TextInput
                                                    id="mother_phone"
                                                    value={data.mother_phone}
                                                    onChange={(e) => setData('mother_phone', e.target.value)}
                                                    placeholder="0813xxxxxxxx"
                                                    className="mt-1 w-full text-xs"
                                                />
                                            </div>
                                            <div>
                                                <InputLabel htmlFor="mother_occupation" value="Pekerjaan Ibu" />
                                                <TextInput
                                                    id="mother_occupation"
                                                    value={data.mother_occupation}
                                                    onChange={(e) => setData('mother_occupation', e.target.value)}
                                                    placeholder="Guru / Wiraswasta / IRT"
                                                    className="mt-1 w-full text-xs"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Email Komunikasi */}
                                    <div>
                                        <InputLabel htmlFor="email" value="Alamat Email Korespondensi Orang Tua" />
                                        <TextInput
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="orangtua@email.com"
                                            className="mt-1 w-full text-xs"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* ============================================================== */}
                            {/* STEP 4: KEBUTUHAN KHUSUS & MINAT BAKAT */}
                            {/* ============================================================== */}
                            {currentStep === 4 && (
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900">
                                            Kebutuhan Belajar, Riwayat Terapi & Minat Bakat
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Informasi ini membantu tim konselor dan guru mempersiapkan pendekatan pembelajaran yang tepat bagi calon siswa.
                                        </p>
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="minat_bakat" value="Minat, Hobi & Bakat Menonjol Anak" />
                                        <TextInput
                                            id="minat_bakat"
                                            value={data.custom_fields.minat_bakat}
                                            onChange={(e) =>
                                                setData('custom_fields', {
                                                    ...data.custom_fields,
                                                    minat_bakat: e.target.value,
                                                })
                                            }
                                            placeholder="Contoh: Menggambar komik, sains, coding, hafalan Quran, musik, renang..."
                                            className="mt-1 w-full text-xs"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="riwayat_kesehatan" value="Riwayat Kesehatan, Alergi Makanan/Obat" />
                                        <TextInput
                                            id="riwayat_kesehatan"
                                            value={data.custom_fields.riwayat_kesehatan}
                                            onChange={(e) =>
                                                setData('custom_fields', {
                                                    ...data.custom_fields,
                                                    riwayat_kesehatan: e.target.value,
                                                })
                                            }
                                            placeholder="Contoh: Alergi kacang/seafood, riwayat asma saat dingin, kondisi fit..."
                                            className="mt-1 w-full text-xs"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="kebutuhan_khusus" value="Kebutuhan Khusus / Riwayat Terapi (Jika Ada)" />
                                        <textarea
                                            id="kebutuhan_khusus"
                                            rows={3}
                                            value={data.custom_fields.kebutuhan_khusus}
                                            onChange={(e) =>
                                                setData('custom_fields', {
                                                    ...data.custom_fields,
                                                    kebutuhan_khusus: e.target.value,
                                                })
                                            }
                                            placeholder="Ceritakan riwayat terapi wicara, sensori integrasi, atau kekhasan gaya belajar anak. Tulis 'Tidak Ada' jika reguler..."
                                            className="mt-1 w-full text-xs border-slate-300 rounded-xl focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* ============================================================== */}
                            {/* STEP 5: UNGGAH BERKAS PERSYARATAN */}
                            {/* ============================================================== */}
                            {currentStep === 5 && (
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900">
                                            Unggah Dokumen Persyaratan Digital
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Format berkas: PDF, JPG, PNG (Maksimal 5MB per berkas). Dokumen dapat disusulkan jika belum lengkap.
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        {(selectedBatch?.required_documents || ['akta_kelahiran', 'kartu_keluarga', 'pas_foto']).map((docKey) => {
                                            const docTitle = ucwords(docKey.replace(/_/g, ' '));
                                            const isUploaded = !!uploadedFileNames[docKey];

                                            return (
                                                <div
                                                    key={docKey}
                                                    className={`p-4 rounded-2xl border-2 transition ${
                                                        isUploaded
                                                            ? 'border-emerald-300 bg-emerald-50/40'
                                                            : 'border-slate-200 bg-slate-50/50'
                                                    }`}
                                                >
                                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                        <div>
                                                            <p className="font-bold text-slate-900 text-xs">
                                                                {docTitle}
                                                            </p>
                                                            <p className="text-[11px] text-slate-400">
                                                                {isUploaded
                                                                    ? `File terpilih: ${uploadedFileNames[docKey]}`
                                                                    : 'Pindai scan akta / KK / pas foto yang jelas'}
                                                            </p>
                                                        </div>

                                                        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-xs transition shrink-0">
                                                            <input
                                                                type="file"
                                                                accept=".pdf,.jpg,.jpeg,.png"
                                                                onChange={(e) => handleFileChange(docKey, e.target.files?.[0] || null)}
                                                                className="sr-only"
                                                            />
                                                            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                                            </svg>
                                                            <span>{isUploaded ? 'Ganti Berkas' : 'Pilih Berkas'}</span>
                                                        </label>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* ============================================================== */}
                            {/* STEP 6: KONFIRMASI AKHIR */}
                            {/* ============================================================== */}
                            {currentStep === 6 && (
                                <div className="space-y-6">
                                    <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-start gap-3">
                                        <div className="text-xl">📋</div>
                                        <div className="text-xs">
                                            <p className="font-bold text-indigo-900">
                                                Konfirmasi & Pernyataan Pendaftaran
                                            </p>
                                            <p className="text-indigo-700 mt-0.5 leading-relaxed">
                                                Pastikan seluruh data calon peserta didik dan nomor kontak orang tua telah diisi dengan benar. Setelah terkirim, Anda akan mendapatkan Nomor Registrasi untuk memantau status seleksi.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Ringkasan Data */}
                                    <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-xs">
                                        <h4 className="font-bold text-slate-900 text-sm border-b border-slate-200 pb-2">
                                            Ringkasan Formulir Pendaftar
                                        </h4>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <span className="text-slate-400 block text-[11px]">Nama Calon Siswa:</span>
                                                <span className="font-bold text-slate-900">{data.name || '-'}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 block text-[11px]">Jalur Pembelajaran:</span>
                                                <span className="font-bold text-indigo-700 capitalize">{data.learning_type}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 block text-[11px]">TTL:</span>
                                                <span className="font-medium text-slate-800">
                                                    {(data.birth_place || '-') + ', ' + (data.birth_date || '-')}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 block text-[11px]">Gelombang:</span>
                                                <span className="font-medium text-slate-800">{selectedBatch?.name}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 block text-[11px]">Ayah Kandung:</span>
                                                <span className="font-medium text-slate-800">{data.father_name || '-'} ({data.father_phone || '-'})</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 block text-[11px]">Ibu Kandung:</span>
                                                <span className="font-medium text-slate-800">{data.mother_name || '-'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Navigation Buttons */}
                            <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
                                {currentStep > 1 ? (
                                    <SecondaryButton type="button" onClick={handleBack} className="text-xs">
                                        ← Kembali
                                    </SecondaryButton>
                                ) : (
                                    <div />
                                )}

                                {currentStep < 6 ? (
                                    <PrimaryButton
                                        type="button"
                                        onClick={handleNext}
                                        className="text-xs py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100"
                                    >
                                        Lanjut ke {steps[currentStep]?.label} →
                                    </PrimaryButton>
                                ) : (
                                    <PrimaryButton
                                        type="submit"
                                        disabled={processing}
                                        className="text-xs py-2.5 px-6 bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-100 font-bold"
                                    >
                                        {processing ? 'Mengirim Pendaftaran...' : '✓ Kirim Formulir Pendaftaran Sekarang'}
                                    </PrimaryButton>
                                )}
                            </div>
                        </form>
                    </div>
                )}
            </main>
        </div>
    );
}

function ucwords(str: string): string {
    return str.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}
