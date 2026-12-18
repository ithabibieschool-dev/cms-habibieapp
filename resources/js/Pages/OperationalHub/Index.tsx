import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import React, { useState } from 'react';

interface Props {
    calendarEvents: Array<{
        id: number;
        title: string;
        event_type: string;
        start_date: string;
        end_date?: string | null;
        location?: string | null;
        description?: string | null;
    }>;
    substitutions: Array<{
        id: number;
        substitute_date: string;
        time_slot?: string | null;
        reason?: string | null;
        status: string;
        absent_teacher?: { id: number; name: string } | null;
        substitute_teacher?: { id: number; name: string } | null;
        school_class?: { id: number; name: string } | null;
        subject?: { id: number; name: string } | null;
    }>;
    medicalRecords: Array<{
        id: number;
        record_date: string;
        record_type: string;
        title: string;
        symptoms_or_notes?: string | null;
        treatment?: string | null;
        student?: { id: number; name: string; nis: string; blood_type?: string | null } | null;
    }>;
    alumni: Array<{
        id: number;
        name: string;
        graduation_year: string;
        next_institution?: string | null;
        major_or_career?: string | null;
        city?: string | null;
    }>;
    facilityBookings: Array<{
        id: number;
        title: string;
        booking_date: string;
        start_time: string;
        end_time: string;
        status: string;
        room?: { id: number; name: string; code?: string | null } | null;
        booker?: { id: number; name: string } | null;
    }>;
    purchaseOrders: Array<{
        id: number;
        po_number: string;
        vendor_name: string;
        order_date: string;
        total_amount: number;
        status: string;
        items_summary: string;
    }>;
    teachers: Array<{ id: number; name: string }>;
    students: Array<{ id: number; name: string; nis: string }>;
    classes: Array<{ id: number; name: string }>;
    subjects: Array<{ id: number; name: string }>;
    rooms: Array<{ id: number; name: string; code?: string | null }>;
}

const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0);

