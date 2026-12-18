import { TrialClassOfferItem } from '@/types';

export interface PayableItemOption {
    key: string;
    name: string;
    amount: number;
    badge?: string;
    subtext?: string;
    due_date?: string | null;
    is_dp?: boolean;
    is_future?: boolean;
    is_required_for_admission?: boolean;
}

export const getConvertPayableItems = (offer?: TrialClassOfferItem | null): PayableItemOption[] => {
    if (!offer) return [];
    const items: PayableItemOption[] = [];
    const todayStr = new Date().toISOString().split('T')[0];

    if (offer.custom_fee_items && offer.custom_fee_items.length > 0) {
        const installmentItems = offer.custom_fee_items.filter(
            (it) => it.installment_eligible || it.type === 'entrance_fee'
        );
        const nonInstallmentItems = offer.custom_fee_items.filter(
            (it) => !it.installment_eligible && it.type !== 'entrance_fee'
        );

        // Installment items
        if (installmentItems.length > 0) {
            if (offer.installment_count > 1 && offer.installment_details && offer.installment_details.length > 0) {
                offer.installment_details.forEach((term, idx) => {
                    const termNumber = term.term ?? term.installment_number ?? (idx + 1);
                    const termLabel = term.name ?? term.description ?? `Cicilan ke-${termNumber}`;
                    const isDp = !!term.is_dp;
                    const dueDate = term.due_date;
                    const isFuture = !isDp && !!dueDate && dueDate > todayStr;

                    items.push({
                        key: `installment_${termNumber}`,
                        name: isDp ? termLabel : `Biaya Masuk (${termLabel})`,
                        amount: term.amount,
                        badge: isDp ? 'Uang Muka (DP)' : `Termin ${termNumber}/${offer.installment_count}`,
                        subtext: dueDate ? `Jatuh tempo: ${dueDate}${isFuture ? ' (Mendatang)' : ''}` : undefined,
                        due_date: dueDate,
                        is_dp: isDp,
                        is_future: isFuture,
                        is_required_for_admission: !isFuture,
                    });
                });
            } else {
                installmentItems.forEach((it) => {
                    const finalAmt = it.final_amount ?? Math.max(0, it.amount - (it.discount || 0));
                    if (finalAmt > 0) {
                        items.push({
                            key: it.id || `item_${it.name}`,
                            name: it.name,
                            amount: finalAmt,
                            badge: 'Biaya Masuk / Pangkal',
                            subtext: it.discount > 0 ? `Diskon: Rp ${Number(it.discount).toLocaleString('id-ID')}` : undefined,
                            due_date: null,
                            is_dp: false,
                            is_future: false,
                            is_required_for_admission: true,
                        });
                    }
                });
            }
        }

        // Non-installment items
        nonInstallmentItems.forEach((it) => {
            const finalAmt = it.final_amount ?? Math.max(0, it.amount - (it.discount || 0));
            if (finalAmt > 0) {
                items.push({
                    key: it.id || `item_${it.name}`,
                    name: it.name,
                    amount: finalAmt,
                    badge: it.type === 'spp_bulanan' ? 'SPP Perdana' : 'Biaya Tambahan',
                    subtext: it.discount > 0 ? `Diskon: Rp ${Number(it.discount).toLocaleString('id-ID')}` : undefined,
                    due_date: null,
                    is_dp: false,
                    is_future: false,
                    is_required_for_admission: true,
                });
            }
        });
    } else {
        // Legacy items
        const netEntrance = Math.max(0, offer.nominal_uang_pangkal - offer.discount_uang_pangkal);
        if (netEntrance > 0) {
            if (offer.installment_count > 1 && offer.installment_details && offer.installment_details.length > 0) {
                offer.installment_details.forEach((term, idx) => {
                    const termNumber = term.term ?? term.installment_number ?? (idx + 1);
                    const termLabel = term.name ?? term.description ?? `Cicilan ke-${termNumber}`;
                    const isDp = !!term.is_dp;
                    const dueDate = term.due_date;
                    const isFuture = !isDp && !!dueDate && dueDate > todayStr;

                    items.push({
                        key: `installment_${termNumber}`,
                        name: term.is_dp ? termLabel : `Uang Pangkal (${termLabel})`,
                        amount: term.amount,
                        badge: term.is_dp ? 'Uang Muka (DP)' : `Termin ${termNumber}/${offer.installment_count}`,
                        subtext: dueDate ? `Jatuh tempo: ${dueDate}${isFuture ? ' (Mendatang)' : ''}` : undefined,
                        due_date: dueDate,
                        is_dp: isDp,
                        is_future: isFuture,
                        is_required_for_admission: !isFuture,
                    });
                });
            } else {
                items.push({
                    key: 'entrance_fee',
                    name: 'Uang Pangkal / Biaya Masuk',
                    amount: netEntrance,
                    badge: 'Uang Pangkal',
                    due_date: null,
                    is_dp: false,
                    is_future: false,
                    is_required_for_admission: true,
                });
            }
        }

        if (offer.nominal_spp_bulanan > 0) {
            items.push({
                key: 'spp',
                name: 'SPP Bulan Pertama',
                amount: offer.nominal_spp_bulanan,
                badge: 'SPP Siswa',
                due_date: null,
                is_dp: false,
                is_future: false,
                is_required_for_admission: true,
            });
        }

        if (offer.nominal_uang_seragam > 0) {
            items.push({
                key: 'uniform_book',
                name: 'Paket Seragam & Modul Buku Belajar',
                amount: offer.nominal_uang_seragam,
                badge: 'Perlengkapan',
                due_date: null,
                is_dp: false,
                is_future: false,
                is_required_for_admission: true,
            });
        }
    }

    return items;
};

