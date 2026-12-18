import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { AttendanceStatus } from '@/types';
import axios from 'axios';
import React, { useEffect, useRef, useState } from 'react';

export interface QrScanLogItem {
    id: string;
    timestamp: string;
    success: boolean;
    already_recorded: boolean;
    message: string;
    student?: {
        id: number;
        name: string;
        nisn: string | null;
        nis: string | null;
        gender?: string;
        class_id: number;
        class_name: string;
    };
    attendance?: {
        id: number;
        status: AttendanceStatus;
        check_in: string | null;
        notes: string | null;
    };
}

interface StudentSample {
    id: number;
    name: string;
    nisn?: string | null;
    nis?: string | null;
}

interface Props {
    show: boolean;
    onClose: () => void;
    date: string;
    attendanceType: 'harian' | 'mapel';
    selectedClassId: number;
    selectedSubjectId: number | null;
    activeClassName?: string;
    studentsSample: StudentSample[];
    onSuccessfulScan: () => void;
}

export default function AttendanceScannerModal({
    show,
    onClose,
    date,
    attendanceType,
    selectedClassId,
    selectedSubjectId,
    activeClassName,
    studentsSample,
    onSuccessfulScan,
}: Props) {
    const [scannerTab, setScannerTab] = useState<'usb' | 'camera'>('usb');
    const [scanInput, setScanInput] = useState('');
    const [scanningBusy, setScanningBusy] = useState(false);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [scanLogs, setScanLogs] = useState<QrScanLogItem[]>([]);
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [detectorSupported, setDetectorSupported] = useState(true);

    const usbInputRef = useRef<HTMLInputElement | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const lastCameraCodeRef = useRef<{ code: string; time: number }>({ code: '', time: 0 });

    // Web Audio API feedback
    const playBeep = (type: 'success' | 'duplicate' | 'error') => {
        if (!soundEnabled) return;
        try {
            const AudioCtx =
                window.AudioContext ||
                (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.onended = () => {
                try {
                    ctx.close();
                } catch {
                    // ignore
                }
            };

            if (type === 'success') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(880, ctx.currentTime);
                osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.08);
                gain.gain.setValueAtTime(0.15, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
                osc.start();
                osc.stop(ctx.currentTime + 0.22);
            } else if (type === 'duplicate') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(587.33, ctx.currentTime);
                gain.gain.setValueAtTime(0.15, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
                osc.start();
                osc.stop(ctx.currentTime + 0.25);
            } else {
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(220, ctx.currentTime);
                gain.gain.setValueAtTime(0.18, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
                osc.start();
                osc.stop(ctx.currentTime + 0.35);
            }
        } catch {
            // Ignore audio context errors
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        setCameraActive(false);
    };

    useEffect(() => {
        if (show && scannerTab === 'usb') {
            stopCamera();
            setTimeout(() => usbInputRef.current?.focus(), 150);
        } else if (!show) {
            stopCamera();
        }
        return () => stopCamera();
    }, [show, scannerTab]);

    const executeQrScan = async (rawCode: string) => {
        const trimmed = rawCode.trim();
        if (!trimmed || scanningBusy) return;

        setScanningBusy(true);
        try {
            const response = await axios.post(route('student-attendances.scan-qr'), {
                qr_code: trimmed,
                date: date,
                attendance_type: attendanceType,
                school_class_id: selectedClassId || null,
                subject_id: attendanceType === 'mapel' ? selectedSubjectId : null,
            });

            const data = response.data;
            const logItem: QrScanLogItem = {
                id: `${Date.now()}-${Math.random()}`,
                timestamp: new Date().toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                }),
                success: Boolean(data.success),
                already_recorded: Boolean(data.already_recorded),
                message: data.message,
                student: data.student,
                attendance: data.attendance,
            };

            setScanLogs((prev) => [logItem, ...prev.slice(0, 19)]);
            setScanInput('');

            if (data.already_recorded) {
                playBeep('duplicate');
            } else {
                playBeep('success');
                onSuccessfulScan();
            }
        } catch (err: unknown) {
            playBeep('error');
            const axiosErr = err as {
                response?: { data?: { message?: string; student?: QrScanLogItem['student'] } };
            };
            const msg = axiosErr.response?.data?.message || 'Gagal memproses kode QR / Barcode.';
            const logItem: QrScanLogItem = {
                id: `${Date.now()}-${Math.random()}`,
                timestamp: new Date().toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                }),
                success: false,
                already_recorded: false,
                message: msg,
                student: axiosErr.response?.data?.student,
            };
            setScanLogs((prev) => [logItem, ...prev.slice(0, 19)]);
            setScanInput('');
        } finally {
            setScanningBusy(false);
            if (scannerTab === 'usb') {
                setTimeout(() => usbInputRef.current?.focus(), 50);
            }
        }
    };

    const handleUsbScanSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        executeQrScan(scanInput);
    };

    const startCameraScanner = async () => {
        setCameraError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' },
                audio: false,
            });
            streamRef.current = stream;
            setCameraActive(true);

            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    videoRef.current.play().catch(() => {});
                }
            }, 100);

            const BarcodeDetectorClass = (
                window as unknown as {
                    BarcodeDetector?: new (options?: { formats: string[] }) => {
                        detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
                    };
                }
            ).BarcodeDetector;

            if (!BarcodeDetectorClass) {
                setDetectorSupported(false);
                return;
            }

            setDetectorSupported(true);
            const detector = new BarcodeDetectorClass({
                formats: ['qr_code', 'code_128', 'code_39', 'ean_13'],
            });

            const scanLoop = async () => {
                if (!streamRef.current || !videoRef.current) return;
                try {
                    if (videoRef.current.readyState >= 2) {
                        const barcodes = await detector.detect(videoRef.current);
                        if (barcodes.length > 0 && barcodes[0].rawValue) {
                            const code = barcodes[0].rawValue;
                            const now = Date.now();
                            if (
                                code !== lastCameraCodeRef.current.code ||
                                now - lastCameraCodeRef.current.time > 3500
                            ) {
                                lastCameraCodeRef.current = { code, time: now };
                                await executeQrScan(code);
                            }
                        }
                    }
                } catch {
                    // Frame detection skip
                }
                if (streamRef.current) {
                    requestAnimationFrame(scanLoop);
                }
            };

            requestAnimationFrame(scanLoop);
        } catch {
            setCameraError(
                'Kamera tidak dapat diakses. Pastikan izin kamera telah diizinkan atau beralih ke mode Scanner USB.'
            );
            setCameraActive(false);
        }
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="4xl">
            <div className="overflow-hidden rounded-2xl bg-white">
                {/* Header Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-indigo-800 bg-indigo-950 px-6 py-4 text-white">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                                />
                            </svg>
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-base font-bold">Kiosk Pemindai QR / Barcode Kartu Pelajar</h3>
                                <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200 border border-emerald-400/30">
                                    {attendanceType === 'harian'
                                        ? '🌐 Mode Harian (Lintas Kelas Otomatis)'
                                        : `🔒 Sesi Mapel (${activeClassName || 'Rombel Terkunci'})`}
                                </span>
                            </div>
                            <p className="text-xs text-indigo-200 mt-0.5">
                                Arahkan scanner laser atau kamera ke QR / Barcode kartu pelajar untuk mencatat kehadiran secara instan.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => setSoundEnabled((prev) => !prev)}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                                soundEnabled
                                    ? 'bg-white/15 text-white hover:bg-white/25'
                                    : 'bg-rose-500/30 text-rose-100 hover:bg-rose-500/40'
                            }`}
                            title="Suara Beep Indikator"
                        >
                            {soundEnabled ? '🔊 Suara Aktif' : '🔇 Bisu'}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg bg-white/10 p-2 text-indigo-100 hover:bg-white/20 transition"
                        >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content Body */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
                    {/* Left: Controls & Scanner Input */}
                    <div className="lg:col-span-7 space-y-4">
                        {/* Mode Selector */}
                        <div className="flex items-center gap-2 rounded-xl bg-gray-100 p-1 w-fit">
                            <button
                                type="button"
                                onClick={() => setScannerTab('usb')}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                                    scannerTab === 'usb'
                                        ? 'bg-white text-brand-primary shadow-xs'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                ⌨️ Scanner USB / Input Manual
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setScannerTab('camera');
                                    startCameraScanner();
                                }}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                                    scannerTab === 'camera'
                                        ? 'bg-white text-brand-primary shadow-xs'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                📷 Kamera Web / Ponsel
                            </button>
                        </div>

                        {scannerTab === 'usb' ? (
                            <form onSubmit={handleUsbScanSubmit} className="space-y-4">
                                <div className="rounded-2xl border border-brand-sky bg-brand-light/30 p-5 shadow-xs space-y-3">
                                    <label className="block text-xs font-bold text-gray-800">
                                        Scan Kartu Pelajar atau Ketik NISN / NIS:
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            ref={usbInputRef}
                                            type="text"
                                            value={scanInput}
                                            onChange={(e) => setScanInput(e.target.value)}
                                            placeholder="Arahkan barcode gun scanner atau ketik NISN lalu Enter..."
                                            disabled={scanningBusy}
                                            className="w-full rounded-xl border-gray-300 text-sm font-mono focus:border-brand-primary focus:ring-brand-light py-2.5"
                                        />
                                        <PrimaryButton
                                            type="submit"
                                            disabled={scanningBusy || !scanInput.trim()}
                                            className="shrink-0 text-xs px-4"
                                        >
                                            {scanningBusy ? 'Memproses...' : 'Proses'}
                                        </PrimaryButton>
                                    </div>
                                    <p className="text-[11px] text-gray-500">
                                        💡 <strong>Alat Barcode Scanner USB:</strong> Cukup arahkan laser ke kartu siswa, alat otomatis mengirim data dan menekan <em>Enter</em>.
                                    </p>

                                    {/* Simulator testing shortcuts */}
                                    {studentsSample.length > 0 && (
                                        <div className="mt-3 pt-3 border-t border-brand-sky/60">
                                            <span className="text-[11px] font-semibold text-gray-500 block mb-2">
                                                Simulasi Cepat Siswa Kelas Ini:
                                            </span>
                                            <div className="flex flex-wrap gap-1.5">
                                                {studentsSample.slice(0, 4).map((std) => (
                                                    <button
                                                        key={std.id}
                                                        type="button"
                                                        disabled={scanningBusy}
                                                        onClick={() =>
                                                            executeQrScan(std.nisn || std.nis || String(std.id))
                                                        }
                                                        className="rounded-lg border border-brand-sky bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-primary hover:bg-brand-light transition shadow-2xs"
                                                    >
                                                        ⚡ Scan {std.name.split(' ')[0]}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </form>
                        ) : (
                            <div className="rounded-2xl border border-brand-sky bg-white p-4 shadow-xs space-y-3">
                                <div className="relative overflow-hidden rounded-xl bg-gray-900 aspect-video max-h-64 mx-auto flex items-center justify-center">
                                    {cameraActive ? (
                                        <>
                                            <video
                                                ref={videoRef}
                                                className="h-full w-full object-cover"
                                                playsInline
                                                muted
                                            />
                                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                                <div className="h-36 w-36 rounded-2xl border-2 border-emerald-400/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-center p-6 text-gray-300">
                                            <p className="text-xs">{cameraError || 'Kamera belum aktif.'}</p>
                                            <button
                                                type="button"
                                                onClick={startCameraScanner}
                                                className="mt-3 rounded-lg bg-brand-primary px-3.5 py-1.5 text-xs font-bold text-white hover:bg-brand-dark transition"
                                            >
                                                Aktifkan Kamera Sekarang
                                            </button>
                                        </div>
                                    )}
                                </div>
                                {!detectorSupported && cameraActive && (
                                    <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-800">
                                        Browser belum mengaktifkan fitur <code>BarcodeDetector</code>. Gunakan mode <strong>Scanner USB</strong> untuk deteksi otomatis.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right: Live Feed Logs */}
                    <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-gray-200 bg-gray-50/50 p-4 shadow-xs">
                        <div>
                            <div className="flex items-center justify-between border-b border-gray-200 pb-2.5 mb-3">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                                    Feed Pemindaian Real-Time
                                </h4>
                                {scanLogs.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setScanLogs([])}
                                        className="text-[11px] text-gray-400 hover:text-gray-600 transition"
                                    >
                                        Bersihkan
                                    </button>
                                )}
                            </div>

                            {scanLogs.length === 0 ? (
                                <div className="py-14 text-center text-gray-400">
                                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-gray-200 text-gray-400 mb-2">
                                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01" />
                                        </svg>
                                    </div>
                                    <p className="text-xs font-semibold text-gray-700">Belum Ada Pemindaian</p>
                                    <p className="text-[11px] mt-0.5 text-gray-400">
                                        Hasil scan kartu pelajar akan langsung masuk ke log ini.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                                    {scanLogs.map((log, index) => (
                                        <div
                                            key={log.id}
                                            className={`rounded-xl border p-3 bg-white transition ${
                                                !log.success
                                                    ? 'border-rose-200 bg-rose-50/50'
                                                    : log.already_recorded
                                                    ? 'border-amber-200 bg-amber-50/50'
                                                    : 'border-emerald-200 bg-emerald-50/50'
                                            } ${index === 0 ? 'ring-2 ring-indigo-400 ring-offset-1' : ''}`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    {log.student ? (
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-xs font-bold text-gray-900">
                                                                {log.student.name}
                                                            </span>
                                                            <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-700">
                                                                {log.student.class_name}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs font-bold text-rose-800">
                                                            Gagal Terverifikasi
                                                        </span>
                                                    )}
                                                    <p className="mt-1 text-[11px] text-gray-600 leading-snug">
                                                        {log.message}
                                                    </p>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <span
                                                        className={`inline-block rounded px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                                                            !log.success
                                                                ? 'bg-rose-600 text-white'
                                                                : log.already_recorded
                                                                ? 'bg-amber-500 text-white'
                                                                : log.attendance?.status === 'terlambat'
                                                                ? 'bg-amber-600 text-white'
                                                                : 'bg-emerald-600 text-white'
                                                        }`}
                                                    >
                                                        {!log.success
                                                            ? 'GAGAL'
                                                            : log.already_recorded
                                                            ? 'SUDAH ABSEN'
                                                            : log.attendance?.status === 'terlambat'
                                                            ? 'TERLAMBAT'
                                                            : 'HADIR'}
                                                    </span>
                                                    <p className="mt-1 text-[10px] font-mono text-gray-400">
                                                        {log.timestamp}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Modal Footer Controls */}
                        <div className="mt-4 pt-3 border-t border-gray-200 flex justify-end">
                            <SecondaryButton type="button" onClick={onClose} className="text-xs">
                                Selesai & Tutup Kiosk
                            </SecondaryButton>
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
