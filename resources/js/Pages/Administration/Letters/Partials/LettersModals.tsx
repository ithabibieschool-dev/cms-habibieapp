import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import {
    IncomingLetterItem,
    LetterTemplateItem,
    OfficialLetterItem,
    Student,
} from '@/types';
import React, { FormEventHandler } from 'react';

interface LettersModalsProps {
    templates: LetterTemplateItem[];
    students: Array<Student & { current_class?: { name: string } | null }>;
    selectedStudent?: (Student & { current_class?: { name: string } | null }) | null;
    selectedTemplate?: LetterTemplateItem | null;

    showCreateModal: boolean;
    setShowCreateModal: (v: boolean) => void;
    createForm: any;
    handleCreateLetter: FormEventHandler;

    showIncomingModal: boolean;
    setShowIncomingModal: (v: boolean) => void;
    incomingForm: any;
    handleCreateIncomingLetter: FormEventHandler;

    showDispositionModal: boolean;
    setShowDispositionModal: (v: boolean) => void;
    activeIncoming: IncomingLetterItem | null;
    dispositionForm: any;
    handleUpdateDisposition: FormEventHandler;

    showCancelModal: boolean;
    setShowCancelModal: (v: boolean) => void;
    activeLetter: OfficialLetterItem | null;
    cancelForm: any;
    handleCancelLetter: FormEventHandler;

    showQrModal: boolean;
    setShowQrModal: (v: boolean) => void;

    showPreviewModal: boolean;
    setShowPreviewModal: (v: boolean) => void;
    schoolName: string;
    schoolNpsn: string;
    schoolAddress: string;
    schoolPhone: string;
    schoolEmail: string;
    schoolPrincipal: string;

    showDeleteIncomingModal: boolean;
    setShowDeleteIncomingModal: (v: boolean) => void;
    handleDeleteIncoming: () => void;
}

