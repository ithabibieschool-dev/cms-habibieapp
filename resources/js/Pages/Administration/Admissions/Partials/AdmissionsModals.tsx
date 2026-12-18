import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import {
    AdmissionApplicationItem,
    AdmissionBatchItem,
    AdmissionStatus,
} from '@/types';
import React, { FormEventHandler } from 'react';

interface AdmissionsModalsProps {
    showReviewModal: boolean;
    setShowReviewModal: (show: boolean) => void;
    showConvertModal: boolean;
    setShowConvertModal: (show: boolean) => void;
    showBatchModal: boolean;
    setShowBatchModal: (show: boolean) => void;
    showDeleteModal: boolean;
    setShowDeleteModal: (show: boolean) => void;
    selectedApp: AdmissionApplicationItem | null;
    editingBatch: AdmissionBatchItem | null;
    classes: Array<{
        id: number;
        name: string;
        grade_level_id: number;
        capacity: number;
        grade_level?: { id: number; name: string } | null;
    }>;
    documentChecklistOptions: string[];
    formatDate: (date?: string | null) => string;
    reviewForm: any;
    convertForm: any;
    batchForm: any;
    handleReviewSubmit: FormEventHandler;
    handleConvertSubmit: FormEventHandler;
    handleBatchSubmit: FormEventHandler;
    handleDeleteSubmit: FormEventHandler;
}

