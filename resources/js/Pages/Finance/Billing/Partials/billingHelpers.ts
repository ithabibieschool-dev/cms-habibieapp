import { InvoiceStatus, StudentInvoiceItem, StudentPaymentItem } from '@/types';

export interface GroupedStudentInvoiceItem extends StudentInvoiceItem {
    is_installment_group?: boolean;
    is_monthly_group?: boolean;
    group_type?: 'installment' | 'monthly';
    group_key?: string;
    base_title?: string;
    installment_count?: number;
    installment_paid_count?: number;
    active_installment?: StudentInvoiceItem | null;
    installments?: StudentInvoiceItem[];
    admission_fee_component_id?: number | null;
    admission_fee_component?: {
        id: number;
        name: string;
        billing_cycle?: string;
    } | null;
    extracurricular_id?: number | null;
    extracurricular?: {
        id: number;
        name: string;
        billing_type?: string;
    } | null;
}

/**
 * Mendeteksi apakah sebuah invoice merupakan bagian dari skema cicilan/termin.
 */
export function isInstallmentInvoice(invoice: StudentInvoiceItem): boolean {
    const title = invoice.title || '';
    const notes = invoice.notes || '';
    const tariffCycle = (invoice.fee_tariff?.billing_cycle as string) || '';

    if (tariffCycle === 'cicilan') return true;
    if (/(cicilan|termin|angsuran|uang muka|\bdp\b)/i.test(title)) return true;
    if (/invoice cicilan/i.test(notes)) return true;

    return false;
}

/**
 * Mendeteksi apakah sebuah invoice merupakan tagihan bulanan (SPP, katering, dll.).
 */
export function isMonthlyInvoice(invoice: StudentInvoiceItem): boolean {
    if (isInstallmentInvoice(invoice)) return false;

    const invAny = invoice as GroupedStudentInvoiceItem;
    const tariffCycle = (invoice.fee_tariff?.billing_cycle as string) || '';
    const compCycle = invAny.admission_fee_component?.billing_cycle || '';

    if (tariffCycle === 'bulanan' || compCycle === 'bulanan' || invAny.extracurricular?.billing_type === 'bulanan') return true;
    if (invoice.period && /^\d{4}-\d{2}$/.test(invoice.period)) return true;
    if (/\bspp\b|bulanan/i.test(invoice.title || '')) return true;

    return false;
}

/**
 * Mengekstrak nama induk tagihan bulanan tanpa periode/bulan.
 */
export function getMonthlyBaseTitle(title: string): string {
    const cleaned = (title || '')
        .replace(/\s*[-–—]?\s*(?:periode|bulan)?\s*\(?20\d{2}-\d{2}\)?/gi, '')
        .replace(/\s*[-–—]?\s*(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+20\d{2}/gi, '')
        .replace(/^[\s\-–—]+|[\s\-–—]+$/g, '')
        .trim();
    return cleaned || title || 'Tagihan Bulanan';
}

export function getMonthlyGroupKey(invoice: StudentInvoiceItem): string {
    const invAny = invoice as GroupedStudentInvoiceItem;
    if (invoice.fee_tariff_id) {
        return `student_${invoice.student_id}_monthly_tariff_${invoice.fee_tariff_id}`;
    }
    if (invAny.admission_fee_component_id) {
        return `student_${invoice.student_id}_monthly_comp_${invAny.admission_fee_component_id}`;
    }
    if (invAny.extracurricular_id) {
        return `student_${invoice.student_id}_monthly_ekskul_${invAny.extracurricular_id}`;
    }
    const baseTitle = getMonthlyBaseTitle(invoice.title).toLowerCase();
    return `student_${invoice.student_id}_monthly_title_${baseTitle}`;
}

/**
 * Mengekstrak nama induk tagihan tanpa embel-embel termin/cicilan.
 * Contoh: "Biaya Masuk (Cicilan 1)" -> "Biaya Masuk"
 */
export function getInstallmentBaseTitle(title: string): string {
    const cleaned = (title || '')
        .replace(/\s*\([^)]*(cicilan|termin|angsuran|uang muka|\bdp\b)[^)]*\)/gi, '')
        .trim();
    return cleaned || title || 'Tagihan Cicilan';
}

/**
 * Mengekstrak label termin dari judul invoice.
 * Contoh: "Biaya Masuk (Cicilan 1)" -> "Cicilan 1"
 */
export function getInstallmentTermLabel(title: string, defaultIndex = 1): string {
    const match = (title || '').match(/\(([^)]*(?:cicilan|termin|angsuran|uang muka|\bdp\b)[^)]*)\)/i);
    if (match && match[1]) {
        return match[1].trim();
    }
    return `Termin ${defaultIndex}`;
}

/**
 * Menghasilkan kunci unik kelompok cicilan berdasarkan siswa dan nomor penawaran/judul induk.
 */
