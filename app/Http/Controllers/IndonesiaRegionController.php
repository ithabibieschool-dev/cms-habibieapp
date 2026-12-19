<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class IndonesiaRegionController extends Controller
{
    private const PRIMARY_BASE = 'https://alamat.thecloudalert.com/api';
    private const FALLBACK_BASE = 'https://www.emsifa.com/api-wilayah-indonesia/api';

    public function provinces(): JsonResponse
    {
        $data = $this->rememberNonEmpty('indonesia_regions:provinces', function () {
            $items = $this->fetchPrimary(self::PRIMARY_BASE . '/provinsi/get/');
            if (! empty($items)) {
                return $items;
            }

            return $this->fetchFallback(self::FALLBACK_BASE . '/provinces.json');
        });

        return response()->json(['data' => $data]);
    }

    public function regencies(Request $request): JsonResponse
    {
        $provinceId = $this->sanitizeRegionId($request->query('province_id'));
        if (! $provinceId) {
            return response()->json(['data' => []]);
        }

        $data = $this->rememberNonEmpty("indonesia_regions:regencies:{$provinceId}", function () use ($provinceId) {
            $items = $this->fetchPrimary(self::PRIMARY_BASE . '/kabkota/get/', ['d_provinsi_id' => $provinceId]);
            if (! empty($items)) {
                return $items;
            }

            return $this->fetchFallback(self::FALLBACK_BASE . "/regencies/{$provinceId}.json");
        });

        return response()->json(['data' => $data]);
    }

    public function districts(Request $request): JsonResponse
    {
        $regencyId = $this->sanitizeRegionId($request->query('regency_id'));
        if (! $regencyId) {
            return response()->json(['data' => []]);
        }

        $data = $this->rememberNonEmpty("indonesia_regions:districts:{$regencyId}", function () use ($regencyId) {
            $items = $this->fetchPrimary(self::PRIMARY_BASE . '/kecamatan/get/', ['d_kabkota_id' => $regencyId]);
            if (! empty($items)) {
                return $items;
            }

            return $this->fetchFallback(self::FALLBACK_BASE . "/districts/{$regencyId}.json");
        });

        return response()->json(['data' => $data]);
    }

    public function villages(Request $request): JsonResponse
    {
        $districtId = $this->sanitizeRegionId($request->query('district_id'));
        if (! $districtId) {
            return response()->json(['data' => []]);
        }

        $data = $this->rememberNonEmpty("indonesia_regions:villages:{$districtId}", function () use ($districtId) {
            $items = $this->fetchPrimary(self::PRIMARY_BASE . '/kelurahan/get/', ['d_kecamatan_id' => $districtId]);
            if (! empty($items)) {
                return $items;
            }

            return $this->fetchFallback(self::FALLBACK_BASE . "/villages/{$districtId}.json");
        });

        return response()->json(['data' => $data]);
    }

    public function postalCodes(Request $request): JsonResponse
    {
        $regencyId = $this->sanitizeRegionId($request->query('regency_id'));
        $districtId = $this->sanitizeRegionId($request->query('district_id'));

        if (! $regencyId || ! $districtId) {
            return response()->json(['data' => []]);
        }

        $data = $this->rememberNonEmpty("indonesia_regions:postal:{$regencyId}:{$districtId}", function () use ($regencyId, $districtId) {
            return $this->fetchPrimary(self::PRIMARY_BASE . '/kodepos/get/', [
                'd_kabkota_id' => $regencyId,
                'd_kecamatan_id' => $districtId,
            ]);
        });

        return response()->json(['data' => $data]);
    }

    private function sanitizeRegionId(mixed $value): ?string
    {
        if (! is_string($value) && ! is_int($value)) {
            return null;
        }

        $cleaned = preg_replace('/[^a-zA-Z0-9_-]/', '', (string) $value);

        return $cleaned !== '' ? substr($cleaned, 0, 20) : null;
    }

    private function rememberNonEmpty(string $key, callable $resolver): array
    {
        $cached = Cache::get($key);
        if (is_array($cached) && ! empty($cached)) {
            return $cached;
        }

        $fresh = $resolver();
        if (! empty($fresh)) {
            Cache::put($key, $fresh, now()->addDays(30));
        }

        return $fresh;
    }

    private function fetchPrimary(string $url, array $query = []): array
    {
        try {
            $response = Http::timeout(8)->acceptJson()->get($url, $query);
            if (! $response->successful()) {
                return [];
            }

            $result = $response->json('result');
            if (! is_array($result)) {
                return [];
            }

            return collect($result)
                ->filter(fn ($item) => is_array($item) && isset($item['id'], $item['text']))
                ->map(fn ($item) => [
                    'id' => (string) $item['id'],
                    'name' => (string) $item['text'],
                ])
                ->values()
                ->all();
        } catch (\Throwable) {
            return [];
        }
    }

    private function fetchFallback(string $url): array
    {
        try {
            $response = Http::timeout(8)->acceptJson()->get($url);
            if (! $response->successful()) {
                return [];
            }

            $result = $response->json();
            if (! is_array($result)) {
                return [];
            }

            return collect($result)
                ->filter(fn ($item) => is_array($item) && isset($item['id'], $item['name']))
                ->map(fn ($item) => [
                    'id' => (string) $item['id'],
                    'name' => (string) $item['name'],
                ])
                ->values()
                ->all();
        } catch (\Throwable) {
            return [];
        }
    }
}
