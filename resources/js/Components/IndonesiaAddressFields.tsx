import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import axios from 'axios';
import React, { useEffect, useState } from 'react';

export interface RegionOption {
    id: string;
    name: string;
}

export interface StructuredAddressValues {
    address: string;
    province_code: string;
    province_name: string;
    regency_code: string;
    regency_name: string;
    district_code: string;
    district_name: string;
    village_code: string;
    village_name: string;
    hamlet: string;
    postal_code: string;
    latitude?: string;
    longitude?: string;
    distance_to_school_km?: string;
}

interface Props {
    values: StructuredAddressValues;
    onPatch: (patch: Partial<StructuredAddressValues>) => void;
    errors?: Partial<Record<keyof StructuredAddressValues, string>>;
    idPrefix?: string;
    showCoordinates?: boolean;
}

export default function IndonesiaAddressFields({
    values,
    onPatch,
    errors = {},
    idPrefix = 'addr',
    showCoordinates = false,
}: Props) {
    const [provinces, setProvinces] = useState<RegionOption[]>([]);
    const [regencies, setRegencies] = useState<RegionOption[]>([]);
    const [districts, setDistricts] = useState<RegionOption[]>([]);
    const [villages, setVillages] = useState<RegionOption[]>([]);
    const [postalCodes, setPostalCodes] = useState<RegionOption[]>([]);

    const [loadingProvinces, setLoadingProvinces] = useState(false);
    const [loadingRegencies, setLoadingRegencies] = useState(false);
    const [loadingDistricts, setLoadingDistricts] = useState(false);
    const [loadingVillages, setLoadingVillages] = useState(false);

    useEffect(() => {
        let active = true;
        setLoadingProvinces(true);
        axios
            .get(route('api.regions.provinces'))
            .then((res) => {
                if (active) setProvinces(res.data?.data ?? []);
            })
            .catch(() => {
                if (active) setProvinces([]);
            })
            .finally(() => {
                if (active) setLoadingProvinces(false);
            });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!values.province_code) {
            setRegencies([]);
            return;
        }
        let active = true;
        setLoadingRegencies(true);
        axios
            .get(route('api.regions.regencies'), { params: { province_id: values.province_code } })
            .then((res) => {
                if (active) setRegencies(res.data?.data ?? []);
            })
            .catch(() => {
                if (active) setRegencies([]);
            })
            .finally(() => {
                if (active) setLoadingRegencies(false);
            });
        return () => {
            active = false;
        };
    }, [values.province_code]);

    useEffect(() => {
        if (!values.regency_code) {
            setDistricts([]);
            return;
        }
        let active = true;
        setLoadingDistricts(true);
        axios
            .get(route('api.regions.districts'), { params: { regency_id: values.regency_code } })
            .then((res) => {
                if (active) setDistricts(res.data?.data ?? []);
            })
            .catch(() => {
                if (active) setDistricts([]);
            })
            .finally(() => {
                if (active) setLoadingDistricts(false);
            });
        return () => {
            active = false;
        };
    }, [values.regency_code]);

    useEffect(() => {
        if (!values.district_code) {
            setVillages([]);
            setPostalCodes([]);
            return;
        }
        let active = true;
        setLoadingVillages(true);

        Promise.all([
            axios.get(route('api.regions.villages'), { params: { district_id: values.district_code } }),
            values.regency_code
                ? axios.get(route('api.regions.postal-codes'), {
                      params: {
                          regency_id: values.regency_code,
                          district_id: values.district_code,
                      },
                  })
                : Promise.resolve({ data: { data: [] } }),
        ])
            .then(([villagesRes, postalRes]) => {
                if (!active) return;
                setVillages(villagesRes.data?.data ?? []);
                const codes: RegionOption[] = postalRes.data?.data ?? [];
                setPostalCodes(codes);
                if (!values.postal_code && codes.length > 0) {
                    onPatch({ postal_code: codes[0].name });
                }
            })
            .catch(() => {
                if (!active) return;
                setVillages([]);
                setPostalCodes([]);
            })
            .finally(() => {
                if (active) setLoadingVillages(false);
            });

        return () => {
            active = false;
        };
    }, [values.district_code, values.regency_code]);

    const handleProvinceChange = (code: string) => {
        const selected = provinces.find((p) => p.id === code);
        onPatch({
            province_code: code,
            province_name: selected?.name ?? '',
            regency_code: '',
            regency_name: '',
            district_code: '',
            district_name: '',
            village_code: '',
            village_name: '',
            postal_code: '',
        });
    };

    const handleRegencyChange = (code: string) => {
        const selected = regencies.find((r) => r.id === code);
        onPatch({
            regency_code: code,
            regency_name: selected?.name ?? '',
            district_code: '',
            district_name: '',
            village_code: '',
            village_name: '',
            postal_code: '',
        });
    };

    const handleDistrictChange = (code: string) => {
        const selected = districts.find((d) => d.id === code);
        onPatch({
            district_code: code,
            district_name: selected?.name ?? '',
            village_code: '',
            village_name: '',
            postal_code: '',
        });
    };

    const handleVillageChange = (code: string) => {
        const selected = villages.find((v) => v.id === code);
        onPatch({
            village_code: code,
            village_name: selected?.name ?? '',
        });
    };

    return (
        <div className="space-y-3 rounded-xl border border-gray-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-800">
                    📍 Alamat Lengkap Siswa (Wilayah Indonesia)
                </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <InputLabel htmlFor={`${idPrefix}_province`} value="Propinsi" />
                    <select
                        id={`${idPrefix}_province`}
                        value={values.province_code}
                        onChange={(e) => handleProvinceChange(e.target.value)}
                        className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    >
                        <option value="">
                            {loadingProvinces ? 'Memuat propinsi...' : '-- Pilih Propinsi --'}
                        </option>
                        {values.province_code &&
                            values.province_name &&
                            !provinces.some((p) => p.id === values.province_code) && (
                                <option value={values.province_code}>{values.province_name}</option>
                            )}
                        {provinces.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name}
                            </option>
                        ))}
                    </select>
                    <InputError message={errors.province_name} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor={`${idPrefix}_regency`} value="Kabupaten / Kota" />
                    <select
                        id={`${idPrefix}_regency`}
                        value={values.regency_code}
                        onChange={(e) => handleRegencyChange(e.target.value)}
                        disabled={!values.province_code || loadingRegencies}
                        className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
                    >
                        <option value="">
                            {!values.province_code
                                ? '-- Pilih Propinsi dulu --'
                                : loadingRegencies
                                ? 'Memuat kabupaten/kota...'
                                : '-- Pilih Kabupaten / Kota --'}
                        </option>
                        {values.regency_code &&
                            values.regency_name &&
                            !regencies.some((r) => r.id === values.regency_code) && (
                                <option value={values.regency_code}>{values.regency_name}</option>
                            )}
                        {regencies.map((r) => (
                            <option key={r.id} value={r.id}>
                                {r.name}
                            </option>
                        ))}
                    </select>
                    <InputError message={errors.regency_name} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor={`${idPrefix}_district`} value="Kecamatan" />
                    <select
                        id={`${idPrefix}_district`}
                        value={values.district_code}
                        onChange={(e) => handleDistrictChange(e.target.value)}
                        disabled={!values.regency_code || loadingDistricts}
                        className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
                    >
                        <option value="">
                            {!values.regency_code
                                ? '-- Pilih Kab/Kota dulu --'
                                : loadingDistricts
                                ? 'Memuat kecamatan...'
                                : '-- Pilih Kecamatan --'}
                        </option>
                        {values.district_code &&
                            values.district_name &&
                            !districts.some((d) => d.id === values.district_code) && (
                                <option value={values.district_code}>{values.district_name}</option>
                            )}
                        {districts.map((d) => (
                            <option key={d.id} value={d.id}>
                                {d.name}
                            </option>
                        ))}
                    </select>
                    <InputError message={errors.district_name} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor={`${idPrefix}_village`} value="Kelurahan / Desa" />
                    <select
                        id={`${idPrefix}_village`}
                        value={values.village_code}
                        onChange={(e) => handleVillageChange(e.target.value)}
                        disabled={!values.district_code || loadingVillages}
                        className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
                    >
                        <option value="">
                            {!values.district_code
                                ? '-- Pilih Kecamatan dulu --'
                                : loadingVillages
                                ? 'Memuat kelurahan/desa...'
                                : '-- Pilih Kelurahan / Desa --'}
                        </option>
                        {values.village_code &&
                            values.village_name &&
                            !villages.some((v) => v.id === values.village_code) && (
                                <option value={values.village_code}>{values.village_name}</option>
                            )}
                        {villages.map((v) => (
                            <option key={v.id} value={v.id}>
                                {v.name}
                            </option>
                        ))}
                    </select>
                    <InputError message={errors.village_name} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor={`${idPrefix}_hamlet`} value="Dusun / Kampung / RT-RW" />
                    <TextInput
                        id={`${idPrefix}_hamlet`}
                        type="text"
                        className="mt-1 block w-full text-xs"
                        placeholder="Contoh: Dusun Krajan RT 02/RW 01"
                        value={values.hamlet}
                        onChange={(e) => onPatch({ hamlet: e.target.value })}
                    />
                    <InputError message={errors.hamlet} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor={`${idPrefix}_postal_code`} value="Kode Pos" />
                    {postalCodes.length > 1 ? (
                        <select
                            id={`${idPrefix}_postal_code`}
                            value={values.postal_code}
                            onChange={(e) => onPatch({ postal_code: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="">-- Pilih Kode Pos --</option>
                            {postalCodes.map((pc) => (
                                <option key={pc.id} value={pc.name}>
                                    {pc.name}
                                </option>
                            ))}
                        </select>
                    ) : (
                        <TextInput
                            id={`${idPrefix}_postal_code`}
                            type="text"
                            maxLength={10}
                            className="mt-1 block w-full text-xs"
                            placeholder="Otomatis / ketik kode pos"
                            value={values.postal_code}
                            onChange={(e) => onPatch({ postal_code: e.target.value })}
                        />
                    )}
                    <InputError message={errors.postal_code} className="mt-1" />
                </div>
            </div>

            <div>
                <InputLabel htmlFor={`${idPrefix}_address`} value="Alamat Jalan / Detail Rumah" />
                <textarea
                    id={`${idPrefix}_address`}
                    rows={2}
                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    placeholder="Nama jalan, nomor rumah, blok, patokan..."
                    value={values.address}
                    onChange={(e) => onPatch({ address: e.target.value })}
                />
                <InputError message={errors.address} className="mt-1" />
            </div>

            {showCoordinates && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-gray-200/70">
                    <div>
                        <InputLabel htmlFor={`${idPrefix}_latitude`} value="Lintang (Latitude)" />
                        <TextInput
                            id={`${idPrefix}_latitude`}
                            type="text"
                            className="mt-1 block w-full text-xs font-mono"
                            placeholder="-6.917464"
                            value={values.latitude ?? ''}
                            onChange={(e) => onPatch({ latitude: e.target.value })}
                        />
                        <InputError message={errors.latitude} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor={`${idPrefix}_longitude`} value="Bujur (Longitude)" />
                        <TextInput
                            id={`${idPrefix}_longitude`}
                            type="text"
                            className="mt-1 block w-full text-xs font-mono"
                            placeholder="107.619123"
                            value={values.longitude ?? ''}
                            onChange={(e) => onPatch({ longitude: e.target.value })}
                        />
                        <InputError message={errors.longitude} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor={`${idPrefix}_distance`} value="Jarak ke Sekolah (km)" />
                        <TextInput
                            id={`${idPrefix}_distance`}
                            type="number"
                            step="0.01"
                            min="0"
                            className="mt-1 block w-full text-xs font-mono"
                            placeholder="Otomatis / isi manual"
                            value={values.distance_to_school_km ?? ''}
                            onChange={(e) => onPatch({ distance_to_school_km: e.target.value })}
                        />
                        <InputError message={errors.distance_to_school_km} className="mt-1" />
                    </div>
                </div>
            )}
        </div>
    );
}
