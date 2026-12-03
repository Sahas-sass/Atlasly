import type { ApiCountry, CountrySummary } from '../../types';
import {
  filterCountries,
  formatArea,
  formatCurrencies,
  formatList,
  formatNumber,
  formatPopulation,
  normalise,
  toCountryDetails,
  toCountrySummary,
} from '../country';

describe('country formatting helpers', () => {
  it('formats population across billions, millions, thousands and small numbers', () => {
    expect(formatPopulation(1_428_600_000)).toBe('1.4B');
    expect(formatPopulation(125_700_000)).toBe('126M');
    expect(formatPopulation(22_500_000)).toBe('22.5M');
    expect(formatPopulation(22_000_000)).toBe('22M');
    expect(formatPopulation(4_520)).toBe('4.5K');
    expect(formatPopulation(812)).toBe('812');
    expect(formatPopulation(0)).toBe('—');
    expect(formatPopulation(Number.NaN)).toBe('—');
  });

  it('formats numbers, area, currencies, and lists with fallbacks', () => {
    expect(formatNumber(1234567)).toBe('1,234,567');
    expect(formatArea(377930)).toBe('377,930 km²');
    expect(formatArea(null)).toBe('—');
    expect(
      formatCurrencies([
        { code: 'JPY', name: 'Japanese yen', symbol: '¥' },
        { code: 'USD', name: 'US dollar', symbol: null },
      ]),
    ).toBe('Japanese yen (¥), US dollar');
    expect(formatCurrencies([])).toBe('—');
    expect(formatList(['English', 'Japanese'])).toBe('English, Japanese');
    expect(formatList([])).toBe('—');
  });
});

describe('country mappers and search filter', () => {
  it('maps raw API objects and skips entries without code or name', () => {
    const raw: ApiCountry = {
      names: { common: 'Iceland', official: 'Iceland' },
      codes: { alpha_3: 'isl' },
      capitals: [{ name: 'Reykjavík', attributes: { primary: true } }],
      region: 'Europe',
      population: 382_000,
      area: { kilometers: 103_000 },
      currencies: [{ code: 'ISK', name: 'Icelandic króna', symbol: 'kr' }],
      languages: [{ name: 'Icelandic' }],
      landlocked: false,
    };

    const summary = toCountrySummary(raw);
    expect(summary).toMatchObject({
      code: 'ISL',
      name: 'Iceland',
      capital: 'Reykjavík',
      region: 'Europe',
    });

    const details = toCountryDetails(raw);
    expect(details?.area).toBe(103_000);
    expect(details?.languages).toEqual(['Icelandic']);

    expect(toCountrySummary({ names: { common: 'NoCode' } })).toBeNull();
  });

  it('filters by region and accent-insensitive name, capital, or code', () => {
    const countries: CountrySummary[] = [
      {
        code: 'ISL',
        name: 'Iceland',
        officialName: 'Iceland',
        capital: 'Reykjavík',
        region: 'Europe',
        subregion: 'Northern Europe',
        population: 382_000,
        flagUrl: null,
        flagEmoji: '🇮🇸',
      },
      {
        code: 'JPN',
        name: 'Japan',
        officialName: 'Japan',
        capital: 'Tokyo',
        region: 'Asia',
        subregion: 'Eastern Asia',
        population: 125_700_000,
        flagUrl: null,
        flagEmoji: '🇯🇵',
      },
    ];

    expect(normalise('Reykjavík')).toBe('reykjavik');
    expect(filterCountries(countries, 'reykjavik', null).map((c) => c.code)).toEqual(['ISL']);
    expect(filterCountries(countries, 'jpn', 'Asia').map((c) => c.code)).toEqual(['JPN']);
    expect(filterCountries(countries, 'jpn', 'Europe')).toEqual([]);
  });
});
