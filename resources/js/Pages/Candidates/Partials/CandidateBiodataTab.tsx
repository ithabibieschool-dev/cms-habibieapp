import React from 'react';

interface Props {
    profile: {
        student_name: string;
        gender_label: string;
        birth_place?: string | null;
        birth_date_formatted: string | null;
        age_string: string | null;
        nisn?: string | null;
        nik?: string | null;
        religion?: string | null;
        blood_type?: string | null;
        address?: string | null;
        previous_school?: string | null;
        parent_name: string;
        parent_phone: string;
        child_interests_notes?: string | null;
        father?: {
            name: string | null;
            phone: string | null;
            occupation: string | null;
        };
        mother?: {
            name: string | null;
            phone: string | null;
            occupation: string | null;
        };
    };
}

export default function CandidateBiodataTab({ profile }: Props) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Informasi Pribadi Siswa */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                    <span>Informasi Pribadi Calon Siswa</span>
                </h3>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-xs">
                    <div>
                        <dt className="text-slate-400 font-medium">Nama Lengkap</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">{profile.student_name}</dd>
                    </div>
                    <div>
                        <dt className="text-slate-400 font-medium">Jenis Kelamin</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">{profile.gender_label}</dd>
                    </div>
                    <div>
                        <dt className="text-slate-400 font-medium">Tempat, Tanggal Lahir</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">
                            {profile.birth_place ? `${profile.birth_place}, ` : ''}
                            {profile.birth_date_formatted || '-'}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-slate-400 font-medium">Usia Saat Ini</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">{profile.age_string || '-'}</dd>
                    </div>
                    <div>
                        <dt className="text-slate-400 font-medium">NISN</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">{profile.nisn || '-'}</dd>
                    </div>
                    <div>
                        <dt className="text-slate-400 font-medium">NIK</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">{profile.nik || '-'}</dd>
                    </div>
                    <div>
                        <dt className="text-slate-400 font-medium">Agama</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">{profile.religion || '-'}</dd>
                    </div>
                    <div>
                        <dt className="text-slate-400 font-medium">Golongan Darah</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">{profile.blood_type || '-'}</dd>
                    </div>
                    <div className="sm:col-span-2">
                        <dt className="text-slate-400 font-medium">Asal Sekolah</dt>
                        <dd className="font-bold text-slate-800 mt-0.5">{profile.previous_school || '-'}</dd>
                    </div>
                    <div className="sm:col-span-2">
                        <dt className="text-slate-400 font-medium">Alamat Tempat Tinggal</dt>
                        <dd className="font-bold text-slate-800 mt-0.5 leading-relaxed">
                            {profile.address || '-'}
                        </dd>
                    </div>
                </dl>
            </div>

            {/* Data Orang Tua & Wali */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                    <span>Data Orang Tua & Wali</span>
                </h3>

                <div className="space-y-4 text-xs">
                    {/* Ayah */}
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                        <div className="font-bold text-slate-800 text-sm mb-1.5 flex items-center justify-between">
                            <span>Data Ayah</span>
                            <span className="text-[10px] text-slate-400 font-normal">Keluarga</span>
                        </div>
                        <dl className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                                <dt className="text-slate-400">Nama</dt>
                                <dd className="font-semibold text-slate-800 mt-0.5">
                                    {profile.father?.name || profile.parent_name || '-'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-slate-400">Telepon / WhatsApp</dt>
                                <dd className="font-semibold text-slate-800 mt-0.5">
                                    {profile.father?.phone || profile.parent_phone || '-'}
                                </dd>
                            </div>
                            <div className="col-span-2">
                                <dt className="text-slate-400">Pekerjaan</dt>
                                <dd className="font-semibold text-slate-800 mt-0.5">
                                    {profile.father?.occupation || '-'}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    {/* Ibu */}
                    {profile.mother?.name && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                            <div className="font-bold text-slate-800 text-sm mb-1.5 flex items-center justify-between">
                                <span>Data Ibu</span>
                                <span className="text-[10px] text-slate-400 font-normal">Keluarga</span>
                            </div>
                            <dl className="grid grid-cols-2 gap-2 text-xs">
                                <div>
                                    <dt className="text-slate-400">Nama</dt>
                                    <dd className="font-semibold text-slate-800 mt-0.5">
                                        {profile.mother.name}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-slate-400">Telepon / WhatsApp</dt>
                                    <dd className="font-semibold text-slate-800 mt-0.5">
                                        {profile.mother.phone || '-'}
                                    </dd>
                                </div>
                                <div className="col-span-2">
                                    <dt className="text-slate-400">Pekerjaan</dt>
                                    <dd className="font-semibold text-slate-800 mt-0.5">
                                        {profile.mother.occupation || '-'}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    )}

                    {/* Catatan Minat & Bakat */}
                    <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/60">
                        <div className="font-bold text-amber-900 text-xs mb-1">
                            Catatan Minat, Bakat & Preferensi Belajar:
                        </div>
                        <p className="text-slate-700 leading-relaxed">
                            {profile.child_interests_notes || 'Tidak ada catatan minat/kebutuhan khusus yang disampaikan.'}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
