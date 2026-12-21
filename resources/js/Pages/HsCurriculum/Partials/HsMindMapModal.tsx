import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { PageProps } from '@/types';
import { usePage } from '@inertiajs/react';
import React, { useMemo, useRef, useState } from 'react';
import { CurriculumCatalog } from './CurriculumAssignmentBuilder';
import { StudentAssignmentWithAction } from './HsActionPanel';

interface Props {
    show: boolean;
    onClose: () => void;
    studentName: string;
    className?: string | null;
    homeroomTeacherName?: string | null;
    academicYearName?: string;
    assignments: StudentAssignmentWithAction[];
    catalog: CurriculumCatalog;
}

interface BranchGroup {
    key: string;
    curriculumName: string;
    categoryName: string;
    color: {
        stroke: string;
        bg: string;
        text: string;
        light: string;
    };
    items: StudentAssignmentWithAction[];
}

const BRANCH_PALETTE = [
    { stroke: '#2563EB', bg: '#EFF6FF', text: '#1E3A8A', light: '#DBEAFE' }, // Royal Blue
    { stroke: '#DB2777', bg: '#FDF2F8', text: '#831843', light: '#FCE7F3' }, // Magenta
    { stroke: '#16A34A', bg: '#F0FDF4', text: '#14532D', light: '#DCFCE7' }, // Green
    { stroke: '#EA580C', bg: '#FFF7ED', text: '#7C2D12', light: '#FFEDD5' }, // Orange
    { stroke: '#7C3AED', bg: '#F5F3FF', text: '#4C1D95', light: '#EDE9FE' }, // Purple
    { stroke: '#0D9488', bg: '#F0FDFA', text: '#134E4A', light: '#CCFBF1' }, // Teal
];

const getSubjectEmojiGlyph = (name?: string | null): string => {
    const n = (name || '').toLowerCase();
    if (n.includes('math') || n.includes('matematika') || n.includes('hitung')) return '📐';
    if (n.includes('indonesia') || n.includes('literasi') || n.includes('baca')) return '📖';
    if (n.includes('inggris') || n.includes('english') || n.includes('bahasa')) return '💬';
    if (n.includes('ipa') || n.includes('sains') || n.includes('science') || n.includes('fisika') || n.includes('kimia') || n.includes('biologi')) return '🔬';
    if (n.includes('ips') || n.includes('sejarah') || n.includes('geografi') || n.includes('sosiologi') || n.includes('ekonomi')) return '🌍';
    if (n.includes('tik') || n.includes('komputer') || n.includes('coding') || n.includes('informatika') || n.includes('robot')) return '💻';
    if (n.includes('seni') || n.includes('art') || n.includes('musik') || n.includes('gambar')) return '🎨';
    if (n.includes('olahraga') || n.includes('pjok') || n.includes('sport')) return '⚽';
    if (n.includes('pai') || n.includes('agama') || n.includes('quran') || n.includes('doa') || n.includes('islam')) return '🕌';
    if (n.includes('pkn') || n.includes('pancasila') || n.includes('kewarganegaraan')) return '🏛️';
    if (n.includes('fnb') || n.includes('masak') || n.includes('boga') || n.includes('kuliner')) return '🍔';
    if (n.includes('market') || n.includes('bisnis') || n.includes('wirausaha')) return '🏪';
    if (n.includes('kuliah') || n.includes('karir') || n.includes('persiapan')) return '🎓';
    return '📘';
};

type MindMapVersion = 'v1' | 'v2' | 'v3';

const VERSION_OPTIONS: Array<{ id: MindMapVersion; label: string; desc: string }> = [
    { id: 'v1', label: 'Versi 1: Klasik', desc: 'Mind map cabang kiri-kanan klasik' },
    { id: 'v2', label: 'Versi 2: Modern Hub', desc: 'Kartu kategori elegan dengan dot-grid' },
    { id: 'v3', label: 'Versi 3: Pohon Kurikulum', desc: 'Hirarki top-down rapi untuk rapor/portofolio' },
];

