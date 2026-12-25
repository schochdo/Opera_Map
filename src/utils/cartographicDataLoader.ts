import * as THREE from 'three';
import { OperaHouse } from '../types/opera';
import { latLongToVector3 } from './globeCoordinates';

export interface CountryLabelData {
  name: string;
  iso: string;
  lat: number;
  lng: number;
  labelRank: number;
  area: number;
  inscribedRadius: number;
  pos: THREE.Vector3;
  normal: THREE.Vector3;
}

export interface Admin1LabelData {
  name: string;
  postal: string;
  country: 'USA' | 'CAN';
  lat: number;
  lng: number;
  area: number;
  inscribedRadius: number;
  pos: THREE.Vector3;
  normal: THREE.Vector3;
}

export interface WorldCityRaw {
  name: string;
  country: string;
  iso: string;
  lat: number;
  lng: number;
  tier: 1 | 2;
  isCapital: boolean;
  scalerank: number;
  pop: number;
}

export interface MergedCityLabel {
  id: string;
  name: string;
  lat: number;
  lng: number;
  /**
   * Opera-first visual hierarchy:
   * 1 = Premier operatic capital (Tier 1 venue or score >= 100, e.g. Paris, Vienna, Milan, Florence, Bayreuth)
   * 2 = Major metropolitan / historic opera city (score >= 28)
   * 3 = Regional / chamber / festival opera town
   * 4 = Recessed non-opera continental anchor city (pure geographic reference, always subordinate to opera cities)
   */
  tier: 1 | 2 | 3 | 4;
  operaScore: number;
  isCapital: boolean;
  pop: number;
  houseIds: string[];
  pos: THREE.Vector3;
  normal: THREE.Vector3;
}

export interface WaterLabelData {
  name: string;
  kind: 'ocean' | 'sea';
  lat: number;
  lng: number;
  pos: THREE.Vector3;
  normal: THREE.Vector3;
}

export interface CartographicDatasets {
  countries: CountryLabelData[];
  admin1: Admin1LabelData[];
  worldCities: WorldCityRaw[];
  waters: WaterLabelData[];
}

const RAW_WATER_LABELS: Array<{ name: string; kind: 'ocean' | 'sea'; lat: number; lng: number }> = [
  // Major Oceans (hemispheric basins so crisp ocean labels stay in view while zoomed regionally)
  { name: 'North Atlantic Ocean', kind: 'ocean', lat: 31.5, lng: -41.5 },
  { name: 'South Atlantic Ocean', kind: 'ocean', lat: -21.0, lng: -17.5 },
  { name: 'North Pacific Ocean', kind: 'ocean', lat: 28.0, lng: -162.0 },
  { name: 'South Pacific Ocean', kind: 'ocean', lat: -23.0, lng: -135.0 },
  { name: 'Indian Ocean', kind: 'ocean', lat: -19.0, lng: 76.0 },
  { name: 'Arctic Ocean', kind: 'ocean', lat: 81.5, lng: 5.0 },
  { name: 'Southern Ocean', kind: 'ocean', lat: -60.5, lng: 20.0 },
  { name: 'Southern Ocean', kind: 'ocean', lat: -60.5, lng: -125.0 },

  // Major Orienting Seas & Gulfs (fade in at medium/regional zoom)
  { name: 'Mediterranean Sea', kind: 'sea', lat: 35.4, lng: 18.0 },
  { name: 'Tyrrhenian Sea', kind: 'sea', lat: 40.0, lng: 12.6 },
  { name: 'Adriatic Sea', kind: 'sea', lat: 43.0, lng: 15.6 },
  { name: 'Aegean Sea', kind: 'sea', lat: 38.4, lng: 25.1 },
  { name: 'North Sea', kind: 'sea', lat: 56.2, lng: 3.4 },
  { name: 'Baltic Sea', kind: 'sea', lat: 58.0, lng: 19.6 },
  { name: 'Norwegian Sea', kind: 'sea', lat: 67.5, lng: 2.0 },
  { name: 'Black Sea', kind: 'sea', lat: 43.3, lng: 34.0 },
  { name: 'Bay of Biscay', kind: 'sea', lat: 45.4, lng: -4.6 },
  { name: 'Caribbean Sea', kind: 'sea', lat: 15.2, lng: -74.5 },
  { name: 'Gulf of Mexico', kind: 'sea', lat: 25.2, lng: -90.0 },
  { name: 'Hudson Bay', kind: 'sea', lat: 59.5, lng: -85.0 },
  { name: 'Red Sea', kind: 'sea', lat: 20.5, lng: 38.5 },
  { name: 'Arabian Sea', kind: 'sea', lat: 15.0, lng: 64.0 },
  { name: 'Bay of Bengal', kind: 'sea', lat: 14.5, lng: 88.0 },
  { name: 'South China Sea', kind: 'sea', lat: 13.5, lng: 114.5 },
  { name: 'East China Sea', kind: 'sea', lat: 29.0, lng: 125.5 },
  { name: 'Sea of Japan', kind: 'sea', lat: 40.0, lng: 135.0 },
  { name: 'Tasman Sea', kind: 'sea', lat: -37.5, lng: 161.0 },
  { name: 'Coral Sea', kind: 'sea', lat: -17.5, lng: 155.0 },
];