export default function OperationalHubIndex({
    calendarEvents,
    substitutions,
    medicalRecords,
    alumni,
    facilityBookings,
    purchaseOrders,
    teachers,
    students,
    classes,
    subjects,
    rooms,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';

    const [activeTab, setActiveTab] = useState<'calendar' | 'substitution' | 'medical' | 'alumni' | 'booking' | 'po'>('calendar');

    const eventForm = useForm({
        title: '',
        event_type: 'campus_event',
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        location: '',
        description: '',
    });

    const subForm = useForm({
        absent_teacher_id: teachers[0]?.id || '',
        substitute_teacher_id: teachers[1]?.id || '',
        school_class_id: '',
        subject_id: '',
        substitute_date: new Date().toISOString().split('T')[0],
        time_slot: '08:00 - 09:30',
        reason: '',
    });

    const medForm = useForm({
        student_id: students[0]?.id || '',
        record_date: new Date().toISOString().split('T')[0],
        record_type: 'checkup',
        title: '',
        symptoms_or_notes: '',
        treatment: '',
    });

    const alumniForm = useForm({
        name: '',
        graduation_year: String(new Date().getFullYear()),
        next_institution: '',
        major_or_career: '',
        phone: '',
        city: '',
    });

    const bookingForm = useForm({
        room_id: rooms[0]?.id || '',
        title: '',
        booking_date: new Date().toISOString().split('T')[0],
        start_time: '09:00',
        end_time: '11:00',
        notes: '',
    });

    const poForm = useForm({
        vendor_name: '',
        vendor_contact: '',
        order_date: new Date().toISOString().split('T')[0],
        total_amount: 500000,
        items_summary: '',
    });

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Pusat Operasional: Kalender, Guru Pengganti, Medis, Alumni &amp; Fasilitas
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Kalender akademik &amp; acara kampus, penugasan guru pengganti, rekam medis UKS, direktori alumni, reservasi fasilitas, &amp; PO vendor.
                        </p>
                    </div>
                )
            }
        >
            <Head title="Pusat Operasional & Kalender" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5'}>
                {flash?.success && (
                    <div className={isFm27
                        ? 'fm-panel px-3 py-1.5 bg-emerald-100 border-emerald-400 text-emerald-800 text-xs font-bold shrink-0'
                        : 'p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold'
                    }>
                        ✓ {flash.success}
                    </div>
                )}

                <div className={isFm27 ? 'fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2' : 'bg-white p-3 rounded-2xl border border-slate-200 flex flex-wrap items-center gap-1.5'}>
                    {isFm27 && <span className="text-[11px] font-extrabold text-blue-700 uppercase">🗓️ PUSAT OPERASIONAL:</span>}
                    <div className="flex flex-wrap items-center gap-1.5">
                        {[
                            { key: 'calendar', label: `1. Kalender & Event (${calendarEvents.length})` },
                            { key: 'substitution', label: `2. Guru Pengganti (${substitutions.length})` },
                            { key: 'medical', label: `3. Rekam Medis (${medicalRecords.length})` },
                            { key: 'alumni', label: `4. Direktori Alumni (${alumni.length})` },
                            { key: 'booking', label: `5. Booking Fasilitas (${facilityBookings.length})` },
                            { key: 'po', label: `6. PO Vendor (${purchaseOrders.length})` },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setActiveTab(tab.key as any)}
                                className={
                                    isFm27
                                        ? `px-2 py-1 text-[11px] font-bold rounded-sm border transition ${
                                              activeTab === tab.key ? 'bg-slate-800 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                          }`
                                        : `px-3 py-1.5 text-xs font-semibold rounded-xl transition ${
                                              activeTab === tab.key ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                          }`
                                }
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className={isFm27 ? 'flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-3' : 'space-y-4'}>
                    {/* 1. KALENDER & CAMPUS EVENTS */}
                    {activeTab === 'calendar' && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    eventForm.post(route('operational-hub.events.store'), {
                                        preserveScroll: true,
                                        onSuccess: () => eventForm.reset('title', 'location', 'description'),
                                    });
                                }}
                                className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 h-fit"
                            >
                                <h3 className="text-xs font-extrabold uppercase text-slate-900">Tambah Agenda / Event Kampus</h3>
                                <input type="text" required placeholder="Judul Agenda" value={eventForm.data.title} onChange={(e) => eventForm.setData('title', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <select value={eventForm.data.event_type} onChange={(e) => eventForm.setData('event_type', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs">
                                    <option value="campus_event">Acara / Seminar / Lomba</option>
                                    <option value="holiday">Hari Libur Nasional / Sekolah</option>
                                    <option value="exam">Jadwal Ujian / Asesmen</option>
                                    <option value="deadline">Tenggat Akademik / Rapor</option>
                                    <option value="meeting">Rapat / Parent-Teacher Meeting</option>
                                </select>
                                <div className="grid grid-cols-2 gap-2">
                                    <input type="date" required value={eventForm.data.start_date} onChange={(e) => eventForm.setData('start_date', e.target.value)} className="rounded-lg border-slate-300 text-xs" />
                                    <input type="date" value={eventForm.data.end_date} onChange={(e) => eventForm.setData('end_date', e.target.value)} className="rounded-lg border-slate-300 text-xs" />
                                </div>
                                <input type="text" placeholder="Lokasi (Aula / Kampus / Online)" value={eventForm.data.location} onChange={(e) => eventForm.setData('location', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <button type="submit" disabled={eventForm.processing} className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                                    Simpan Agenda
                                </button>
                            </form>

                            <div className="lg:col-span-8 space-y-2.5">
                                {calendarEvents.map((ev) => (
                                    <div key={ev.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase">{ev.event_type}</span>
                                                <span className="font-bold text-sm text-slate-900">{ev.title}</span>
                                            </div>
                                            <div className="text-[11px] text-slate-500 mt-0.5">
                                                📅 {ev.start_date}{ev.end_date ? ` s.d. ${ev.end_date}` : ''} {ev.location ? `• 📍 ${ev.location}` : ''}
                                            </div>
                                        </div>
                                        <button type="button" onClick={() => router.delete(route('operational-hub.events.destroy', ev.id))} className="text-xs font-bold text-rose-600 hover:underline">
                                            Hapus
                                        </button>
                                    </div>
                                ))}
                                {calendarEvents.length === 0 && (
                                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">Belum ada agenda kalender sekolah.</div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 2. GURU PENGGANTI */}
                    {activeTab === 'substitution' && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    subForm.post(route('operational-hub.substitutions.store'), {
                                        preserveScroll: true,
                                        onSuccess: () => subForm.reset('reason'),
                                    });
                                }}
                                className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 h-fit"
                            >
                                <h3 className="text-xs font-extrabold uppercase text-slate-900">Tugaskan Guru Pengganti</h3>
                                <label className="block text-[10px] font-bold text-slate-500">Guru Berhalangan</label>
                                <select value={subForm.data.absent_teacher_id} onChange={(e) => subForm.setData('absent_teacher_id', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs">
                                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                                </select>
                                <label className="block text-[10px] font-bold text-slate-500">Guru Pengganti</label>
                                <select value={subForm.data.substitute_teacher_id} onChange={(e) => subForm.setData('substitute_teacher_id', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs">
                                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                                </select>
                                <div className="grid grid-cols-2 gap-2">
                                    <select value={subForm.data.school_class_id} onChange={(e) => subForm.setData('school_class_id', e.target.value)} className="rounded-lg border-slate-300 text-xs">
                                        <option value="">-- Kelas --</option>
                                        {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                    <select value={subForm.data.subject_id} onChange={(e) => subForm.setData('subject_id', e.target.value)} className="rounded-lg border-slate-300 text-xs">
                                        <option value="">-- Mapel --</option>
                                        {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <input type="date" value={subForm.data.substitute_date} onChange={(e) => subForm.setData('substitute_date', e.target.value)} className="rounded-lg border-slate-300 text-xs" />
                                    <input type="text" placeholder="Jam (08:00-09:30)" value={subForm.data.time_slot} onChange={(e) => subForm.setData('time_slot', e.target.value)} className="rounded-lg border-slate-300 text-xs" />
                                </div>
                                <input type="text" placeholder="Alasan (Izin / Dinas / Sakit)" value={subForm.data.reason} onChange={(e) => subForm.setData('reason', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <button type="submit" disabled={subForm.processing} className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                                    Simpan Penugasan
                                </button>
                            </form>

                            <div className="lg:col-span-8 space-y-2.5">
                                {substitutions.map((s) => (
                                    <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                                        <div>
                                            <div className="font-bold text-slate-900">
                                                {s.absent_teacher?.name} → <span className="text-emerald-700">{s.substitute_teacher?.name}</span>
                                            </div>
                                            <div className="text-[11px] text-slate-500">
                                                {s.substitute_date} ({s.time_slot || 'Fleksibel'}) • {s.school_class?.name || 'Umum'} • {s.subject?.name || '-'}
                                            </div>
                                            {s.reason && <div className="text-[11px] text-slate-400">Alasan: {s.reason}</div>}
                                        </div>
                                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold uppercase text-[10px]">{s.status}</span>
                                    </div>
                                ))}
                                {substitutions.length === 0 && (
                                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">Belum ada penugasan guru pengganti.</div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 3. REKAM MEDIS SISWA */}
                    {activeTab === 'medical' && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    medForm.post(route('operational-hub.medical.store'), {
                                        preserveScroll: true,
                                        onSuccess: () => medForm.reset('title', 'symptoms_or_notes', 'treatment'),
                                    });
                                }}
                                className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 h-fit"
                            >
                                <h3 className="text-xs font-extrabold uppercase text-slate-900">Catat Rekam Medis / UKS</h3>
                                <select value={medForm.data.student_id} onChange={(e) => medForm.setData('student_id', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs">
                                    {students.map((st) => <option key={st.id} value={st.id}>{st.name} ({st.nis})</option>)}
                                </select>
                                <div className="grid grid-cols-2 gap-2">
                                    <input type="date" value={medForm.data.record_date} onChange={(e) => medForm.setData('record_date', e.target.value)} className="rounded-lg border-slate-300 text-xs" />
                                    <select value={medForm.data.record_type} onChange={(e) => medForm.setData('record_type', e.target.value)} className="rounded-lg border-slate-300 text-xs">
                                        <option value="checkup">Pemeriksaan Berkala</option>
                                        <option value="allergy">Alergi / Kondisi Khusus</option>
                                        <option value="clinic_visit">Kunjungan UKS</option>
                                        <option value="immunization">Imunisasi</option>
                                    </select>
                                </div>
                                <input type="text" required placeholder="Judul / Keluhan / Kondisi" value={medForm.data.title} onChange={(e) => medForm.setData('title', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <textarea rows={2} placeholder="Gejala / Catatan Medis..." value={medForm.data.symptoms_or_notes} onChange={(e) => medForm.setData('symptoms_or_notes', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <textarea rows={2} placeholder="Penanganan / Obat..." value={medForm.data.treatment} onChange={(e) => medForm.setData('treatment', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <button type="submit" disabled={medForm.processing} className="w-full py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">
                                    Simpan Rekam Medis
                                </button>
                            </form>

                            <div className="lg:col-span-8 space-y-2.5">
                                {medicalRecords.map((mr) => (
                                    <div key={mr.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-slate-900">{mr.student?.name} — {mr.title}</span>
                                            <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-bold uppercase text-[10px]">{mr.record_type} • {mr.record_date}</span>
                                        </div>
                                        {mr.symptoms_or_notes && <p className="text-slate-600">{mr.symptoms_or_notes}</p>}
                                        {mr.treatment && <p className="text-[11px] text-emerald-700 font-semibold">Penanganan: {mr.treatment}</p>}
                                    </div>
                                ))}
                                {medicalRecords.length === 0 && (
                                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">Belum ada catatan rekam medis siswa.</div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 4. DIREKTORI ALUMNI */}
                    {activeTab === 'alumni' && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    alumniForm.post(route('operational-hub.alumni.store'), {
                                        preserveScroll: true,
                                        onSuccess: () => alumniForm.reset('name', 'next_institution', 'major_or_career', 'phone', 'city'),
                                    });
                                }}
                                className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 h-fit"
                            >
                                <h3 className="text-xs font-extrabold uppercase text-slate-900">Tambah Profil Alumni</h3>
                                <input type="text" required placeholder="Nama Lengkap Alumni" value={alumniForm.data.name} onChange={(e) => alumniForm.setData('name', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <input type="text" required placeholder="Tahun Lulus (mis: 2025)" value={alumniForm.data.graduation_year} onChange={(e) => alumniForm.setData('graduation_year', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <input type="text" placeholder="Kampus / Sekolah Lanjutan / Perusahaan" value={alumniForm.data.next_institution} onChange={(e) => alumniForm.setData('next_institution', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <input type="text" placeholder="Jurusan / Bidang Karier" value={alumniForm.data.major_or_career} onChange={(e) => alumniForm.setData('major_or_career', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <div className="grid grid-cols-2 gap-2">
                                    <input type="text" placeholder="No. WA/HP" value={alumniForm.data.phone} onChange={(e) => alumniForm.setData('phone', e.target.value)} className="rounded-lg border-slate-300 text-xs" />
                                    <input type="text" placeholder="Kota Domisili" value={alumniForm.data.city} onChange={(e) => alumniForm.setData('city', e.target.value)} className="rounded-lg border-slate-300 text-xs" />
                                </div>
                                <button type="submit" disabled={alumniForm.processing} className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                                    Simpan Alumni
                                </button>
                            </form>

                            <div className="lg:col-span-8 space-y-2.5">
                                {alumni.map((al) => (
                                    <div key={al.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between text-xs">
                                        <div>
                                            <div className="font-bold text-sm text-slate-900">{al.name} <span className="text-xs text-indigo-700">(Angkatan {al.graduation_year})</span></div>
                                            <div className="text-slate-600">{al.next_institution || '-'} • {al.major_or_career || '-'}</div>
                                        </div>
                                        {al.city && <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">{al.city}</span>}
                                    </div>
                                ))}
                                {alumni.length === 0 && (
                                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">Belum ada data alumni terdaftar.</div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 5. BOOKING FASILITAS */}
                    {activeTab === 'booking' && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    bookingForm.post(route('operational-hub.bookings.store'), {
                                        preserveScroll: true,
                                        onSuccess: () => bookingForm.reset('title', 'notes'),
                                    });
                                }}
                                className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 h-fit"
                            >
                                <h3 className="text-xs font-extrabold uppercase text-slate-900">Reservasi Fasilitas Bersama</h3>
                                <select value={bookingForm.data.room_id} onChange={(e) => bookingForm.setData('room_id', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs">
                                    {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                                </select>
                                <input type="text" required placeholder="Keperluan / Nama Kegiatan" value={bookingForm.data.title} onChange={(e) => bookingForm.setData('title', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <input type="date" required value={bookingForm.data.booking_date} onChange={(e) => bookingForm.setData('booking_date', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <div className="grid grid-cols-2 gap-2">
                                    <input type="time" value={bookingForm.data.start_time} onChange={(e) => bookingForm.setData('start_time', e.target.value)} className="rounded-lg border-slate-300 text-xs" />
                                    <input type="time" value={bookingForm.data.end_time} onChange={(e) => bookingForm.setData('end_time', e.target.value)} className="rounded-lg border-slate-300 text-xs" />
                                </div>
                                <button type="submit" disabled={bookingForm.processing} className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                                    Ajukan Reservasi
                                </button>
                            </form>

                            <div className="lg:col-span-8 space-y-2.5">
                                {facilityBookings.map((fb) => (
                                    <div key={fb.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                                        <div>
                                            <div className="font-bold text-slate-900">{fb.title} — <span className="text-indigo-700">{fb.room?.name}</span></div>
                                            <div className="text-[11px] text-slate-500">{fb.booking_date} ({fb.start_time} - {fb.end_time}) • Pemohon: {fb.booker?.name}</div>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            {fb.status === 'pending' ? (
                                                <>
                                                    <button type="button" onClick={() => router.patch(route('operational-hub.bookings.status', fb.id), { status: 'approved' })} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold text-[11px]">Setujui</button>
                                                    <button type="button" onClick={() => router.patch(route('operational-hub.bookings.status', fb.id), { status: 'rejected' })} className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[11px]">Tolak</button>
                                                </>
                                            ) : (
                                                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">{fb.status}</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {facilityBookings.length === 0 && (
                                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">Belum ada reservasi fasilitas.</div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 6. PURCHASE ORDER (PO) VENDOR */}
                    {activeTab === 'po' && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    poForm.post(route('operational-hub.po.store'), {
                                        preserveScroll: true,
                                        onSuccess: () => poForm.reset('vendor_name', 'vendor_contact', 'items_summary'),
                                    });
                                }}
                                className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 h-fit"
                            >
                                <h3 className="text-xs font-extrabold uppercase text-slate-900">Buat Purchase Order (PO)</h3>
                                <input type="text" required placeholder="Nama Pemasok / Vendor" value={poForm.data.vendor_name} onChange={(e) => poForm.setData('vendor_name', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <input type="text" placeholder="Kontak Vendor (HP/Email)" value={poForm.data.vendor_contact} onChange={(e) => poForm.setData('vendor_contact', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <div className="grid grid-cols-2 gap-2">
                                    <input type="date" required value={poForm.data.order_date} onChange={(e) => poForm.setData('order_date', e.target.value)} className="rounded-lg border-slate-300 text-xs" />
                                    <input type="number" required min={0} placeholder="Total Nominal" value={poForm.data.total_amount} onChange={(e) => poForm.setData('total_amount', Number(e.target.value))} className="rounded-lg border-slate-300 text-xs" />
                                </div>
                                <textarea rows={3} required placeholder="Daftar barang & kuantitas..." value={poForm.data.items_summary} onChange={(e) => poForm.setData('items_summary', e.target.value)} className="w-full rounded-lg border-slate-300 text-xs" />
                                <button type="submit" disabled={poForm.processing} className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                                    Terbitkan Purchase Order
                                </button>
                            </form>

                            <div className="lg:col-span-8 space-y-2.5">
                                {purchaseOrders.map((po) => (
                                    <div key={po.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                                        <div>
                                            <div className="font-bold text-slate-900">{po.po_number} — {po.vendor_name}</div>
                                            <div className="text-[11px] text-slate-500">{po.order_date} • {po.items_summary}</div>
                                            <div className="font-extrabold text-indigo-700 mt-0.5">{formatRupiah(po.total_amount)}</div>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            {po.status === 'ordered' && (
                                                <button type="button" onClick={() => router.patch(route('operational-hub.po.status', po.id), { status: 'received' })} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold text-[11px]">
                                                    ✓ Tandai Diterima
                                                </button>
                                            )}
                                            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">{po.status}</span>
                                        </div>
                                    </div>
                                ))}
                                {purchaseOrders.length === 0 && (
                                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">Belum ada Purchase Order vendor.</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
