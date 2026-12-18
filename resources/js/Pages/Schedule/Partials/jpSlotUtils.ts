export interface JpSettings {
    jp_duration_minutes: number;
    schedule_start_time: string;
    schedule_slot_count: number;
    target_jp_per_week: number;
}

export interface JpTimeSlot {
    id: string;
    jpNumber: number;
    label: string;
    shortLabel: string;
    start: string;
    end: string;
}

export const DEFAULT_JP_SETTINGS: JpSettings = {
    jp_duration_minutes: 45,
    schedule_start_time: '07:00',
    schedule_slot_count: 10,
    target_jp_per_week: 24,
};

function formatMinutesToHHmm(totalMinutes: number, sep: ':' | '.' = ':'): string {
    const normalized = ((totalMinutes % 1440) + 1440) % 1440;
    const h = Math.floor(normalized / 60);
    const m = normalized % 60;
    return `${String(h).padStart(2, '0')}${sep}${String(m).padStart(2, '0')}`;
}

export function generateJpTimeSlots(settings?: Partial<JpSettings> | null): JpTimeSlot[] {
    const duration = Math.max(15, Math.min(180, Number(settings?.jp_duration_minutes || DEFAULT_JP_SETTINGS.jp_duration_minutes)));
    const slotCount = Math.max(1, Number(settings?.schedule_slot_count || DEFAULT_JP_SETTINGS.schedule_slot_count));
    const startStr = settings?.schedule_start_time && /^\d{2}:\d{2}$/.test(settings.schedule_start_time)
        ? settings.schedule_start_time
        : DEFAULT_JP_SETTINGS.schedule_start_time;

    const [startHour, startMinute] = startStr.split(':').map(Number);
    let currentMinutes = startHour * 60 + startMinute;

    const slots: JpTimeSlot[] = [];
    for (let i = 1; i <= slotCount; i++) {
        const endMinutes = currentMinutes + duration;
        const start = formatMinutesToHHmm(currentMinutes, ':');
        const end = formatMinutesToHHmm(endMinutes, ':');
        const startDot = formatMinutesToHHmm(currentMinutes, '.');
        const endDot = formatMinutesToHHmm(endMinutes, '.');

        slots.push({
            id: start,
            jpNumber: i,
            label: `${startDot} - ${endDot}`,
            shortLabel: `JP ${i}`,
            start,
            end,
        });

        currentMinutes = endMinutes;
    }

    return slots;
}