let cachedPromise: Promise<CartographicDatasets> | null = null;

export function fetchCartographicDatasets(globeRadius: number): Promise<CartographicDatasets> {
  if (!cachedPromise) {
    const labelRadius = globeRadius + 0.004;
    cachedPromise = Promise.all([
      fetch('/data/cartographic_countries.json')
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
      fetch('/data/cartographic_admin1_us_ca.json')
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
      fetch('/data/cartographic_cities.json')
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
    ]).then(([rawCountries, rawAdmin1, rawCities]) => {
      const countries: CountryLabelData[] = (rawCountries || []).map((c: any) => {
        const pos = latLongToVector3(c.lat, c.lng, labelRadius);
        return {
          ...c,
          pos,
          normal: pos.clone().normalize(),
        };
      });

      const admin1: Admin1LabelData[] = (rawAdmin1 || []).map((a: any) => {
        const pos = latLongToVector3(a.lat, a.lng, labelRadius);
        return {
          ...a,
          pos,
          normal: pos.clone().normalize(),
        };
      });

      const waters: WaterLabelData[] = RAW_WATER_LABELS.map((w) => {
        const pos = latLongToVector3(w.lat, w.lng, labelRadius);
        return {
          ...w,
          pos,
          normal: pos.clone().normalize(),
        };
      });

      return {
        countries,
        admin1,
        worldCities: rawCities || [],
        waters,
      };
    });
  }
  return cachedPromise;
}

const OPERA_CITY_CLEAN_NAME: Record<string, string> = {
  'Brooklyn (New York City)': 'New York',
  'Minneapolis / St. Paul': 'Minneapolis',
  'Lenox / Stockbridge': 'Lenox',
  'Indianola / Des Moines': 'Des Moines',
  'Norfolk / Richmond': 'Norfolk',
  'Phoenix & Tucson': 'Phoenix',
  'Frankfurt am Main': 'Frankfurt',
  'Saint Petersburg': 'St. Petersburg',
  'Washington, D.C.': 'Washington, D.C.',
};