export function getInstallmentGroupKey(invoice: StudentInvoiceItem): string {
    const studentId = invoice.student_id;
    const notes = invoice.notes || '';

    // Cek referensi nomor penawaran trial class di catatan: misal TC-202610-0001
    const offerMatch = notes.match(/TC-\d{6}-\d{4}/i);
    if (offerMatch) {
        return `student_${studentId}_offer_${offerMatch[0]}`;
    }

    const baseTitle = getInstallmentBaseTitle(invoice.title).toLowerCase();
    return `student_${studentId}_title_${baseTitle}`;
}

/**
 * Mengelompokkan invoice-invoice cicilan maupun tagihan bulanan (SPP, dll.) siswa yang sama
 * menjadi satu baris master representatif agar tabel tetap ringkas.
 */
export function groupInvoicesByInstallment(invoices: StudentInvoiceItem[]): GroupedStudentInvoiceItem[] {
    if (!Array.isArray(invoices) || invoices.length === 0) {
        return [];
    }

    const result: GroupedStudentInvoiceItem[] = [];
    const groupMap = new Map<string, { type: 'installment' | 'monthly'; items: StudentInvoiceItem[] }>();
    const groupOrder: string[] = [];

    for (const inv of invoices) {
        if (isInstallmentInvoice(inv)) {
            const key = getInstallmentGroupKey(inv);
            if (!groupMap.has(key)) {
                groupMap.set(key, { type: 'installment', items: [] });
                groupOrder.push(key);
            }
            groupMap.get(key)!.items.push(inv);
        } else if (isMonthlyInvoice(inv)) {
            const key = getMonthlyGroupKey(inv);
            if (!groupMap.has(key)) {
                groupMap.set(key, { type: 'monthly', items: [] });
                groupOrder.push(key);
            }
            groupMap.get(key)!.items.push(inv);
        } else {
            result.push(inv);
        }
    }

    for (const key of groupOrder) {
        const { type, items } = groupMap.get(key)!;
        const isMonthly = type === 'monthly';

        const sortedItems = [...items].sort((a, b) => {
            if (isMonthly && a.period && b.period && a.period !== b.period) {
                return a.period.localeCompare(b.period);
            }
            const dateCmp = new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
            return dateCmp !== 0 ? dateCmp : a.id - b.id;
        });

        const baseTitle = isMonthly
            ? getMonthlyBaseTitle(sortedItems[0]?.title || '')
            : getInstallmentBaseTitle(sortedItems[0]?.title || '');
        const totalAmount = sortedItems.reduce((acc, it) => acc + (it.total_amount || 0), 0);
        const paidAmount = sortedItems.reduce((acc, it) => acc + (it.paid_amount || 0), 0);
        const remainingAmount = sortedItems.reduce((acc, it) => acc + (it.remaining_amount || 0), 0);

        const paidCount = sortedItems.filter((it) => it.status === 'lunas').length;
        const totalCount = sortedItems.length;

        const activeInstallment = sortedItems.find((it) => it.status !== 'lunas') || sortedItems[sortedItems.length - 1];

        const nowStr = new Date().toDateString();
        const hasOverdue = sortedItems.some(
            (it) => it.status !== 'lunas' && it.status !== 'batal' && new Date(it.due_date) < new Date(nowStr)
        );

        const allPayments: StudentPaymentItem[] = [];
        sortedItems.forEach((it) => {
            if (Array.isArray(it.payments)) {
                it.payments.forEach((p) => {
                    allPayments.push({
                        ...p,
                        student: p.student || it.student,
                        student_invoice: p.student_invoice || it,
                    });
                });
            }
        });
        allPayments.sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime());

        const masterInvoice: GroupedStudentInvoiceItem = {
            ...activeInstallment,
            id: activeInstallment.id,
            group_type: type,
            is_installment_group: !isMonthly,
            is_monthly_group: isMonthly,
            group_key: key,
            base_title: baseTitle,
            title: isMonthly
                ? (totalCount > 1 ? `${baseTitle} (${totalCount} Bulan)` : sortedItems[0]?.title || baseTitle)
                : (totalCount > 1 ? `${baseTitle} (Paket Cicilan ${totalCount}x)` : baseTitle),
            invoice_number: totalCount > 1
                ? (isMonthly
                    ? `${totalCount} Periode (${sortedItems[0]?.period || sortedItems[0]?.invoice_number} s/d ${sortedItems[sortedItems.length - 1]?.period || sortedItems[sortedItems.length - 1]?.invoice_number})`
                    : `${totalCount} Termin (${sortedItems[0]?.invoice_number} s/d ${sortedItems[sortedItems.length - 1]?.invoice_number})`)
                : activeInstallment.invoice_number,
            total_amount: totalAmount,
            paid_amount: paidAmount,
            remaining_amount: remainingAmount,
            status: remainingAmount <= 0 ? 'lunas' : (hasOverdue ? (paidAmount > 0 ? 'sebagian' : 'belum_bayar') : (paidAmount > 0 ? 'sebagian' : 'belum_bayar')),
            due_date: activeInstallment.due_date,
            installment_count: totalCount,
            installment_paid_count: paidCount,
            active_installment: activeInstallment,
            installments: sortedItems,
            payments: allPayments,
        };

        result.push(masterInvoice);
    }

    return result;
}
