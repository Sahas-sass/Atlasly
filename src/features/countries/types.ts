/**
 * REST Countries v5 response shapes (only the fields Atlasly reads).
 * Every field is optional: the API can leave any of them out, and the mappers
 * in utils/country.ts turn this into the app's own, always-complete models.
 */
export type ApiCountry = {
  names?: { common?: string; official?: string };
  codes?: { alpha_2?: string; alpha_3?: string };
  capitals?: { name?: string; attributes?: { primary?: boolean } }[];
  region?: string;
  subregion?: string;
  population?: number;
  area?: { kilometers?: number };
  flag?: { url_png?: string; url_svg?: string; emoji?: string; description?: string };
  currencies?: { code?: string; name?: string; symbol?: string }[];
  languages?: { name?: string; native_name?: string }[];
  timezones?: string[];
  borders?: string[];
  continents?: string[];
  coordinates?: { lat?: number; lng?: number };
  landlocked?: boolean;
  calling_codes?: string[];
  descriptions?: { short?: string; long?: string };
  links?: { google_maps?: string; open_street_maps?: string; wikipedia?: string };
};

/** v5 wraps every answer, even a single country, in `data.objects`. */
export type ApiListResponse = {
  data: {
    objects: ApiCountry[];
    meta?: { total?: number; count?: number; limit?: number; offset?: number; more?: boolean };
  };
};

/** What list screens need: small enough to keep ~250 of them in memory and cache. */
export type CountrySummary = {
  code: string; // ISO alpha-3, e.g. "JPN"
  name: string;
  officialName: string;
  capital: string | null;
  region: string;
  subregion: string | null;
  population: number;
  area?: number | null;
  landlocked?: boolean;
  flagUrl: string | null;
  flagEmoji: string;
};

export type Currency = { code: string; name: string; symbol: string | null };

/** Everything the Details screen shows. */
export type CountryDetails = CountrySummary & {
  area: number | null;
  currencies: Currency[];
  languages: string[];
  timezones: string[];
  borders: string[];
  continents: string[];
  callingCodes: string[];
  landlocked: boolean;
  description: string | null;
  flagDescription: string | null;
  mapsUrl: string | null;
  wikipediaUrl: string | null;
};