export default function LettersModals({
    templates,
    students,
    selectedStudent,
    selectedTemplate,
    showCreateModal,
    setShowCreateModal,
    createForm,
    handleCreateLetter,
    showIncomingModal,
    setShowIncomingModal,
    incomingForm,
    handleCreateIncomingLetter,
    showDispositionModal,
    setShowDispositionModal,
    activeIncoming,
    dispositionForm,
    handleUpdateDisposition,
    showCancelModal,
    setShowCancelModal,
    activeLetter,
    cancelForm,
    handleCancelLetter,
    showQrModal,
    setShowQrModal,
    showPreviewModal,
    setShowPreviewModal,
    schoolName,
    schoolNpsn,
    schoolAddress,
    schoolPhone,
    schoolEmail,
    schoolPrincipal,
    showDeleteIncomingModal,
    setShowDeleteIncomingModal,
    handleDeleteIncoming,
}: LettersModalsProps) {
    return (
        <>
            {/* MODAL 1: TERBITKAN E-SURAT RESMI BARU */}
            <Modal show={showCreateModal} onClose={() => setShowCreateModal(false)} maxWidth="2xl">
                <form onSubmit={handleCreateLetter} className="p-6">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Terbitkan E-Surat Resmi Sekolah
                            </h2>
                            <p className="text-xs text-slate-500">
                                Nomor surat akan digenerate secara otomatis sesuai urutan kalender dinas.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowCreateModal(false)}
                            className="text-slate-400 hover:text-slate-600 font-bold text-lg"
                        >
                            &times;
                        </button>
                    </div>

                    <div className="mt-4 space-y-4 text-xs">
                        <div>
                            <InputLabel htmlFor="letter_template_id" value="Pilih Templat Dokumen Resmi *" />
                            <select
                                id="letter_template_id"
                                value={createForm.data.letter_template_id}
                                onChange={(e) => createForm.setData('letter_template_id', Number(e.target.value))}
                                className="mt-1 w-full text-xs border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                {templates.map((tpl) => (
                                    <option key={tpl.id} value={tpl.id}>
                                        {tpl.name} ({tpl.code.toUpperCase()})
                                    </option>
                                ))}
                            </select>
                            <InputError message={createForm.errors.letter_template_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="student_id" value="Pilih Siswa Penerima *" />
                            <select
                                id="student_id"
                                value={createForm.data.student_id || ''}
                                onChange={(e) => createForm.setData('student_id', e.target.value ? Number(e.target.value) : null)}
                                className="mt-1 w-full text-xs border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">-- Pilih Siswa --</option>
                                {students.map((st) => (
                                    <option key={st.id} value={st.id}>
                                        {st.name} ({st.nis || 'No NIS'} - {st.current_class?.name || 'Fase Fondasi'})
                                    </option>
                                ))}
                            </select>
                            <InputError message={createForm.errors.student_id} className="mt-1" />

                            {selectedStudent && (
                                <div className="mt-2 p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                                    <div>
                                        <p className="font-bold text-slate-800">{selectedStudent.name}</p>
                                        <p className="text-[11px] text-slate-500">
                                            NIS: {selectedStudent.nis || '-'} • NISN: {selectedStudent.nisn || '-'} • Kelas: {selectedStudent.current_class?.name || 'Fase Fondasi A'}
                                        </p>
                                        <p className="text-[11px] text-slate-400">
                                            Jalur: {selectedStudent.learning_type === 'homeschooling' ? 'Homeschooling / Belajar Mandiri' : 'Reguler'}
                                        </p>
                                    </div>
                                    <span className="px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-bold text-[10px] uppercase">
                                        Aktif Terdaftar
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="letter_date" value="Tanggal Surat Terbit *" />
                                <TextInput
                                    id="letter_date"
                                    type="date"
                                    value={createForm.data.letter_date}
                                    onChange={(e) => createForm.setData('letter_date', e.target.value)}
                                    className="mt-1 w-full text-xs"
                                    required
                                />
                                <InputError message={createForm.errors.letter_date} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="valid_until" value="Masa Berlaku (Opsional)" />
                                <TextInput
                                    id="valid_until"
                                    type="date"
                                    value={createForm.data.valid_until}
                                    onChange={(e) => createForm.setData('valid_until', e.target.value)}
                                    className="mt-1 w-full text-xs"
                                />
                                <span className="text-[10px] text-slate-400">Kosongkan jika berlaku permanen.</span>
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="purpose" value="Keperluan / Peruntukan Surat *" />
                            <TextInput
                                id="purpose"
                                value={createForm.data.purpose}
                                onChange={(e) => createForm.setData('purpose', e.target.value)}
                                placeholder="Contoh: Persyaratan Beasiswa Pendidikan, Pendaftaran Lomba, Pindah Domisili"
                                className="mt-1 w-full text-xs"
                                required
                            />
                            <InputError message={createForm.errors.purpose} className="mt-1" />
                        </div>

                        {selectedTemplate?.code === 'sk_mutasi' && (
                            <div className="p-3.5 bg-amber-50/60 border border-amber-200 rounded-xl space-y-3">
                                <h4 className="font-bold text-amber-900 text-xs flex items-center gap-1.5">
                                    <span>⚠️</span> Parameter Tambahan Surat Mutasi / Pindah Sekolah
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <InputLabel htmlFor="sekolah_tujuan" value="Nama Sekolah Tujuan *" />
                                        <TextInput
                                            id="sekolah_tujuan"
                                            value={createForm.data.custom_variables.sekolah_tujuan || ''}
                                            onChange={(e) =>
                                                createForm.setData('custom_variables', {
                                                    ...createForm.data.custom_variables,
                                                    sekolah_tujuan: e.target.value,
                                                })
                                            }
                                            placeholder="Contoh: SMA Negeri 1 Denpasar"
                                            className="mt-1 w-full text-xs"
                                        />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="kota_tujuan" value="Kota / Kabupaten Tujuan" />
                                        <TextInput
                                            id="kota_tujuan"
                                            value={createForm.data.custom_variables.kota_tujuan || ''}
                                            onChange={(e) =>
                                                createForm.setData('custom_variables', {
                                                    ...createForm.data.custom_variables,
                                                    kota_tujuan: e.target.value,
                                                })
                                            }
                                            placeholder="Contoh: Kota Denpasar, Bali"
                                            className="mt-1 w-full text-xs"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <InputLabel htmlFor="alasan_pindah" value="Alasan Kepindahan Siswa" />
                                    <TextInput
                                        id="alasan_pindah"
                                        value={createForm.data.custom_variables.alasan_pindah || ''}
                                        onChange={(e) =>
                                            createForm.setData('custom_variables', {
                                                ...createForm.data.custom_variables,
                                                alasan_pindah: e.target.value,
                                            })
                                        }
                                        placeholder="Contoh: Mengikuti perpindahan tugas kedinasan orang tua"
                                        className="mt-1 w-full text-xs"
                                    />
                                </div>
                            </div>
                        )}

                        {selectedTemplate?.code === 'sk_dispensasi' && (
                            <div className="p-3.5 bg-blue-50/60 border border-blue-200 rounded-xl space-y-3">
                                <h4 className="font-bold text-blue-900 text-xs flex items-center gap-1.5">
                                    <span>ℹ️</span> Parameter Tambahan Surat Izin / Dispensasi
                                </h4>
                                <div>
                                    <InputLabel htmlFor="nama_kegiatan" value="Nama Acara / Kompetisi / Kegiatan *" />
                                    <TextInput
                                        id="nama_kegiatan"
                                        value={createForm.data.custom_variables.nama_kegiatan || ''}
                                        onChange={(e) =>
                                            createForm.setData('custom_variables', {
                                                ...createForm.data.custom_variables,
                                                nama_kegiatan: e.target.value,
                                            })
                                        }
                                        placeholder="Contoh: Olimpiade Sains Nasional (OSN) Tingkat Provinsi"
                                        className="mt-1 w-full text-xs"
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <InputLabel htmlFor="tanggal_mulai" value="Tanggal Mulai Dispensasi" />
                                        <TextInput
                                            id="tanggal_mulai"
                                            type="date"
                                            value={createForm.data.custom_variables.tanggal_mulai || ''}
                                            onChange={(e) =>
                                                createForm.setData('custom_variables', {
                                                    ...createForm.data.custom_variables,
                                                    tanggal_mulai: e.target.value,
                                                })
                                            }
                                            className="mt-1 w-full text-xs"
                                        />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="tanggal_selesai" value="Tanggal Selesai" />
                                        <TextInput
                                            id="tanggal_selesai"
                                            type="date"
                                            value={createForm.data.custom_variables.tanggal_selesai || ''}
                                            onChange={(e) =>
                                                createForm.setData('custom_variables', {
                                                    ...createForm.data.custom_variables,
                                                    tanggal_selesai: e.target.value,
                                                })
                                            }
                                            className="mt-1 w-full text-xs"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div>
                            <InputLabel htmlFor="notes" value="Catatan Internal Arsip (Opsional)" />
                            <TextInput
                                id="notes"
                                value={createForm.data.notes}
                                onChange={(e) => createForm.setData('notes', e.target.value)}
                                placeholder="Misal: Sudah melunasi tanggungan SPP sampai bulan berjalan"
                                className="mt-1 w-full text-xs"
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <SecondaryButton
                            type="button"
                            onClick={() => setShowCreateModal(false)}
                            className="text-xs"
                        >
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            type="submit"
                            disabled={createForm.processing}
                            className="text-xs py-2 bg-indigo-600 hover:bg-indigo-700"
                        >
                            {createForm.processing ? 'Menerbitkan...' : 'Terbitkan Dokumen Resmi'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* MODAL 2: CATAT SURAT MASUK */}
            <Modal show={showIncomingModal} onClose={() => setShowIncomingModal(false)} maxWidth="2xl">
                <form onSubmit={handleCreateIncomingLetter} className="p-6">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Catat Surat Masuk Fisik / Digital
                            </h2>
                            <p className="text-xs text-slate-500">
                                Nomor agenda akan dibuat otomatis dan dapat langsung didisposisikan ke pimpinan.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowIncomingModal(false)}
                            className="text-slate-400 hover:text-slate-600 font-bold text-lg"
                        >
                            &times;
                        </button>
                    </div>

                    <div className="mt-4 space-y-4 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="reference_number" value="Nomor Surat Asal *" />
                                <TextInput
                                    id="reference_number"
                                    value={incomingForm.data.reference_number}
                                    onChange={(e) => incomingForm.setData('reference_number', e.target.value)}
                                    placeholder="Contoh: 420/DISDIK/X/2026"
                                    className="mt-1 w-full text-xs"
                                    required
                                />
                                <InputError message={incomingForm.errors.reference_number} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="sender" value="Instansi / Pihak Pengirim *" />
                                <TextInput
                                    id="sender"
                                    value={incomingForm.data.sender}
                                    onChange={(e) => incomingForm.setData('sender', e.target.value)}
                                    placeholder="Contoh: Dinas Pendidikan Pemuda dan Olahraga"
                                    className="mt-1 w-full text-xs"
                                    required
                                />
                                <InputError message={incomingForm.errors.sender} className="mt-1" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="recipient" value="Ditujukan Kepada *" />
                                <TextInput
                                    id="recipient"
                                    value={incomingForm.data.recipient}
                                    onChange={(e) => incomingForm.setData('recipient', e.target.value)}
                                    placeholder="Kepala Sekolah / Ketua Yayasan"
                                    className="mt-1 w-full text-xs"
                                    required
                                />
                                <InputError message={incomingForm.errors.recipient} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="urgency" value="Tingkat Urgensi *" />
                                <select
                                    id="urgency"
                                    value={incomingForm.data.urgency}
                                    onChange={(e) =>
                                        incomingForm.setData('urgency', e.target.value as 'biasa' | 'penting' | 'segera' | 'rahasia')
                                    }
                                    className="mt-1 w-full text-xs border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="biasa">Biasa</option>
                                    <option value="penting">Penting</option>
                                    <option value="segera">Segera / Mendesak</option>
                                    <option value="rahasia">Rahasia</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="letter_date_incoming" value="Tanggal Surat Asal *" />
                                <TextInput
                                    id="letter_date_incoming"
                                    type="date"
                                    value={incomingForm.data.letter_date}
                                    onChange={(e) => incomingForm.setData('letter_date', e.target.value)}
                                    className="mt-1 w-full text-xs"
                                    required
                                />
                                <InputError message={incomingForm.errors.letter_date} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="received_date" value="Tanggal Diterima Sekolah *" />
                                <TextInput
                                    id="received_date"
                                    type="date"
                                    value={incomingForm.data.received_date}
                                    onChange={(e) => incomingForm.setData('received_date', e.target.value)}
                                    className="mt-1 w-full text-xs"
                                    required
                                />
                                <InputError message={incomingForm.errors.received_date} className="mt-1" />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="subject" value="Perihal / Ringkasan Surat *" />
                            <textarea
                                id="subject"
                                rows={2}
                                value={incomingForm.data.subject}
                                onChange={(e) => incomingForm.setData('subject', e.target.value)}
                                placeholder="Tuliskan pokok perihal surat secara lengkap..."
                                className="mt-1 w-full text-xs border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-indigo-500"
                                required
                            />
                            <InputError message={incomingForm.errors.subject} className="mt-1" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                            <div>
                                <InputLabel htmlFor="disposition_to" value="Disposisi Ke (Opsional)" />
                                <TextInput
                                    id="disposition_to"
                                    value={incomingForm.data.disposition_to}
                                    onChange={(e) => incomingForm.setData('disposition_to', e.target.value)}
                                    placeholder="Contoh: Waka Kesiswaan, Tata Usaha"
                                    className="mt-1 w-full text-xs"
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="disposition_notes" value="Petunjuk / Catatan Disposisi" />
                                <TextInput
                                    id="disposition_notes"
                                    value={incomingForm.data.disposition_notes}
                                    onChange={(e) => incomingForm.setData('disposition_notes', e.target.value)}
                                    placeholder="Contoh: Harap ditindaklanjuti dan buatkan laporan"
                                    className="mt-1 w-full text-xs"
                                />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="file" value="Unggah Berkas Fisik / Pindaian PDF (Maks 5MB)" />
                            <input
                                id="file"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => incomingForm.setData('file', e.target.files?.[0] || null)}
                                className="mt-1 block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                            />
                            <InputError message={incomingForm.errors.file} className="mt-1" />
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <SecondaryButton
                            type="button"
                            onClick={() => setShowIncomingModal(false)}
                            className="text-xs"
                        >
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            type="submit"
                            disabled={incomingForm.processing}
                            className="text-xs py-2 bg-indigo-600 hover:bg-indigo-700"
                        >
                            {incomingForm.processing ? 'Menyimpan...' : 'Simpan ke Buku Agenda'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* MODAL 3: LEMBAR DISPOSISI PIMPINAN */}
            <Modal show={showDispositionModal} onClose={() => setShowDispositionModal(false)} maxWidth="md">
                <form onSubmit={handleUpdateDisposition} className="p-6">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <h3 className="text-base font-bold text-slate-900">
                            Lembar Disposisi Surat Masuk
                        </h3>
                        <button
                            type="button"
                            onClick={() => setShowDispositionModal(false)}
                            className="text-slate-400 hover:text-slate-600 font-bold"
                        >
                            &times;
                        </button>
                    </div>

                    {activeIncoming && (
                        <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
                            <p className="font-mono text-[11px] font-bold text-indigo-700">
                                Agenda: {activeIncoming.agenda_number}
                            </p>
                            <p className="font-semibold text-slate-800">{activeIncoming.sender}</p>
                            <p className="text-slate-500 text-[11px] line-clamp-2 italic">
                                "{activeIncoming.subject}"
                            </p>
                        </div>
                    )}

                    <div className="mt-4 space-y-3 text-xs">
                        <div>
                            <InputLabel htmlFor="disp_to" value="Disposisikan Kepada (Pejabat / Bagian) *" />
                            <TextInput
                                id="disp_to"
                                value={dispositionForm.data.disposition_to}
                                onChange={(e) => dispositionForm.setData('disposition_to', e.target.value)}
                                placeholder="Contoh: Waka Kurikulum / Tim Kesiswaan / Bendahara"
                                className="mt-1 w-full text-xs"
                                required
                            />
                            <InputError message={dispositionForm.errors.disposition_to} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="disp_notes" value="Petunjuk / Instruksi Tindak Lanjut" />
                            <textarea
                                id="disp_notes"
                                rows={3}
                                value={dispositionForm.data.disposition_notes}
                                onChange={(e) => dispositionForm.setData('disposition_notes', e.target.value)}
                                placeholder="Contoh: Koordinasikan jadwal pertemuan, siapkan kelengkapan administrasi..."
                                className="mt-1 w-full text-xs border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <InputError message={dispositionForm.errors.disposition_notes} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="disp_status" value="Status Tindak Lanjut Agenda *" />
                            <select
                                id="disp_status"
                                value={dispositionForm.data.status}
                                onChange={(e) =>
                                    dispositionForm.setData(
                                        'status',
                                        e.target.value as 'diterima' | 'didisposisikan' | 'diproses' | 'selesai'
                                    )
                                }
                                className="mt-1 w-full text-xs border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="didisposisikan">Didisposisikan (Menunggu Tindak Lanjut)</option>
                                <option value="diproses">Sedang Diproses Tim</option>
                                <option value="selesai">Selesai Ditindaklanjuti & Arsip</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                        <SecondaryButton
                            type="button"
                            onClick={() => setShowDispositionModal(false)}
                            className="text-xs"
                        >
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            type="submit"
                            disabled={dispositionForm.processing}
                            className="text-xs py-2 bg-indigo-600 hover:bg-indigo-700"
                        >
                            {dispositionForm.processing ? 'Menyimpan...' : 'Perbarui Disposisi'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* MODAL 4: PEMBATALAN SURAT KELUAR RESMI */}
            <Modal show={showCancelModal} onClose={() => setShowCancelModal(false)} maxWidth="md">
                <form onSubmit={handleCancelLetter} className="p-6">
                    <div className="flex items-center gap-3 pb-3 border-b border-slate-100 text-rose-600">
                        <span className="p-2 bg-rose-100 rounded-xl">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </span>
                        <div>
                            <h3 className="text-base font-bold text-slate-900">
                                Batalkan Surat Keluar Resmi
                            </h3>
                            <p className="text-xs text-slate-500">
                                Tindakan ini akan menandai surat sebagai tidak berlaku dan membatalkan validasi QR publiknya.
                            </p>
                        </div>
                    </div>

                    {activeLetter && (
                        <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
                            <p className="font-mono font-bold text-slate-800">
                                No: {activeLetter.letter_number}
                            </p>
                            <p className="text-slate-600">{activeLetter.title}</p>
                            <p className="text-slate-400 text-[11px]">
                                Siswa: {activeLetter.student?.name || '-'}
                            </p>
                        </div>
                    )}

                    <div className="mt-4 space-y-2 text-xs">
                        <InputLabel htmlFor="reason" value="Alasan Pembatalan Surat Resmi *" />
                        <textarea
                            id="reason"
                            rows={3}
                            value={cancelForm.data.reason}
                            onChange={(e) => cancelForm.setData('reason', e.target.value)}
                            placeholder="Tuliskan alasan pembatalan secara resmi (misal: Ada kekeliruan biodata/nomor identitas siswa)..."
                            className="w-full text-xs border-slate-300 rounded-lg focus:border-rose-500 focus:ring-rose-500"
                            required
                        />
                        <InputError message={cancelForm.errors.reason} className="mt-1" />
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                        <SecondaryButton
                            type="button"
                            onClick={() => setShowCancelModal(false)}
                            className="text-xs"
                        >
                            Tutup
                        </SecondaryButton>
                        <DangerButton
                            type="submit"
                            disabled={cancelForm.processing}
                            className="text-xs py-2"
                        >
                            {cancelForm.processing ? 'Membatalkan...' : 'Ya, Batalkan Surat'}
                        </DangerButton>
                    </div>
                </form>
            </Modal>

            {/* MODAL 5: QUICK POPUP QR SCAN VERIFIKASI */}
            <Modal show={showQrModal} onClose={() => setShowQrModal(false)} maxWidth="sm">
                <div className="p-6 text-center">
                    <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-2xl mx-auto flex items-center justify-center text-indigo-600 mb-3">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                        </svg>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">
                        QR Code Keaslian Dokumen
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                        Pindai QR ini untuk membuka halaman verifikasi keabsahan surat resmi di peramban publik.
                    </p>

                    {activeLetter && (
                        <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                            <div className="bg-white p-3 rounded-xl border border-slate-200 inline-block shadow-sm">
                                <img
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                                        `${window.location.origin}/verify-letter/${activeLetter.verification_code}`
                                    )}`}
                                    alt="QR Code Verifikasi"
                                    className="w-40 h-40 mx-auto"
                                />
                            </div>

                            <div className="font-mono text-xs font-bold text-indigo-700 bg-white px-2 py-1 rounded border border-indigo-100 inline-block">
                                {activeLetter.verification_code}
                            </div>

                            <p className="font-semibold text-slate-800 text-xs">
                                {activeLetter.letter_number}
                            </p>

                            <a
                                href={`/verify-letter/${activeLetter.verification_code}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-bold underline"
                            >
                                <span>Buka Halaman Validasi Publik ↗</span>
                            </a>
                        </div>
                    )}

                    <div className="mt-5">
                        <SecondaryButton
                            onClick={() => setShowQrModal(false)}
                            className="w-full text-xs justify-center py-2"
                        >
                            Tutup
                        </SecondaryButton>
                    </div>
                </div>
            </Modal>

            {/* MODAL 6: PRATINJAU & CETAK DOKUMEN A4 E-SURAT DINAS */}
            <Modal show={showPreviewModal} onClose={() => setShowPreviewModal(false)} maxWidth="2xl">
                <style>{`
                    @media print {
                        body * {
                            visibility: hidden !important;
                        }
                        #official-letter-printable-area, #official-letter-printable-area * {
                            visibility: visible !important;
                        }
                        #official-letter-printable-area {
                            position: absolute !important;
                            left: 0 !important;
                            top: 0 !important;
                            width: 100% !important;
                            margin: 0 !important;
                            padding: 15mm 20mm !important;
                            background: white !important;
                            box-shadow: none !important;
                            border: none !important;
                        }
                        .no-print {
                            display: none !important;
                        }
                        @page {
                            size: A4 portrait;
                            margin: 10mm;
                        }
                    }
                `}</style>
                <div className="p-6">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-200 no-print">
                        <div className="flex items-center gap-2">
                            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                            </span>
                            <div>
                                <h3 className="text-base font-bold text-slate-900">
                                    Pratinjau Lembar Surat Resmi (Standar Dinas A4)
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Siap dicetak dengan kop surat dinas, stempel QR verifikasi, dan ttd digital kepala sekolah.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <PrimaryButton
                                onClick={() => window.print()}
                                className="gap-2 text-xs py-2 bg-indigo-600 hover:bg-indigo-700"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                <span>Cetak Dokumen A4</span>
                            </PrimaryButton>

                            <SecondaryButton
                                onClick={() => setShowPreviewModal(false)}
                                className="text-xs py-2"
                            >
                                Tutup
                            </SecondaryButton>
                        </div>
                    </div>

                    {activeLetter && (
                        <div id="official-letter-printable-area" className="mt-4 p-8 bg-white border border-slate-300 shadow-lg rounded-xl max-w-3xl mx-auto font-serif text-slate-900 leading-relaxed text-sm">
                            <div className="flex items-center gap-4 pb-3 border-b-4 border-double border-slate-900">
                                <div className="w-20 h-20 shrink-0 flex items-center justify-center font-sans font-black text-indigo-700 border-2 border-indigo-700 rounded-2xl bg-indigo-50/50 p-2">
                                    <div className="text-center">
                                        <span className="block text-xl">SKB</span>
                                        <span className="block text-[8px] tracking-widest uppercase">OFFICIAL</span>
                                    </div>
                                </div>
                                <div className="text-center flex-1 font-sans">
                                    <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
                                        YAYASAN PEMBINA PENDIDIKAN KARAKTER BANGSA
                                    </h2>
                                    <h1 className="text-xl font-black uppercase tracking-tight text-slate-900">
                                        {schoolName}
                                    </h1>
                                    <p className="text-xs text-slate-600 mt-0.5">
                                        NPSN: {schoolNpsn} • Status: Terakreditasi A (Unggul)
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                        Alamat: {schoolAddress}
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                        Telp: {schoolPhone} • Email: {schoolEmail}
                                    </p>
                                </div>
                            </div>

                            <div className="text-center my-6">
                                <h3 className="font-bold text-base uppercase underline tracking-wider">
                                    {activeLetter.title}
                                </h3>
                                <p className="font-mono text-xs font-semibold text-slate-700 mt-1">
                                    Nomor: {activeLetter.letter_number}
                                </p>
                            </div>

                            <p className="mb-4 text-justify">
                                Yang bertanda tangan di bawah ini, Kepala {schoolName}, menerangkan dengan sesungguhnya bahwa:
                            </p>

                            {activeLetter.student && (
                                <table className="w-full text-xs mb-4 border-collapse ml-4">
                                    <tbody>
                                        <tr>
                                            <td className="py-1 w-44 font-semibold">Nama Lengkap Siswa</td>
                                            <td className="w-4">:</td>
                                            <td className="font-bold uppercase">{activeLetter.student.name}</td>
                                        </tr>
                                        <tr>
                                            <td className="py-1 font-semibold">Nomor Induk Siswa (NIS)</td>
                                            <td>:</td>
                                            <td className="font-mono">{activeLetter.student.nis || '-'}</td>
                                        </tr>
                                        <tr>
                                            <td className="py-1 font-semibold">NISN</td>
                                            <td>:</td>
                                            <td className="font-mono">{activeLetter.student.nisn || '-'}</td>
                                        </tr>
                                        <tr>
                                            <td className="py-1 font-semibold">Tempat, Tanggal Lahir</td>
                                            <td>:</td>
                                            <td>
                                                {(activeLetter.student.birth_place || 'Nusantara') + ', ' + (activeLetter.student.birth_date || '-')}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="py-1 font-semibold">Rombel / Kelas</td>
                                            <td>:</td>
                                            <td>{activeLetter.student.current_class?.name || 'Fase Fondasi A'}</td>
                                        </tr>
                                        <tr>
                                            <td className="py-1 font-semibold">Jalur Pembelajaran</td>
                                            <td>:</td>
                                            <td>
                                                {activeLetter.student.learning_type === 'homeschooling'
                                                    ? 'Homeschooling / Belajar Mandiri Terbimbing'
                                                    : 'Reguler'}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            )}

                            <div className="mb-6 text-justify leading-relaxed whitespace-pre-line text-xs font-serif">
                                {activeLetter.content_html}
                            </div>

                            <p className="mb-8 text-justify">
                                Demikian surat keterangan dinas ini kami terbitkan dengan sebenarnya untuk dipergunakan sebagaimana mestinya bagi keperluan: <strong>"{activeLetter.purpose}"</strong>.
                            </p>

                            <div className="flex items-end justify-between pt-4 mt-6">
                                <div className="flex items-center gap-3 border border-slate-300 p-2.5 rounded-xl bg-slate-50/50">
                                    <img
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(
                                            `${window.location.origin}/verify-letter/${activeLetter.verification_code}`
                                        )}`}
                                        alt="QR Validasi Dokumen"
                                        className="w-16 h-16 bg-white p-1 border border-slate-200 rounded"
                                    />
                                    <div className="font-sans text-[10px] leading-tight">
                                        <span className="font-bold text-slate-800 block uppercase">
                                            Dokumen Terverifikasi Digital
                                        </span>
                                        <span className="font-mono text-indigo-700 block mt-0.5">
                                            {activeLetter.verification_code}
                                        </span>
                                        <span className="text-slate-400 block mt-0.5">
                                            Pindai QR untuk memeriksa keabsahan surat.
                                        </span>
                                    </div>
                                </div>

                                <div className="text-center font-sans text-xs w-60">
                                    <p className="text-slate-600">
                                        Nusantara,{' '}
                                        {new Date(activeLetter.letter_date).toLocaleDateString('id-ID', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric',
                                        })}
                                    </p>
                                    <p className="font-semibold text-slate-800 mt-0.5">
                                        {activeLetter.signatory_title || 'Kepala Sekolah'}
                                    </p>

                                    <div className="my-3 py-1 px-3 border border-indigo-200 bg-indigo-50/50 rounded-lg inline-block text-[10px] text-indigo-700 font-bold tracking-wider uppercase">
                                        Signed Electronically
                                    </div>

                                    <p className="font-bold underline text-slate-900 mt-1">
                                        {activeLetter.signatory_name || schoolPrincipal}
                                    </p>
                                    <p className="text-[11px] text-slate-500 font-mono">
                                        NIP. 19800712 200501 1 003
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </Modal>

            {/* MODAL 7: KONFIRMASI HAPUS SURAT MASUK */}
            <Modal show={showDeleteIncomingModal} onClose={() => setShowDeleteIncomingModal(false)} maxWidth="sm">
                <div className="p-6 text-center">
                    <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full mx-auto flex items-center justify-center mb-3">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">
                        Hapus Catatan Surat Masuk?
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                        Surat agenda <strong>{activeIncoming?.agenda_number}</strong> dan lampiran berkas fisiknya akan dihapus permanen.
                    </p>

                    <div className="mt-5 flex gap-2">
                        <SecondaryButton
                            onClick={() => setShowDeleteIncomingModal(false)}
                            className="w-1/2 text-xs justify-center py-2"
                        >
                            Batal
                        </SecondaryButton>
                        <DangerButton
                            onClick={handleDeleteIncoming}
                            className="w-1/2 text-xs justify-center py-2"
                        >
                            Ya, Hapus
                        </DangerButton>
                    </div>
                </div>
            </Modal>
        </>
    );
}