export default function AdmissionsModals({
    showReviewModal,
    setShowReviewModal,
    showConvertModal,
    setShowConvertModal,
    showBatchModal,
    setShowBatchModal,
    showDeleteModal,
    setShowDeleteModal,
    selectedApp,
    editingBatch,
    classes,
    documentChecklistOptions,
    formatDate,
    reviewForm,
    convertForm,
    batchForm,
    handleReviewSubmit,
    handleConvertSubmit,
    handleBatchSubmit,
    handleDeleteSubmit,
}: AdmissionsModalsProps) {
    return (
        <>
            {/* MODAL 1: Peninjauan Berkas & Penilaian Asesmen */}
            <Modal show={showReviewModal} onClose={() => setShowReviewModal(false)} maxWidth="2xl">
                {selectedApp && (
                    <form onSubmit={handleReviewSubmit} className="p-6">
                        <div className="flex items-start justify-between border-b pb-4">
                            <div>
                                <span className="font-mono text-xs font-bold text-indigo-600">
                                    {selectedApp.registration_number}
                                </span>
                                <h3 className="text-lg font-bold text-gray-900 mt-0.5">
                                    Peninjauan Berkas & Asesmen: {selectedApp.name}
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Gelombang: {selectedApp.batch?.name} • Jenjang: {selectedApp.grade_level?.name} ({selectedApp.learning_type})
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowReviewModal(false)}
                                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="mt-4 space-y-5 max-h-[70vh] overflow-y-auto pr-1">
                            {/* Ringkasan Calon Siswa */}
                            <div className="bg-gray-50 p-4 rounded-xl text-xs space-y-2">
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <span className="text-gray-400">Tempat, Tanggal Lahir:</span>
                                        <p className="font-semibold text-gray-800">{selectedApp.birth_place || '-'}, {formatDate(selectedApp.birth_date)}</p>
                                    </div>
                                    <div>
                                        <span className="text-gray-400">Jenis Kelamin:</span>
                                        <p className="font-semibold text-gray-800">{selectedApp.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</p>
                                    </div>
                                    <div>
                                        <span className="text-gray-400">Asal Sekolah:</span>
                                        <p className="font-semibold text-gray-800">{selectedApp.previous_school || '-'}</p>
                                    </div>
                                    <div>
                                        <span className="text-gray-400">NISN / NIK:</span>
                                        <p className="font-semibold text-gray-800 font-mono">{selectedApp.nisn || '-'} / {selectedApp.nik || '-'}</p>
                                    </div>
                                    <div className="col-span-2">
                                        <span className="text-gray-400">Alamat Tempat Tinggal:</span>
                                        <p className="font-medium text-gray-800">{selectedApp.address || '-'}</p>
                                    </div>
                                    <div>
                                        <span className="text-gray-400">Orang Tua / Wali:</span>
                                        <p className="font-semibold text-gray-800">
                                            Ayah: {selectedApp.father_name || '-'} ({selectedApp.father_phone || '-'})<br />
                                            Ibu: {selectedApp.mother_name || '-'} ({selectedApp.mother_phone || '-'})
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-gray-400">Kebutuhan / Minat:</span>
                                        <p className="font-medium text-gray-800">
                                            {selectedApp.custom_fields?.kebutuhan_khusus ? `Kebutuhan Khusus: ${selectedApp.custom_fields.kebutuhan_khusus}` : 'Tidak ada kebutuhan khusus tercatat.'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Daftar Dokumen Digital */}
                            <div>
                                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                    Berkas Digital Terunggah
                                </h4>
                                <div className="space-y-2">
                                    {(selectedApp.documents || []).length === 0 ? (
                                        <p className="text-xs text-gray-400 italic">Tidak ada berkas yang dilampirkan.</p>
                                    ) : (
                                        (selectedApp.documents || []).map((doc, idx) => {
                                            const isVerified = reviewForm.data.verified_documents.includes(doc.key);
                                            return (
                                                <div
                                                    key={idx}
                                                    className="flex items-center justify-between p-3 rounded-lg border border-gray-200 bg-white hover:bg-gray-50/50"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <input
                                                            type="checkbox"
                                                            id={`doc-${doc.key}`}
                                                            checked={isVerified}
                                                            onChange={(e) => {
                                                                const checked = e.target.checked;
                                                                if (checked) {
                                                                    reviewForm.setData('verified_documents', [
                                                                        ...reviewForm.data.verified_documents,
                                                                        doc.key,
                                                                    ]);
                                                                } else {
                                                                    reviewForm.setData(
                                                                        'verified_documents',
                                                                        reviewForm.data.verified_documents.filter((k: string) => k !== doc.key)
                                                                    );
                                                                }
                                                            }}
                                                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                                                        />
                                                        <div>
                                                            <label htmlFor={`doc-${doc.key}`} className="text-xs font-semibold text-gray-800 cursor-pointer">
                                                                {doc.title}
                                                            </label>
                                                            <p className="text-[11px] text-gray-400">
                                                                {doc.path ? 'Berkas tersedia' : 'Belum diunggah pendaftar'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    {doc.path && (
                                                        <a
                                                            href={`/storage/${doc.path}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2.5 py-1.5 rounded-md transition"
                                                        >
                                                            <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                            Lihat Berkas
                                                        </a>
                                                    )}
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>

                            {/* Keputusan Status & Skor Asesmen */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t">
                                <div>
                                    <InputLabel htmlFor="review-status" value="Status Seleksi Admisi *" />
                                    <select
                                        id="review-status"
                                        value={reviewForm.data.status}
                                        onChange={(e) => reviewForm.setData('status', e.target.value as AdmissionStatus)}
                                        className="mt-1 block w-full text-sm border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm"
                                    >
                                        <option value="submitted">Menunggu Verifikasi (Submitted)</option>
                                        <option value="under_review">Sedang Ditinjau Berkas (Under Review)</option>
                                        <option value="assessed">Asesmen / Observasi Selesai (Assessed)</option>
                                        <option value="accepted">DITERIMA (Accepted)</option>
                                        <option value="rejected">TIDAK DITERIMA (Rejected)</option>
                                    </select>
                                    <InputError message={reviewForm.errors.status} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="review-score" value="Skor Asesmen / Observasi (0 - 100)" />
                                    <TextInput
                                        id="review-score"
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.1"
                                        placeholder="Contoh: 85.5"
                                        value={reviewForm.data.assessment_score}
                                        onChange={(e) => reviewForm.setData('assessment_score', e.target.value)}
                                        className="mt-1 block w-full text-sm"
                                    />
                                    <InputError message={reviewForm.errors.assessment_score} className="mt-1" />
                                </div>

                                <div className="sm:col-span-2">
                                    <InputLabel htmlFor="review-notes" value="Catatan Verifikator / Rekomendasi Seleksi" />
                                    <textarea
                                        id="review-notes"
                                        rows={3}
                                        placeholder="Catatan hasil verifikasi berkas, observasi minat bakat, wawancara orang tua, atau alasan penolakan..."
                                        value={reviewForm.data.review_notes}
                                        onChange={(e) => reviewForm.setData('review_notes', e.target.value)}
                                        className="mt-1 block w-full text-sm border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm"
                                    />
                                    <InputError message={reviewForm.errors.review_notes} className="mt-1" />
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3 pt-4 border-t">
                            <SecondaryButton type="button" onClick={() => setShowReviewModal(false)}>
                                Batal
                            </SecondaryButton>
                            <PrimaryButton type="submit" disabled={reviewForm.processing}>
                                {reviewForm.processing ? 'Menyimpan...' : 'Simpan Keputusan'}
                            </PrimaryButton>
                        </div>
                    </form>
                )}
            </Modal>

            {/* MODAL 2: 1-Klik Konversi Calon Siswa ke Buku Induk Siswa */}
            <Modal show={showConvertModal} onClose={() => setShowConvertModal(false)} maxWidth="lg">
                {selectedApp && (
                    <form onSubmit={handleConvertSubmit} className="p-6">
                        <div className="flex items-center gap-3 border-b pb-4">
                            <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    Konversi Resmi ke Buku Induk Siswa
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Membuat record Siswa Aktif dan pendaftaran rombel kelas baru secara otomatis.
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 space-y-4">
                            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs text-emerald-800 space-y-1">
                                <div className="font-semibold text-emerald-900">
                                    Calon Siswa: {selectedApp.name} ({selectedApp.registration_number})
                                </div>
                                <div>
                                    Jalur: <span className="font-medium capitalize">{selectedApp.learning_type}</span> • Jenjang:{' '}
                                    <span className="font-medium">{selectedApp.grade_level?.name || '-'}</span>
                                </div>
                                <div className="text-[11px] text-emerald-700 pt-1">
                                    Tindakan ini akan mengaktifkan siswa di sistem sekolah, mencatat data orang tua, dan menetapkan status siswa ke <strong>"Aktif"</strong>.
                                </div>
                            </div>

                            <div>
                                <InputLabel htmlFor="convert-class" value="Pilih Rombel Kelas Penempatan *" />
                                <select
                                    id="convert-class"
                                    value={convertForm.data.school_class_id}
                                    onChange={(e) => convertForm.setData('school_class_id', e.target.value)}
                                    className="mt-1 block w-full text-sm border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm"
                                    required
                                >
                                    <option value="">-- Pilih Rombel Kelas --</option>
                                    {classes.map((cls) => (
                                        <option key={cls.id} value={cls.id}>
                                            {cls.name} {cls.grade_level ? `(${cls.grade_level.name})` : ''} — Kapasitas: {cls.capacity}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={convertForm.errors.school_class_id} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="convert-nis" value="Nomor Induk Siswa (NIS) Lokal" />
                                <TextInput
                                    id="convert-nis"
                                    type="text"
                                    placeholder="Contoh: 202601001 (opsional)"
                                    value={convertForm.data.nis}
                                    onChange={(e) => convertForm.setData('nis', e.target.value)}
                                    className="mt-1 block w-full text-sm"
                                />
                                <p className="text-[11px] text-gray-400 mt-1">
                                    Dapat diisi sekarang atau diperbarui nanti melalui menu Buku Induk Siswa.
                                </p>
                                <InputError message={convertForm.errors.nis} className="mt-1" />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3 pt-4 border-t">
                            <SecondaryButton type="button" onClick={() => setShowConvertModal(false)}>
                                Batal
                            </SecondaryButton>
                            <button
                                type="submit"
                                disabled={convertForm.processing}
                                className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm transition disabled:opacity-50"
                            >
                                {convertForm.processing ? 'Memproses...' : 'Konfirmasi Masuk Buku Induk'}
                            </button>
                        </div>
                    </form>
                )}
            </Modal>

            {/* MODAL 3: Tambah / Edit Gelombang PPDB */}
            <Modal show={showBatchModal} onClose={() => setShowBatchModal(false)} maxWidth="xl">
                <form onSubmit={handleBatchSubmit} className="p-6">
                    <div className="border-b pb-4">
                        <h3 className="text-lg font-bold text-gray-900">
                            {editingBatch ? 'Edit Gelombang Pendaftaran PPDB' : 'Tambah Gelombang Pendaftaran Baru'}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Konfigurasi periode pendaftaran, kuota calon siswa, dan daftar dokumen persyaratan.
                        </p>
                    </div>

                    <div className="mt-4 space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="sm:col-span-2">
                                <InputLabel htmlFor="batch-name" value="Nama Gelombang *" />
                                <TextInput
                                    id="batch-name"
                                    type="text"
                                    placeholder="Contoh: Gelombang 1 Reguler TA 2026/2027"
                                    value={batchForm.data.name}
                                    onChange={(e) => batchForm.setData('name', e.target.value)}
                                    className="mt-1 block w-full text-sm"
                                    required
                                />
                                <InputError message={batchForm.errors.name} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="batch-code" value="Kode Gelombang *" />
                                <TextInput
                                    id="batch-code"
                                    type="text"
                                    placeholder="Contoh: GEL-2026-1"
                                    value={batchForm.data.batch_code}
                                    onChange={(e) => batchForm.setData('batch_code', e.target.value.toUpperCase())}
                                    className="mt-1 block w-full text-sm font-mono"
                                    required
                                />
                                <InputError message={batchForm.errors.batch_code} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="batch-quota" value="Kuota Siswa *" />
                                <TextInput
                                    id="batch-quota"
                                    type="number"
                                    min="1"
                                    placeholder="Contoh: 60"
                                    value={batchForm.data.quota}
                                    onChange={(e) => batchForm.setData('quota', e.target.value)}
                                    className="mt-1 block w-full text-sm"
                                    required
                                />
                                <InputError message={batchForm.errors.quota} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="batch-start" value="Tanggal Buka *" />
                                <TextInput
                                    id="batch-start"
                                    type="date"
                                    value={batchForm.data.start_date}
                                    onChange={(e) => batchForm.setData('start_date', e.target.value)}
                                    className="mt-1 block w-full text-sm"
                                    required
                                />
                                <InputError message={batchForm.errors.start_date} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="batch-end" value="Tanggal Tutup *" />
                                <TextInput
                                    id="batch-end"
                                    type="date"
                                    value={batchForm.data.end_date}
                                    onChange={(e) => batchForm.setData('end_date', e.target.value)}
                                    className="mt-1 block w-full text-sm"
                                    required
                                />
                                <InputError message={batchForm.errors.end_date} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="batch-fee" value="Biaya Registrasi (Rp) *" />
                                <TextInput
                                    id="batch-fee"
                                    type="number"
                                    min="0"
                                    step="5000"
                                    value={batchForm.data.registration_fee}
                                    onChange={(e) => batchForm.setData('registration_fee', e.target.value)}
                                    className="mt-1 block w-full text-sm"
                                    required
                                />
                                <InputError message={batchForm.errors.registration_fee} className="mt-1" />
                            </div>

                            <div className="flex items-center pt-6">
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={batchForm.data.is_active}
                                        onChange={(e) => batchForm.setData('is_active', e.target.checked)}
                                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                                    />
                                    <span className="ml-2 text-xs font-semibold text-gray-800">
                                        Gelombang Aktif (Bisa Menerima Pendaftaran)
                                    </span>
                                </label>
                            </div>

                            <div className="sm:col-span-2">
                                <InputLabel htmlFor="batch-desc" value="Keterangan / Informasi Pengantar" />
                                <textarea
                                    id="batch-desc"
                                    rows={2}
                                    placeholder="Informasi tambahan untuk calon pendaftar mengenai gelombang ini..."
                                    value={batchForm.data.description}
                                    onChange={(e) => batchForm.setData('description', e.target.value)}
                                    className="mt-1 block w-full text-sm border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm"
                                />
                                <InputError message={batchForm.errors.description} className="mt-1" />
                            </div>

                            <div className="sm:col-span-2">
                                <InputLabel value="Dokumen Persyaratan yang Harus Diunggah" />
                                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {documentChecklistOptions.map((docTitle, idx) => {
                                        const isChecked = batchForm.data.required_documents.includes(docTitle);
                                        return (
                                            <label
                                                key={idx}
                                                className={`flex items-center p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                                                    isChecked
                                                        ? 'bg-indigo-50/50 border-indigo-200 text-indigo-900 font-medium'
                                                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            batchForm.setData('required_documents', [
                                                                ...batchForm.data.required_documents,
                                                                docTitle,
                                                            ]);
                                                        } else {
                                                            batchForm.setData(
                                                                'required_documents',
                                                                batchForm.data.required_documents.filter((d: string) => d !== docTitle)
                                                            );
                                                        }
                                                    }}
                                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 mr-2"
                                                />
                                                {docTitle}
                                            </label>
                                        );
                                    })}
                                </div>
                                <InputError message={batchForm.errors.required_documents} className="mt-1" />
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3 pt-4 border-t">
                        <SecondaryButton type="button" onClick={() => setShowBatchModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton type="submit" disabled={batchForm.processing}>
                            {batchForm.processing ? 'Menyimpan...' : editingBatch ? 'Simpan Perubahan' : 'Buat Gelombang'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* MODAL 4: Hapus Pendaftaran */}
            <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} maxWidth="md">
                {selectedApp && (
                    <form onSubmit={handleDeleteSubmit} className="p-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-rose-100 text-rose-600 rounded-xl">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    Hapus Berkas Pendaftaran
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Tindakan ini tidak dapat dibatalkan.
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 text-xs text-gray-600">
                            Apakah Anda yakin ingin menghapus berkas pendaftaran calon siswa <strong>"{selectedApp.name}"</strong> (No. Registrasi: {selectedApp.registration_number})? Seluruh berkas digital yang terunggah juga akan dihapus dari server.
                        </div>

                        <div className="mt-6 flex justify-end gap-3 pt-4 border-t">
                            <SecondaryButton type="button" onClick={() => setShowDeleteModal(false)}>
                                Batal
                            </SecondaryButton>
                            <DangerButton type="submit">
                                Hapus Pendaftaran
                            </DangerButton>
                        </div>
                    </form>
                )}
            </Modal>
        </>
    );
}