export default function HsMindMapModal({
    show,
    onClose,
    studentName,
    className,
    homeroomTeacherName,
    academicYearName,
    assignments,
    catalog,
}: Props) {
    const { systemSettings } = usePage<PageProps>().props;
    const schoolName = systemSettings?.school_name || 'Sekolah Terpadu';
    const schoolLogoUrl = systemSettings?.school_logo_url || null;

    const svgRef = useRef<SVGSVGElement | null>(null);
    const [version, setVersion] = useState<MindMapVersion>('v2');
    const [periodLabel, setPeriodLabel] = useState(academicYearName || 'Juli - Desember');
    const [studentPhoto, setStudentPhoto] = useState<string | null>(null);
    const [showTopics, setShowTopics] = useState(false);
    const [exporting, setExporting] = useState(false);

    const groups: BranchGroup[] = useMemo(() => {
        const map = new Map<
            string,
            {
                key: string;
                curriculumName: string;
                categoryName: string;
                categoryOrder: number;
                items: StudentAssignmentWithAction[];
            }
        >();

        assignments.forEach((item) => {
            const catId = item.curriculum_category_id ?? null;
            const key = `${item.curriculum_id}::${catId ?? 'none'}`;
            const catObj = catId
                ? catalog.curriculumCategories.find((cc) => cc.id === catId)
                : undefined;
            const currObj = catalog.curriculums.find((c) => c.id === item.curriculum_id);

            if (!map.has(key)) {
                map.set(key, {
                    key,
                    curriculumName: item.curriculum_name || currObj?.name || 'Kurikulum',
                    categoryName:
                        item.curriculum_category_name ||
                        catObj?.name ||
                        'Umum',
                    categoryOrder: catObj?.order ?? 9999,
                    items: [],
                });
            }
            map.get(key)!.items.push(item);
        });

        const sorted = Array.from(map.values()).sort((a, b) => {
            if (a.categoryOrder !== b.categoryOrder) return a.categoryOrder - b.categoryOrder;
            return a.categoryName.localeCompare(b.categoryName);
        });

        return sorted.map((g, idx) => ({
            key: g.key,
            curriculumName: g.curriculumName,
            categoryName: g.categoryName,
            color: BRANCH_PALETTE[idx % BRANCH_PALETTE.length],
            items: g.items,
        }));
    }, [assignments, catalog.curriculumCategories, catalog.curriculums]);

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setStudentPhoto(reader.result);
            }
        };
        reader.readAsDataURL(file);
    };

    // Layout geometry (1400 x 900 canvas)
    const W = 1400;
    const H = 900;
    const CX = W / 2;
    const CY = H / 2 + 25;

    const { leftGroups, rightGroups } = useMemo(() => {
        const left: BranchGroup[] = [];
        const right: BranchGroup[] = [];
        groups.forEach((g, idx) => {
            if (idx % 2 === 0) left.push(g);
            else right.push(g);
        });
        return { leftGroups: left, rightGroups: right };
    }, [groups]);

    const computeSideLayout = (sideGroups: BranchGroup[], side: 'left' | 'right') => {
        if (sideGroups.length === 0) return [];
        const topPad = 175;
        const bottomPad = 60;
        const usableH = H - topPad - bottomPad;

        const weights = sideGroups.map((g) => Math.max(1, g.items.length));
        const totalWeight = weights.reduce((a, b) => a + b, 0);

        let cursorY = topPad;
        return sideGroups.map((group, idx) => {
            const sliceH = (weights[idx] / totalWeight) * usableH;
            const catY = cursorY + sliceH / 2;
            const catX = side === 'left' ? 425 : W - 425;

            const itemCount = group.items.length;
            const itemStartY = cursorY + 24;
            const itemEndY = cursorY + sliceH - 24;
            const itemNodes = group.items.map((item, iIdx) => {
                const iy =
                    itemCount === 1
                        ? catY
                        : itemStartY + (iIdx / (itemCount - 1)) * Math.max(40, itemEndY - itemStartY);
                const ix = side === 'left' ? 165 : W - 165;
                return { item, x: ix, y: iy };
            });

            cursorY += sliceH;
            return {
                group,
                catX,
                catY,
                itemNodes,
            };
        });
    };

    const leftLayout = useMemo(() => computeSideLayout(leftGroups, 'left'), [leftGroups]);
    const rightLayout = useMemo(() => computeSideLayout(rightGroups, 'right'), [rightGroups]);

    const handleDownloadPng = async () => {
        if (!svgRef.current) return;
        setExporting(true);
        try {
            const svgEl = svgRef.current;
            const serializer = new XMLSerializer();
            const svgString = serializer.serializeToString(svgEl);
            const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(svgBlob);

            const img = new Image();
            img.onload = () => {
                const scale = 2;
                const canvas = document.createElement('canvas');
                canvas.width = W * scale;
                canvas.height = H * scale;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.scale(scale, scale);
                    ctx.drawImage(img, 0, 0, W, H);

                    const pngUrl = canvas.toDataURL('image/png');
                    const link = document.createElement('a');
                    const safeName = studentName.replace(/[^a-zA-Z0-9_-]+/g, '-');
                    link.download = `MindMap-HS-Curriculum-${version}-${safeName}.png`;
                    link.href = pngUrl;
                    link.click();
                }
                URL.revokeObjectURL(url);
                setExporting(false);
            };
            img.onerror = () => {
                URL.revokeObjectURL(url);
                setExporting(false);
            };
            img.src = url;
        } catch {
            setExporting(false);
        }
    };

    const handlePrint = () => {
        if (!svgRef.current) return;
        const svgHtml = svgRef.current.outerHTML;
        const win = window.open('', '_blank', 'width=1200,height=800');
        if (!win) return;
        win.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Mind Map HS Curriculum - ${studentName}</title>
                <style>
                    @page { size: landscape; margin: 10mm; }
                    body { margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #fff; font-family: system-ui, -apple-system, sans-serif; }
                    svg { width: 100%; max-width: 100vw; height: auto; max-height: 96vh; }
                </style>
            </head>
            <body>${svgHtml}</body>
            </html>
        `);
        win.document.close();
        win.focus();
        setTimeout(() => {
            win.print();
        }, 300);
    };

    const studentInitials = studentName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join('');

    const totalTopicsCount = useMemo(
        () => assignments.reduce((sum, a) => sum + (a.topics?.length ?? a.topic_ids.length), 0),
        [assignments]
    );

    const renderVersion2 = () => {
        const renderSideCards = (sideGroups: BranchGroup[], side: 'left' | 'right') => {
            if (sideGroups.length === 0) return null;
            const topPad = 148;
            const bottomPad = 42;
            const usableH = H - topPad - bottomPad;
            const gap = 16;
            const cardH = Math.min(220, (usableH - gap * (sideGroups.length - 1)) / sideGroups.length);
            const totalUsedH = cardH * sideGroups.length + gap * (sideGroups.length - 1);
            const startY = topPad + (usableH - totalUsedH) / 2;
            const cardW = 430;
            const cardX = side === 'left' ? 48 : W - 48 - cardW;

            return sideGroups.map((group, idx) => {
                const c = group.color;
                const cy = startY + idx * (cardH + gap);
                const anchorY = cy + cardH / 2;
                const anchorX = side === 'left' ? cardX + cardW : cardX;
                const hubX = side === 'left' ? CX - 132 : CX + 132;
                const cp1X = side === 'left' ? hubX - 65 : hubX + 65;
                const cp2X = side === 'left' ? anchorX + 65 : anchorX - 65;
                const pathD = `M ${hubX} ${CY} C ${cp1X} ${CY}, ${cp2X} ${anchorY}, ${anchorX} ${anchorY}`;

                // Arrange subjects in 2 columns inside the card
                const cols = group.items.length > 3 ? 2 : 1;
                const pillW = cols === 2 ? (cardW - 36) / 2 : cardW - 28;
                const maxRows = Math.max(1, Math.floor((cardH - 54) / 38));
                const visibleItems = group.items.slice(0, maxRows * cols);

                return (
                    <g key={group.key}>
                        <path
                            d={pathD}
                            fill="none"
                            stroke={c.stroke}
                            strokeWidth={4}
                            strokeLinecap="round"
                            opacity={0.85}
                        />
                        <circle cx={hubX} cy={CY} r={5} fill={c.stroke} />
                        <circle cx={anchorX} cy={anchorY} r={5} fill={c.stroke} />

                        {/* Card Container */}
                        <rect
                            x={cardX}
                            y={cy}
                            width={cardW}
                            height={cardH}
                            rx={18}
                            fill="#FFFFFF"
                            stroke={c.light}
                            strokeWidth={2}
                            filter="url(#v2-shadow)"
                        />
                        {/* Colored Top Accent Strip */}
                        <rect
                            x={cardX}
                            y={cy}
                            width={cardW}
                            height={36}
                            rx={18}
                            fill={c.bg}
                        />
                        <rect
                            x={cardX}
                            y={cy + 20}
                            width={cardW}
                            height={16}
                            fill={c.bg}
                        />
                        <line
                            x1={cardX}
                            y1={cy + 36}
                            x2={cardX + cardW}
                            y2={cy + 36}
                            stroke={c.light}
                            strokeWidth={1.5}
                        />
                        <circle cx={cardX + 18} cy={cy + 18} r={6} fill={c.stroke} />
                        <text
                            x={cardX + 32}
                            y={cy + 23}
                            fontSize="14"
                            fontWeight="800"
                            fill={c.text}
                            fontFamily="Inter, system-ui, sans-serif"
                        >
                            {group.categoryName}
                        </text>
                        <text
                            x={cardX + cardW - 14}
                            y={cy + 22}
                            textAnchor="end"
                            fontSize="11"
                            fontWeight="700"
                            fill={c.stroke}
                            fontFamily="Inter, system-ui, sans-serif"
                        >
                            {group.items.length} Mapel
                        </text>

                        {/* Subject Pills inside Card */}
                        {visibleItems.map((item, iIdx) => {
                            const col = iIdx % cols;
                            const row = Math.floor(iIdx / cols);
                            const px = cardX + 14 + col * (pillW + 8);
                            const py = cy + 46 + row * 38;
                            const label = item.subject_name || 'Mapel';
                            const maxLen = cols === 2 ? 15 : 32;
                            const shortLabel = label.length > maxLen ? label.slice(0, maxLen - 1) + '…' : label;
                            const topicCount = item.topics?.length ?? item.topic_ids.length;
                            const emoji = getSubjectEmojiGlyph(item.subject_name);

                            return (
                                <g key={item.subject_id}>
                                    <rect
                                        x={px}
                                        y={py}
                                        width={pillW}
                                        height={31}
                                        rx={10}
                                        fill="#F8FAFC"
                                        stroke="#E2E8F0"
                                        strokeWidth={1.2}
                                    />
                                    <text x={px + 10} y={py + 20} fontSize="13">
                                        {emoji}
                                    </text>
                                    <text
                                        x={px + 30}
                                        y={py + 20}
                                        fontSize="12"
                                        fontWeight="700"
                                        fill="#1E293B"
                                        fontFamily="Inter, system-ui, sans-serif"
                                    >
                                        {shortLabel}
                                    </text>
                                    {showTopics && topicCount > 0 && (
                                        <text
                                            x={px + pillW - 8}
                                            y={py + 19}
                                            textAnchor="end"
                                            fontSize="10"
                                            fontWeight="700"
                                            fill={c.stroke}
                                            fontFamily="Inter, system-ui, sans-serif"
                                        >
                                            {topicCount}T
                                        </text>
                                    )}
                                </g>
                            );
                        })}
                    </g>
                );
            });
        };

        return (
            <g>
                <defs>
                    <linearGradient id="v2-bg" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#F8FAFC" />
                        <stop offset="100%" stopColor="#EFF6FF" />
                    </linearGradient>
                    <pattern id="v2-dots" width="24" height="24" patternUnits="userSpaceOnUse">
                        <circle cx="2" cy="2" r="1.2" fill="#CBD5E1" opacity="0.65" />
                    </pattern>
                    <filter id="v2-shadow" x="-5%" y="-5%" width="110%" height="115%">
                        <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#0F172A" floodOpacity="0.06" />
                    </filter>
                    <clipPath id="v2-avatar-clip">
                        <circle cx={CX} cy={CY - 42} r="48" />
                    </clipPath>
                    <clipPath id="v2-logo-clip">
                        <rect x="44" y="28" width="52" height="52" rx="12" />
                    </clipPath>
                </defs>

                <rect width={W} height={H} rx="24" fill="url(#v2-bg)" />
                <rect width={W} height={H} rx="24" fill="url(#v2-dots)" />

                {/* Top Editorial Header */}
                <rect x="32" y="20" width={W - 64} height="76" rx="20" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" filter="url(#v2-shadow)" />
                {schoolLogoUrl ? (
                    <image
                        href={schoolLogoUrl}
                        x="44"
                        y="28"
                        width="52"
                        height="52"
                        clipPath="url(#v2-logo-clip)"
                        preserveAspectRatio="xMidYMid slice"
                    />
                ) : (
                    <g>
                        <rect x="44" y="28" width="52" height="52" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                        <text x="70" y="61" textAnchor="middle" fontSize="20" fontWeight="900" fill="#1E3A8A" fontFamily="Inter, system-ui, sans-serif">
                            HS
                        </text>
                    </g>
                )}
                <text x="110" y="48" fontSize="15" fontWeight="800" fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
                    {schoolName}
                </text>
                <text x="110" y="68" fontSize="12" fontWeight="600" fill="#475569" fontFamily="Inter, system-ui, sans-serif">
                    {className ? `Kelas ${className}` : 'Homeschooling'}
                    {homeroomTeacherName ? `  •  Wali Kelas: ${homeroomTeacherName}` : ''}
                </text>

                {/* Right Header Title & Period */}
                <rect x={W - 360} y="30" width="314" height="56" rx="14" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.5" />
                <text x={W - 203} y="53" textAnchor="middle" fontSize="18" fontWeight="900" letterSpacing="1.5" fill="#1E3A8A" fontFamily="Inter, system-ui, sans-serif">
                    HS CURRICULUM
                </text>
                <text x={W - 203} y="73" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#2563EB" fontFamily="Inter, system-ui, sans-serif">
                    {periodLabel}
                </text>

                {/* Left & Right Cards */}
                {renderSideCards(leftGroups, 'left')}
                {renderSideCards(rightGroups, 'right')}

                {/* Center Student Hub Card */}
                <g filter="url(#v2-shadow)">
                    <rect
                        x={CX - 132}
                        y={CY - 112}
                        width="264"
                        height="224"
                        rx="32"
                        fill="#FFFFFF"
                        stroke="#2563EB"
                        strokeWidth="3"
                    />
                    <circle cx={CX} cy={CY - 42} r="52" fill="#DBEAFE" stroke="#2563EB" strokeWidth="3" />
                    {studentPhoto ? (
                        <image
                            href={studentPhoto}
                            x={CX - 48}
                            y={CY - 90}
                            width="96"
                            height="96"
                            clipPath="url(#v2-avatar-clip)"
                            preserveAspectRatio="xMidYMid slice"
                        />
                    ) : (
                        <text
                            x={CX}
                            y={CY - 30}
                            textAnchor="middle"
                            fontSize="30"
                            fontWeight="900"
                            fill="#1E3A8A"
                            fontFamily="Inter, system-ui, sans-serif"
                        >
                            {studentInitials || 'HS'}
                        </text>
                    )}
                    <text
                        x={CX}
                        y={CY + 36}
                        textAnchor="middle"
                        fontSize={studentName.length > 18 ? '16' : '20'}
                        fontWeight="900"
                        fill="#0F172A"
                        fontFamily="Inter, system-ui, sans-serif"
                    >
                        {studentName.toUpperCase()}
                    </text>
                    <rect x={CX - 95} y={CY + 50} width="190" height="28" rx="14" fill="#EFF6FF" />
                    <text
                        x={CX}
                        y={CY + 68}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="700"
                        fill="#1D4ED8"
                        fontFamily="Inter, system-ui, sans-serif"
                    >
                        {assignments.length} Mapel &bull; {totalTopicsCount} Topik
                    </text>
                </g>
            </g>
        );
    };

    const renderVersion3 = () => {
        const colCount = Math.max(1, groups.length);
        const sidePad = 40;
        const gap = 16;
        const colW = (W - sidePad * 2 - gap * (colCount - 1)) / colCount;
        const headerBottomY = 235;
        const railY = 268;
        const colTopY = 305;
        const colH = H - colTopY - 36;

        return (
            <g>
                <defs>
                    <filter id="v3-shadow" x="-5%" y="-5%" width="110%" height="115%">
                        <feDropShadow dx="0" dy="3" stdDeviation="5" floodColor="#0F172A" floodOpacity="0.06" />
                    </filter>
                    <clipPath id="v3-avatar-clip">
                        <circle cx={CX - 185} cy="135" r="42" />
                    </clipPath>
                    <clipPath id="v3-logo-clip">
                        <rect x="44" y="28" width="48" height="48" rx="12" />
                    </clipPath>
                </defs>

                <rect width={W} height={H} rx="24" fill="#F8FAFC" />
                <rect x="0" y="0" width={W} height="12" fill="#1D4ED8" />

                {/* Top-Left School & Class Info */}
                <g>
                    {schoolLogoUrl ? (
                        <image
                            href={schoolLogoUrl}
                            x="44"
                            y="28"
                            width="48"
                            height="48"
                            clipPath="url(#v3-logo-clip)"
                            preserveAspectRatio="xMidYMid slice"
                        />
                    ) : (
                        <g>
                            <rect x="44" y="28" width="48" height="48" rx="12" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2" />
                            <text x="68" y="59" textAnchor="middle" fontSize="18" fontWeight="900" fill="#1E3A8A" fontFamily="Inter, system-ui, sans-serif">
                                HS
                            </text>
                        </g>
                    )}
                    <text x="104" y="48" fontSize="14" fontWeight="800" fill="#0F172A" fontFamily="Inter, system-ui, sans-serif">
                        {schoolName}
                    </text>
                    <text x="104" y="67" fontSize="11.5" fontWeight="600" fill="#64748B" fontFamily="Inter, system-ui, sans-serif">
                        {className ? `Kelas ${className}` : 'Homeschooling'}
                        {homeroomTeacherName ? ` • Wali Kelas: ${homeroomTeacherName}` : ''}
                    </text>
                </g>

                {/* Top-Right Period Badge */}
                <rect x={W - 270} y="32" width="230" height="42" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <text x={W - 155} y="58" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8" fontFamily="Inter, system-ui, sans-serif">
                    Periode: {periodLabel}
                </text>

                {/* Top-Center Hero Student Node */}
                <g filter="url(#v3-shadow)">
                    <rect
                        x={CX - 255}
                        y="75"
                        width="510"
                        height="120"
                        rx="28"
                        fill="#FFFFFF"
                        stroke="#1D4ED8"
                        strokeWidth="3"
                    />
                    <circle cx={CX - 185} cy="135" r="46" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="3" />
                    {studentPhoto ? (
                        <image
                            href={studentPhoto}
                            x={CX - 227}
                            y="93"
                            width="84"
                            height="84"
                            clipPath="url(#v3-avatar-clip)"
                            preserveAspectRatio="xMidYMid slice"
                        />
                    ) : (
                        <text
                            x={CX - 185}
                            y="146"
                            textAnchor="middle"
                            fontSize="26"
                            fontWeight="900"
                            fill="#1E3A8A"
                            fontFamily="Inter, system-ui, sans-serif"
                        >
                            {studentInitials || 'HS'}
                        </text>
                    )}

                    <text
                        x={CX - 118}
                        y="112"
                        fontSize="11.5"
                        fontWeight="800"
                        letterSpacing="1.2"
                        fill="#2563EB"
                        fontFamily="Inter, system-ui, sans-serif"
                    >
                        PEMETAAN HS CURRICULUM
                    </text>
                    <text
                        x={CX - 118}
                        y="142"
                        fontSize={studentName.length > 20 ? '19' : '23'}
                        fontWeight="900"
                        fill="#0F172A"
                        fontFamily="Inter, system-ui, sans-serif"
                    >
                        {studentName.toUpperCase()}
                    </text>
                    <text
                        x={CX - 118}
                        y="166"
                        fontSize="12"
                        fontWeight="600"
                        fill="#64748B"
                        fontFamily="Inter, system-ui, sans-serif"
                    >
                        {groups.length} Kategori Kurikulum &bull; {assignments.length} Mapel &bull; {totalTopicsCount} Topik
                    </text>
                </g>

                {/* Trunk Connector */}
                <line x1={CX} y1="195" x2={CX} y2={railY} stroke="#1D4ED8" strokeWidth="4" />
                {groups.length > 1 && (
                    <line
                        x1={sidePad + colW / 2}
                        y1={railY}
                        x2={W - sidePad - colW / 2}
                        y2={railY}
                        stroke="#94A3B8"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />
                )}

                {/* Category Columns */}
                {groups.map((group, idx) => {
                    const c = group.color;
                    const cx = sidePad + idx * (colW + gap);
                    const centerColX = cx + colW / 2;
                    const maxItems = Math.max(1, Math.floor((colH - 64) / 52));
                    const visibleItems = group.items.slice(0, maxItems);

                    return (
                        <g key={group.key}>
                            <line
                                x1={centerColX}
                                y1={railY}
                                x2={centerColX}
                                y2={colTopY}
                                stroke={c.stroke}
                                strokeWidth="3.5"
                            />
                            <circle cx={centerColX} cy={railY} r={5} fill={c.stroke} />

                            <rect
                                x={cx}
                                y={colTopY}
                                width={colW}
                                height={colH}
                                rx="18"
                                fill="#FFFFFF"
                                stroke={c.light}
                                strokeWidth="2"
                                filter="url(#v3-shadow)"
                            />
                            <rect
                                x={cx}
                                y={colTopY}
                                width={colW}
                                height="48"
                                rx="18"
                                fill={c.bg}
                            />
                            <rect x={cx} y={colTopY + 30} width={colW} height="18" fill={c.bg} />
                            <line x1={cx} y1={colTopY + 48} x2={cx + colW} y2={colTopY + 48} stroke={c.light} strokeWidth="1.5" />

                            <text
                                x={centerColX}
                                y={colTopY + 26}
                                textAnchor="middle"
                                fontSize={colW < 210 ? '12.5' : '14'}
                                fontWeight="800"
                                fill={c.text}
                                fontFamily="Inter, system-ui, sans-serif"
                            >
                                {group.categoryName.length > 18 ? group.categoryName.slice(0, 17) + '…' : group.categoryName}
                            </text>
                            <text
                                x={centerColX}
                                y={colTopY + 41}
                                textAnchor="middle"
                                fontSize="10.5"
                                fontWeight="700"
                                fill={c.stroke}
                                fontFamily="Inter, system-ui, sans-serif"
                            >
                                {group.items.length} Mata Pelajaran
                            </text>

                            {visibleItems.map((item, iIdx) => {
                                const iy = colTopY + 60 + iIdx * 52;
                                const label = item.subject_name || 'Mapel';
                                const maxLen = colW < 210 ? 16 : 24;
                                const shortLabel = label.length > maxLen ? label.slice(0, maxLen - 1) + '…' : label;
                                const topicCount = item.topics?.length ?? item.topic_ids.length;
                                const emoji = getSubjectEmojiGlyph(item.subject_name);

                                return (
                                    <g key={item.subject_id}>
                                        <rect
                                            x={cx + 12}
                                            y={iy}
                                            width={colW - 24}
                                            height="42"
                                            rx="11"
                                            fill="#F8FAFC"
                                            stroke="#E2E8F0"
                                            strokeWidth="1.2"
                                        />
                                        <text x={cx + 22} y={iy + 26} fontSize="15">
                                            {emoji}
                                        </text>
                                        <text
                                            x={cx + 44}
                                            y={iy + (showTopics && topicCount > 0 ? 19 : 25)}
                                            fontSize="12"
                                            fontWeight="700"
                                            fill="#1E293B"
                                            fontFamily="Inter, system-ui, sans-serif"
                                        >
                                            {shortLabel}
                                        </text>
                                        {showTopics && topicCount > 0 && (
                                            <text
                                                x={cx + 44}
                                                y={iy + 33}
                                                fontSize="10"
                                                fontWeight="600"
                                                fill={c.stroke}
                                                fontFamily="Inter, system-ui, sans-serif"
                                            >
                                                {topicCount} Topik Materi
                                            </text>
                                        )}
                                    </g>
                                );
                            })}
                        </g>
                    );
                })}
            </g>
        );
    };

    const renderBranchSide = (
        layout: ReturnType<typeof computeSideLayout>,
        side: 'left' | 'right'
    ) => {
        return layout.map(({ group, catX, catY, itemNodes }) => {
            const c = group.color;
            const startX = side === 'left' ? CX - 115 : CX + 115;
            const startY = CY;
            const cp1X = side === 'left' ? startX - 70 : startX + 70;
            const cp2X = side === 'left' ? catX + 70 : catX - 70;
            const mainPath = `M ${startX} ${startY} C ${cp1X} ${startY}, ${cp2X} ${catY}, ${catX} ${catY}`;

            const catW = Math.min(200, Math.max(130, group.categoryName.length * 9 + 40));

            return (
                <g key={group.key}>
                    {/* Main curved branch from center to category */}
                    <path
                        d={mainPath}
                        fill="none"
                        stroke={c.stroke}
                        strokeWidth={5.5}
                        strokeLinecap="round"
                    />

                    {/* Sub-branches to subjects */}
                    {itemNodes.map(({ item, x, y }) => {
                        const subjStartX = side === 'left' ? catX - catW / 2 + 8 : catX + catW / 2 - 8;
                        const subjEndX = side === 'left' ? x + 95 : x - 95;
                        const sCp1X = side === 'left' ? subjStartX - 45 : subjStartX + 45;
                        const sCp2X = side === 'left' ? subjEndX + 45 : subjEndX - 45;
                        const subPath = `M ${subjStartX} ${catY} C ${sCp1X} ${catY}, ${sCp2X} ${y}, ${subjEndX} ${y}`;

                        const label = item.subject_name || 'Mapel';
                        const shortLabel = label.length > 18 ? label.slice(0, 17) + '…' : label;
                        const boxW = Math.min(220, Math.max(145, shortLabel.length * 7.8 + 56));
                        const boxX = x - boxW / 2;
                        const topicCount = item.topics?.length ?? item.topic_ids.length;
                        const emoji = getSubjectEmojiGlyph(item.subject_name);

                        return (
                            <g key={item.subject_id}>
                                <path
                                    d={subPath}
                                    fill="none"
                                    stroke={c.stroke}
                                    strokeWidth={3}
                                    strokeLinecap="round"
                                    opacity={0.9}
                                />
                                {/* Subject Pill */}
                                <rect
                                    x={boxX}
                                    y={y - 21}
                                    width={boxW}
                                    height={42}
                                    rx={21}
                                    fill="#FFFFFF"
                                    stroke={c.stroke}
                                    strokeWidth={2.5}
                                />
                                <circle
                                    cx={boxX + 22}
                                    cy={y}
                                    r={14}
                                    fill={c.light}
                                />
                                <text
                                    x={boxX + 22}
                                    y={y + 5}
                                    textAnchor="middle"
                                    fontSize="14"
                                >
                                    {emoji}
                                </text>
                                <text
                                    x={boxX + 42}
                                    y={y + (showTopics && topicCount > 0 ? -1 : 4)}
                                    fontSize="13.5"
                                    fontWeight="700"
                                    fill="#1E293B"
                                    fontFamily="Inter, system-ui, sans-serif"
                                >
                                    {shortLabel}
                                </text>
                                {showTopics && topicCount > 0 && (
                                    <text
                                        x={boxX + 42}
                                        y={y + 13}
                                        fontSize="10"
                                        fontWeight="600"
                                        fill={c.stroke}
                                        fontFamily="Inter, system-ui, sans-serif"
                                    >
                                        {topicCount} Topik Materi
                                    </text>
                                )}
                            </g>
                        );
                    })}

                    {/* Category Node Pill */}
                    <rect
                        x={catX - catW / 2}
                        y={catY - 24}
                        width={catW}
                        height={48}
                        rx={24}
                        fill={c.bg}
                        stroke={c.stroke}
                        strokeWidth={3}
                    />
                    <text
                        x={catX}
                        y={catY + 5}
                        textAnchor="middle"
                        fontSize="15"
                        fontWeight="800"
                        fill={c.text}
                        fontFamily="Inter, system-ui, sans-serif"
                    >
                        {group.categoryName}
                    </text>
                </g>
            );
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="5xl">
            <div className="p-4 sm:p-6 space-y-4 max-h-[92vh] overflow-y-auto">
                {/* Header Modal */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle pb-3">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-ink-main">
                                Generator Mind Map HS Curriculum
                            </h3>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-light text-brand-primary border border-brand-sky">
                                {VERSION_OPTIONS.find((v) => v.id === version)?.label}
                            </span>
                        </div>
                        <p className="text-xs text-ink-muted mt-0.5">
                            Otomatis disusun dari pemetaan HS Curriculum milik <strong>{studentName}</strong>.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-ink-muted hover:text-ink-main hover:bg-slate-100 font-bold"
                    >
                        ✕
                    </button>
                </div>

                {/* Pemilih Versi Mind Map */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {VERSION_OPTIONS.map((opt) => {
                        const active = version === opt.id;
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => setVersion(opt.id)}
                                className={`text-left px-3.5 py-2.5 rounded-xl border transition ${
                                    active
                                        ? 'border-brand-primary bg-brand-light/70 shadow-2xs'
                                        : 'border-line-subtle bg-white hover:bg-slate-50'
                                }`}
                            >
                                <div className={`text-xs font-bold ${active ? 'text-brand-primary' : 'text-ink-main'}`}>
                                    {opt.label}
                                </div>
                                <div className="text-[11px] text-ink-muted mt-0.5">{opt.desc}</div>
                            </button>
                        );
                    })}
                </div>

                {/* Toolbar Kustomisasi & Export */}
                <div className="rounded-xl border border-line-subtle bg-slate-50 p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                            <label htmlFor="mm_period" className="text-xs font-semibold text-ink-muted shrink-0">
                                Periode:
                            </label>
                            <input
                                id="mm_period"
                                type="text"
                                value={periodLabel}
                                onChange={(e) => setPeriodLabel(e.target.value)}
                                placeholder="Juli - Desember"
                                className="rounded-lg border-slate-300 text-base sm:text-xs min-h-[40px] sm:min-h-[34px] w-44 focus:border-brand-primary focus:ring-brand-primary"
                            />
                        </div>

                        <label className="inline-flex items-center gap-2 px-3 py-1.5 min-h-[40px] sm:min-h-[34px] rounded-lg border border-brand-sky bg-white text-xs font-semibold text-brand-primary hover:bg-brand-light cursor-pointer transition">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span>{studentPhoto ? 'Ganti Foto Siswa' : 'Upload Foto Siswa'}</span>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoUpload}
                                className="hidden"
                            />
                        </label>

                        {studentPhoto && (
                            <button
                                type="button"
                                onClick={() => setStudentPhoto(null)}
                                className="text-xs font-semibold text-rose-600 hover:underline"
                            >
                                Hapus Foto
                            </button>
                        )}

                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink-main cursor-pointer">
                            <input
                                type="checkbox"
                                checked={showTopics}
                                onChange={(e) => setShowTopics(e.target.checked)}
                                className="rounded text-brand-primary focus:ring-brand-primary"
                            />
                            <span>Tampilkan Jumlah Topik</span>
                        </label>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <SecondaryButton
                            type="button"
                            onClick={handlePrint}
                            className="flex-1 sm:flex-initial justify-center min-h-[42px] sm:min-h-[36px] text-xs"
                        >
                            Cetak / PDF
                        </SecondaryButton>
                        <PrimaryButton
                            type="button"
                            onClick={handleDownloadPng}
                            disabled={exporting || assignments.length === 0}
                            className="flex-1 sm:flex-initial justify-center min-h-[42px] sm:min-h-[36px] text-xs"
                        >
                            {exporting ? 'Membuat PNG...' : 'Download PNG'}
                        </PrimaryButton>
                    </div>
                </div>

                {/* Kanvas Mind Map SVG */}
                <div className="rounded-2xl border border-line-subtle bg-white p-2 sm:p-4 overflow-x-auto shadow-inner">
                    <svg
                        ref={svgRef}
                        viewBox={`0 0 ${W} ${H}`}
                        className="w-full min-w-[780px] h-auto select-none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        {version === 'v2' ? (
                            renderVersion2()
                        ) : version === 'v3' ? (
                            renderVersion3()
                        ) : (
                            <>
                                <defs>
                                    <clipPath id="student-avatar-clip">
                                        <circle cx={CX} cy={CY - 38} r="44" />
                                    </clipPath>
                                    <clipPath id="school-logo-clip">
                                        <rect x="44" y="34" width="60" height="60" rx="14" />
                                    </clipPath>
                                </defs>

                                {/* Background Paper */}
                                <rect width={W} height={H} rx="24" fill="#FFFFFF" />

                                {/* Decorative Corner Waves */}
                                <path
                                    d="M 0 0 L 185 0 C 145 55, 75 75, 0 135 Z"
                                    fill="#1D70D8"
                                    opacity="0.92"
                                />
                                <path
                                    d={`M ${W} ${H} L ${W - 195} ${H} C ${W - 140} ${H - 55}, ${W - 70} ${H - 75}, ${W} ${H - 145} Z`}
                                    fill="#1D70D8"
                                    opacity="0.92"
                                />

                                {/* Subtle Playful Sparkles / Stars */}
                                <text x="315" y="105" fontSize="22" fill="#3B82F6" opacity="0.7">✦</text>
                                <text x={W - 95} y="88" fontSize="22" fill="#2563EB" opacity="0.7">✦</text>
                                <text x={CX - 40} y={H - 52} fontSize="20" fill="#F59E0B" opacity="0.8">★</text>
                                <text x={W - 105} y={H - 185} fontSize="20" fill="#EC4899" opacity="0.7">✦</text>

                                {/* Top-Left School Badge */}
                                <g>
                                    <rect
                                        x="36"
                                        y="26"
                                        width="76"
                                        height="76"
                                        rx="18"
                                        fill="#FFFFFF"
                                        stroke="#1E3A8A"
                                        strokeWidth="3"
                                    />
                                    {schoolLogoUrl ? (
                                        <image
                                            href={schoolLogoUrl}
                                            x="44"
                                            y="34"
                                            width="60"
                                            height="60"
                                            clipPath="url(#school-logo-clip)"
                                            preserveAspectRatio="xMidYMid slice"
                                        />
                                    ) : (
                                        <text
                                            x="74"
                                            y="72"
                                            textAnchor="middle"
                                            fontSize="24"
                                            fontWeight="900"
                                            fill="#1E3A8A"
                                            fontFamily="Inter, system-ui, sans-serif"
                                        >
                                            HS
                                        </text>
                                    )}
                                    <text
                                        x="124"
                                        y="52"
                                        fontSize="13.5"
                                        fontWeight="800"
                                        fill="#1E293B"
                                        fontFamily="Inter, system-ui, sans-serif"
                                    >
                                        {schoolName}
                                    </text>
                                    {className && (
                                        <text
                                            x="124"
                                            y="71"
                                            fontSize="12"
                                            fontWeight="700"
                                            fill="#1D4ED8"
                                            fontFamily="Inter, system-ui, sans-serif"
                                        >
                                            Kelas {className}
                                        </text>
                                    )}
                                    {homeroomTeacherName && (
                                        <text
                                            x="124"
                                            y={className ? '89' : '71'}
                                            fontSize="11.5"
                                            fontWeight="600"
                                            fill="#64748B"
                                            fontFamily="Inter, system-ui, sans-serif"
                                        >
                                            Wali Kelas: {homeroomTeacherName}
                                        </text>
                                    )}
                                </g>

                                {/* Top-Center Title Banner */}
                                <g>
                                    <rect
                                        x={CX - 230}
                                        y="24"
                                        width="460"
                                        height="86"
                                        rx="43"
                                        fill="#FFFFFF"
                                        stroke="#1E3A8A"
                                        strokeWidth="3"
                                        strokeDasharray="10 6"
                                    />
                                    <text
                                        x={CX}
                                        y="64"
                                        textAnchor="middle"
                                        fontSize="30"
                                        fontWeight="900"
                                        letterSpacing="2"
                                        fill="#0F172A"
                                        fontFamily="Inter, system-ui, sans-serif"
                                    >
                                        HS CURRICULUM
                                    </text>
                                    <text
                                        x={CX}
                                        y="92"
                                        textAnchor="middle"
                                        fontSize="16"
                                        fontWeight="700"
                                        fill="#1D4ED8"
                                        fontFamily="Inter, system-ui, sans-serif"
                                    >
                                        {periodLabel}
                                    </text>
                                </g>

                                {/* Left & Right Branches */}
                                {renderBranchSide(leftLayout, 'left')}
                                {renderBranchSide(rightLayout, 'right')}

                                {/* Center Student Node (with Photo + Name) */}
                                <g>
                                    <rect
                                        x={CX - 125}
                                        y={CY - 96}
                                        width="250"
                                        height="176"
                                        rx="44"
                                        fill="#FFFFFF"
                                        stroke="#0F172A"
                                        strokeWidth="4"
                                    />
                                    <rect
                                        x={CX - 117}
                                        y={CY - 88}
                                        width="234"
                                        height="160"
                                        rx="38"
                                        fill="#F8FAFC"
                                        stroke="#1D4ED8"
                                        strokeWidth="2.5"
                                        strokeDasharray="7 5"
                                    />
                                    <circle
                                        cx={CX}
                                        cy={CY - 38}
                                        r="47"
                                        fill="#DBEAFE"
                                        stroke="#1D4ED8"
                                        strokeWidth="3"
                                    />
                                    {studentPhoto ? (
                                        <image
                                            href={studentPhoto}
                                            x={CX - 44}
                                            y={CY - 82}
                                            width="88"
                                            height="88"
                                            clipPath="url(#student-avatar-clip)"
                                            preserveAspectRatio="xMidYMid slice"
                                        />
                                    ) : (
                                        <text
                                            x={CX}
                                            y={CY - 27}
                                            textAnchor="middle"
                                            fontSize="28"
                                            fontWeight="900"
                                            fill="#1E3A8A"
                                            fontFamily="Inter, system-ui, sans-serif"
                                        >
                                            {studentInitials || 'HS'}
                                        </text>
                                    )}
                                    <text
                                        x={CX}
                                        y={CY + 38}
                                        textAnchor="middle"
                                        fontSize={studentName.length > 18 ? '18' : '22'}
                                        fontWeight="900"
                                        fill="#0F172A"
                                        fontFamily="Inter, system-ui, sans-serif"
                                    >
                                        {studentName.toUpperCase()}
                                    </text>
                                    <text
                                        x={CX}
                                        y={CY + 58}
                                        textAnchor="middle"
                                        fontSize="11.5"
                                        fontWeight="700"
                                        fill="#64748B"
                                        fontFamily="Inter, system-ui, sans-serif"
                                    >
                                        {assignments.length} Mata Pelajaran &bull; {groups.length} Kategori
                                    </text>
                                </g>
                            </>
                        )}
                    </svg>
                </div>
            </div>
        </Modal>
    );
}
