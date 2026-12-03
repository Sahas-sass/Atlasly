import type { ApiCountry, CountryDetails, CountrySummary, Currency } from '../types';

/** Regions REST Countries uses, in the order the filter chips show them. */
export const REGIONS = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania', 'Antarctic'] as const;
export type Region = (typeof REGIONS)[number];

export type CountrySort = 'name' | 'population' | 'area';

const compact = (values: (string | undefined | null)[] | undefined): string[] =>
  (values ?? []).filter((v): v is string => typeof v === 'string' && v.trim().length > 0);

/** The primary capital if the API marks one, otherwise the first listed. */
function pickCapital(country: ApiCountry): string | null {
  const capitals = country.capitals ?? [];
  const primary = capitals.find((c) => c.attributes?.primary) ?? capitals[0];
  return primary?.name?.trim() || null;
}

/** Raw API object → list model. Returns null when the country has no code (unusable as a key). */
export function toCountrySummary(country: ApiCountry): CountrySummary | null {
  const code = country.codes?.alpha_3?.toUpperCase();
  const name = country.names?.common?.trim();
  if (!code || !name) return null;

  return {
    code,
    name,
    officialName: country.names?.official?.trim() || name,
    capital: pickCapital(country),
    region: country.region?.trim() || 'Other',
    subregion: country.subregion?.trim() || null,
    population: typeof country.population === 'number' ? country.population : 0,
    area: typeof country.area?.kilometers === 'number' ? country.area.kilometers : null,
    landlocked: country.landlocked === true,
    flagUrl: country.flag?.url_png || null,
    flagEmoji: country.flag?.emoji || '',
  };
}

/** Raw API object → Details model. */
export function toCountryDetails(country: ApiCountry): CountryDetails | null {
  const summary = toCountrySummary(country);
  if (!summary) return null;

  const currencies: Currency[] = (country.currencies ?? [])
    .filter((c) => c.code || c.name)
    .map((c) => ({
      code: c.code ?? '',
      name: c.name ?? c.code ?? '',
      symbol: c.symbol?.trim() || null,
    }));

  return {
    ...summary,
    area: typeof country.area?.kilometers === 'number' ? country.area.kilometers : null,
    currencies,
    languages: compact(country.languages?.map((l) => l.name)),
    timezones: compact(country.timezones),
    borders: compact(country.borders),
    continents: compact(country.continents),
    callingCodes: compact(country.calling_codes),
    landlocked: country.landlocked === true,
    description: country.descriptions?.long?.trim() || country.descriptions?.short?.trim() || null,
    flagDescription: country.flag?.description?.trim() || null,
    mapsUrl: country.links?.google_maps ?? country.links?.open_street_maps ?? null,
    wikipediaUrl: country.links?.wikipedia ?? null,
  };
}

/* ---------- formatting ---------- */

/** 125_700_000 → "126M", 22_500_000 → "22.5M", 4_520 → "4.5K", 812 → "812". */
export function formatPopulation(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '—';
  const units: [number, string][] = [
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ];
  for (const [size, suffix] of units) {
    if (value >= size) {
      const scaled = value / size;
      const text = scaled >= 100 ? scaled.toFixed(0) : scaled.toFixed(1).replace(/\.0$/, '');
      return `${text}${suffix}`;
    }
  }
  return String(Math.round(value));
}

/** Thousands separators without relying on Intl (not complete on every Android engine). */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatArea(km2: number | null): string {
  return km2 === null ? '—' : `${formatNumber(km2)} km²`;
}

/** [{ name: 'Japanese yen', symbol: '¥' }] → "Japanese yen (¥)". */
export function formatCurrencies(currencies: Currency[]): string {
  if (currencies.length === 0) return '—';
  return currencies.map((c) => (c.symbol ? `${c.name} (${c.symbol})` : c.name)).join(', ');
}

export function formatList(values: string[], empty = '—'): string {
  return values.length > 0 ? values.join(', ') : empty;
}

const UTC_OFFSET_RE = /^UTC(?:([+-−])(\d{1,2})(?::(\d{2}))?)?$/i;

/** Computes current local time from REST Countries UTC strings (e.g. "UTC+09:00"). */
export function formatLocalTime(timezones: string[], now = new Date()): string | null {
  if (timezones.length === 0) return null;
  const primary = timezones[0].trim();
  const match = UTC_OFFSET_RE.exec(primary);
  if (!match) return null;

  const signStr = match[1];
  const hours = match[2] ? Number.parseInt(match[2], 10) : 0;
  const mins = match[3] ? Number.parseInt(match[3], 10) : 0;
  if (hours > 14 || mins >= 60) return null;

  const sign = signStr === '-' || signStr === '−' ? -1 : 1;
  const offsetMs = sign * (hours * 60 + mins) * 60_000;
  const local = new Date(now.getTime() + offsetMs);
  const hh = String(local.getUTCHours()).padStart(2, '0');
  const mm = String(local.getUTCMinutes()).padStart(2, '0');
  const suffix = timezones.length > 1 ? ` (+${timezones.length - 1} zones)` : '';
  return `${hh}:${mm} (${primary})${suffix}`;
}

/* ---------- searching & sorting ---------- */

/** Unicode combining accents (U+0300 to U+036F) left behind by NFD decomposition. */
const COMBINING_MARKS = new RegExp('[\\u0300-\\u036f]', 'g');

/** Lower-case and strip accents so "reykjavik" finds "Reykjavík". */
export function normalise(text: string): string {
  return text.normalize('NFD').replace(COMBINING_MARKS, '').toLowerCase().trim();
}

/** Filters by region, landlocked status, and search term (name, official name, capital, code). */
export function filterCountries(
  countries: CountrySummary[],
  query: string,
  region: string | null,
  landlockedOnly = false,
): CountrySummary[] {
  const term = normalise(query);
  return countries.filter((c) => {
    if (region && c.region !== region) return false;
    if (landlockedOnly && c.landlocked !== true) return false;
    if (!term) return true;
    return (
      normalise(c.name).includes(term) ||
      normalise(c.officialName).includes(term) ||
      (c.capital !== null && normalise(c.capital).includes(term)) ||
      c.code.toLowerCase() === term
    );
  });
}

/** Returns a new sorted array of countries without mutating the input. */
export function sortCountries(countries: CountrySummary[], sort: CountrySort): CountrySummary[] {
  if (sort === 'name') {
    return [...countries].sort((a, b) => a.name.localeCompare(b.name));
  }
  if (sort === 'population') {
    return [...countries].sort(
      (a, b) => b.population - a.population || a.name.localeCompare(b.name),
    );
  }
  return [...countries].sort(
    (a, b) => (b.area ?? -1) - (a.area ?? -1) || a.name.localeCompare(b.name),
  );
}
