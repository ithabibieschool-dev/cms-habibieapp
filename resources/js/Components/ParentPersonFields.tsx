import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import React from 'react';

export const EDUCATION_LEVEL_OPTIONS = [
    'Tidak Sekolah',
    'SD / Sederajat',
    'SMP / Sederajat',
    'SMA / Sederajat',
    'D1 / D2 / D3',
    'D4 / S1',
    'S2',
    'S3',
] as const;

export const INCOME_RANGE_OPTIONS = [
    'Tidak Berpenghasilan',
    '< Rp 1.000.000',
    'Rp 1.000.000 - Rp 3.000.000',
    'Rp 3.000.000 - Rp 5.000.000',
    'Rp 5.000.000 - Rp 10.000.000',
    '> Rp 10.000.000',
] as const;

export interface ParentPersonValues {
    name: string;
    phone: string;
    nik: string;
    birth_year: string;
    education: string;
    occupation: string;
    income: string;
}

interface Props {
    title: string;
    idPrefix: string;
    values: ParentPersonValues;
    onChange: (field: keyof ParentPersonValues, value: string) => void;
    errors?: Partial<Record<keyof ParentPersonValues, string>>;
    accentClass?: string;
}

export default function ParentPersonFields({
    title,
    idPrefix,
    values,
    onChange,
    errors = {},
    accentClass = 'text-gray-900',
}: Props) {
    return (
        <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-3.5 sm:p-4 space-y-3">
            <h4 className={`font-bold text-xs uppercase tracking-wider ${accentClass}`}>
                {title}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <InputLabel htmlFor={`${idPrefix}_name`} value="Nama Lengkap" />
                    <TextInput
                        id={`${idPrefix}_name`}
                        type="text"
                        className="mt-1 block w-full text-xs"
                        placeholder="Nama lengkap..."
                        value={values.name}
                        onChange={(e) => onChange('name', e.target.value)}
                    />
                    <InputError message={errors.name} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor={`${idPrefix}_phone`} value="No. Telepon / WhatsApp" />
                    <TextInput
                        id={`${idPrefix}_phone`}
                        type="text"
                        className="mt-1 block w-full text-xs font-mono"
                        placeholder="081..."
                        value={values.phone}
                        onChange={(e) => onChange('phone', e.target.value)}
                    />
                    <InputError message={errors.phone} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor={`${idPrefix}_nik`} value="NIK" />
                    <TextInput
                        id={`${idPrefix}_nik`}
                        type="text"
                        maxLength={20}
                        className="mt-1 block w-full text-xs font-mono"
                        placeholder="16 digit NIK"
                        value={values.nik}
                        onChange={(e) => onChange('nik', e.target.value)}
                    />
                    <InputError message={errors.nik} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor={`${idPrefix}_birth_year`} value="Tahun Lahir" />
                    <TextInput
                        id={`${idPrefix}_birth_year`}
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        className="mt-1 block w-full text-xs font-mono"
                        placeholder="Contoh: 1982"
                        value={values.birth_year}
                        onChange={(e) => onChange('birth_year', e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                    />
                    <InputError message={errors.birth_year} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor={`${idPrefix}_education`} value="Jenjang Pendidikan" />
                    <select
                        id={`${idPrefix}_education`}
                        className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        value={values.education}
                        onChange={(e) => onChange('education', e.target.value)}
                    >
                        <option value="">-- Pilih Jenjang Pendidikan --</option>
                        {EDUCATION_LEVEL_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                                {opt}
                            </option>
                        ))}
                    </select>
                    <InputError message={errors.education} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor={`${idPrefix}_occupation`} value="Pekerjaan" />
                    <TextInput
                        id={`${idPrefix}_occupation`}
                        type="text"
                        className="mt-1 block w-full text-xs"
                        placeholder="Contoh: Wiraswasta, Guru, Karyawan Swasta"
                        value={values.occupation}
                        onChange={(e) => onChange('occupation', e.target.value)}
                    />
                    <InputError message={errors.occupation} className="mt-1" />
                </div>

                <div className="sm:col-span-2">
                    <InputLabel htmlFor={`${idPrefix}_income`} value="Penghasilan per Bulan" />
                    <select
                        id={`${idPrefix}_income`}
                        className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        value={values.income}
                        onChange={(e) => onChange('income', e.target.value)}
                    >
                        <option value="">-- Pilih Rentang Penghasilan --</option>
                        {INCOME_RANGE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                                {opt}
                            </option>
                        ))}
                    </select>
                    <InputError message={errors.income} className="mt-1" />
                </div>
            </div>
        </div>
    );
}