function normalizeCityKey(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Merges opera atlas cities with sparse Natural Earth continental anchors into a strictly
 * opera-first 4-tier visual hierarchy. Modern population never outranks operatic significance.
 */
export function buildMergedCityLabels(
  worldCities: WorldCityRaw[],
  houses: OperaHouse[],
  globeRadius: number
): MergedCityLabel[] {
  const labelRadius = globeRadius + 0.004;

  // 1. Group opera houses by cleaned city + country and compute pure opera importance score
  interface OperaCityAccum {
    name: string;
    country: string;
    latSum: number;
    lngSum: number;
    count: number;
    t1: number;
    t2: number;
    t3: number;
    t4: number;
    t5: number;
    premieres: number;
    houseIds: string[];
  }

  const operaGroups = new Map<string, OperaCityAccum>();

  for (const h of houses) {
    if (!h || typeof h.latitude !== 'number' || typeof h.longitude !== 'number') continue;
    const cleanName = OPERA_CITY_CLEAN_NAME[h.city] || h.city;
    const key = `${normalizeCityKey(cleanName)}|${normalizeCityKey(h.country)}`;
    let g = operaGroups.get(key);
    if (!g) {
      g = {
        name: cleanName,
        country: h.country,
        latSum: 0,
        lngSum: 0,
        count: 0,
        t1: 0,
        t2: 0,
        t3: 0,
        t4: 0,
        t5: 0,
        premieres: 0,
        houseIds: [],
      };
      operaGroups.set(key, g);
    }
    g.latSum += h.latitude;
    g.lngSum += h.longitude;
    g.count += 1;
    if (h.tier === 1) g.t1 += 1;
    else if (h.tier === 2) g.t2 += 1;
    else if (h.tier === 3) g.t3 += 1;
    else if (h.tier === 4) g.t4 += 1;
    else if (h.tier === 5) g.t5 += 1;
    g.premieres += h.historicPremieres ? h.historicPremieres.length : 0;
    g.houseIds.push(h.id);
  }

  const merged: MergedCityLabel[] = [];

  for (const [key, g] of operaGroups.entries()) {
    const lat = g.latSum / g.count;
    const lng = g.lngSum / g.count;
    const operaScore =
      g.t1 * 100 + g.t2 * 32 + g.t5 * 24 + g.t3 * 18 + g.t4 * 10 + g.premieres * 6;
    const tier: 1 | 2 | 3 =
      g.t1 > 0 || operaScore >= 100 ? 1 : operaScore >= 28 ? 2 : 3;
    const pos = latLongToVector3(lat, lng, labelRadius);
    merged.push({
      id: `op:${key}`,
      name: g.name,
      lat,
      lng,
      tier,
      operaScore,
      isCapital: false,
      pop: 0,
      houseIds: g.houseIds,
      pos,
      normal: pos.clone().normalize(),
    });
  }

  // 2. Attach capital metadata to matching opera cities; add non-opera cities strictly as Tier 4 anchors
  for (let i = 0; i < worldCities.length; i++) {
    const wc = worldCities[i];
    const wcNorm = normalizeCityKey(wc.name);

    let matched: MergedCityLabel | null = null;
    for (let j = 0; j < merged.length; j++) {
      const m = merged[j];
      const dLat = Math.abs(m.lat - wc.lat);
      if (dLat > 1.2) continue;
      const cosLat = Math.max(0.2, Math.cos((wc.lat * Math.PI) / 180));
      const dLng = Math.abs(m.lng - wc.lng) * cosLat;
      const degDist = Math.hypot(dLat, dLng);

      if (degDist < 0.42 || (degDist < 1.1 && normalizeCityKey(m.name) === wcNorm)) {
        matched = m;
        break;
      }
    }

    if (matched) {
      // Preserve operatic tier — never elevate an opera city solely for modern population
      if (wc.isCapital) matched.isCapital = true;
      matched.pop = Math.max(matched.pop, wc.pop);
    } else {
      const pos = latLongToVector3(wc.lat, wc.lng, labelRadius);
      merged.push({
        id: `ne:${i}:${wcNorm}`,
        name: wc.name,
        lat: wc.lat,
        lng: wc.lng,
        tier: 4,
        operaScore: 0,
        isCapital: wc.isCapital,
        pop: wc.pop,
        houseIds: [],
        pos,
        normal: pos.clone().normalize(),
      });
    }
  }

  // Sort strictly by opera hierarchy first (Tier 1 -> 2 -> 3 by operaScore, then Tier 4 anchors)
  merged.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    if (a.operaScore !== b.operaScore) return b.operaScore - a.operaScore;
    if (a.isCapital !== b.isCapital) return a.isCapital ? -1 : 1;
    return b.pop - a.pop;
  });

  return merged;
}

const COUNTRY_NAME_ALIASES: Record<string, string> = {
  usa: 'united states',
  'united states of america': 'united states',
  uk: 'united kingdom',
  'czech republic': 'czechia',
  'bosnia and herzegovina': 'bosnia & herz.',
};

/**
 * Computes an opera importance score per normalized country name so operatic heartlands
 * (Italy, Germany, Austria, France, Switzerland, Czechia, etc.) lead country label priority.
 */
export function buildCountryOperaScores(houses: OperaHouse[]): Map<string, number> {
  const scores = new Map<string, number>();
  for (const h of houses) {
    if (!h?.country) continue;
    const raw = h.country.trim().toLowerCase();
    const key = COUNTRY_NAME_ALIASES[raw] || raw;
    const pts =
      (h.tier === 1 ? 60 : h.tier === 2 ? 20 : h.tier === 5 ? 16 : h.tier === 3 ? 12 : 8) +
      (h.historicPremieres ? h.historicPremieres.length * 4 : 0);
    scores.set(key, (scores.get(key) || 0) + pts);
  }
  return scores;
}
