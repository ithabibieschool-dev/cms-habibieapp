import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { TrialClassItem, TrialClassStatus } from '@/types';
import { router } from '@inertiajs/react';
import React from 'react';
import CustomAspectModal, { TrialObservationAspectItem } from './CustomAspectModal';

interface TrialClassShowModalsProps {
    trialClass: TrialClassItem;
    status: TrialClassStatus;
    showSuccessModal: boolean;
    setShowSuccessModal: (v: boolean) => void;
    showCustomAspectModal: boolean;
    setShowCustomAspectModal: (v: boolean) => void;
    dynamicAspects: TrialObservationAspectItem[];
}

export default function TrialClassShowModals({
    trialClass,
    status,
    showSuccessModal,
    setShowSuccessModal,
    showCustomAspectModal,
    setShowCustomAspectModal,
    dynamicAspects,
}: TrialClassShowModalsProps) {
    return (
        <>
            {/* MODAL DIALOG SUKSES OBSERVASI & REDIRECT */}
            <Modal
                show={showSuccessModal}
                onClose={() => setShowSuccessModal(false)}
                maxWidth="md"
            >
                <div className="p-6 text-center space-y-5">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 text-2xl font-bold shadow-xs">
                        ✓
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-900">
                            Observasi & Diagnostik Berhasil Disimpan!
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                            Calon Siswa: <strong className="text-slate-800">{trialClass.student_name}</strong> ({trialClass.registration_number})
                        </p>
                    </div>

                    {status === 'selesai' && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-left space-y-1.5">
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide">
                                    Tahap: 3. Observasi Selesai
                                </span>
                            </div>
                            <p className="text-xs text-emerald-700 leading-relaxed">
                                Hasil observasi berhasil disimpan. Calon siswa kini telah dipindahkan ke tahap <strong>Observasi Selesai</strong> dan siap untuk diterbitkan Surat Penawaran Biaya.
                            </p>
                        </div>
                    )}

                    {status === 'dibatalkan' && (
                        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-left space-y-1.5">
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                                <span className="text-xs font-bold text-rose-900 uppercase tracking-wide">
                                    Status: Calon Siswa Batal / Drop
                                </span>
                            </div>
                            <p className="text-xs text-rose-700 leading-relaxed">
                                Calon siswa telah dicatat sebagai <strong>Tidak Lanjut</strong> dan tidak akan dipindahkan ke penawaran biaya.
                            </p>
                        </div>
                    )}

                    {status === 'terjadwal' && (
                        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-left space-y-1.5">
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                                <span className="text-xs font-bold text-blue-900 uppercase tracking-wide">
                                    Status: Draf Tersimpan (Terjadwal)
                                </span>
                            </div>
                            <p className="text-xs text-blue-700 leading-relaxed">
                                Draf observasi berhasil disimpan. Calon siswa tetap berada pada tahap <strong>2. Trial Terjadwal</strong> untuk dapat disunting kembali sewaktu-waktu.
                            </p>
                        </div>
                    )}

                    <div className="space-y-2 pt-2">
                        <PrimaryButton
                            type="button"
                            onClick={() => router.visit(route('trial-classes.index'))}
                            className="w-full justify-center py-2.5 text-xs font-bold shadow-md bg-indigo-600 hover:bg-indigo-700"
                        >
                            ← Kembali ke Halaman Pipeline
                        </PrimaryButton>

                        {status === 'selesai' && (
                            <button
                                type="button"
                                onClick={() =>
                                    router.visit(
                                        route('trial-classes.index', {
                                            open_offer: trialClass.id,
                                            search: trialClass.registration_number,
                                        })
                                    )
                                }
                                className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-1.5"
                            >
                                <span>Lanjut Buat Surat Penawaran Biaya</span>
                                <span>→</span>
                            </button>
                        )}

                        <div className="flex items-center gap-2 pt-1">
                            <a
                                href={route('trial-classes.print-observation', trialClass.id)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 py-2 px-3 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition text-center"
                            >
                                🖨️ Cetak PDF Observasi
                            </a>
                            <SecondaryButton
                                type="button"
                                onClick={() => setShowSuccessModal(false)}
                                className="flex-1 justify-center py-2 text-xs font-semibold"
                            >
                                Tetap di Halaman Ini
                            </SecondaryButton>
                        </div>
                    </div>
                </div>
            </Modal>

            {/* MODAL KUSTOMISASI MASTER POIN ASPEK OBSERVASI */}
            <CustomAspectModal
                show={showCustomAspectModal}
                onClose={() => setShowCustomAspectModal(false)}
                aspects={dynamicAspects}
            />
        </>
    );
}
