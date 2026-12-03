import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CountryDetails, CountrySummary } from '@/features/countries/types';

import { countryCacheStorage } from '../countryCacheStorage';

const sampleSummary: CountrySummary = {
  code: 'LKA',
  name: 'Sri Lanka',
  officialName: 'Democratic Socialist Republic of Sri Lanka',
  capital: 'Sri Jayawardenepura Kotte',
  region: 'Asia',
  subregion: 'Southern Asia',
  population: 22_000_000,
  flagUrl: null,
  flagEmoji: '🇱🇰',
};

const sampleDetails: CountryDetails = {
  ...sampleSummary,
  area: 65_610,
  currencies: [{ code: 'LKR', name: 'Sri Lankan rupee', symbol: 'Rs' }],
  languages: ['Sinhala', 'Tamil'],
  timezones: ['UTC+05:30'],
  borders: ['IND'],
  continents: ['Asia'],
  callingCodes: ['94'],
  landlocked: false,
  description: 'Island nation in South Asia.',
  flagDescription: null,
  mapsUrl: null,
  wikipediaUrl: null,
};

describe('countryCacheStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('saves and loads cached country lists', async () => {
    expect(await countryCacheStorage.loadCountries()).toBeNull();

    await countryCacheStorage.saveCountries([sampleSummary]);
    const loaded = await countryCacheStorage.loadCountries();

    expect(loaded?.items).toEqual([sampleSummary]);
    expect(typeof loaded?.updatedAt).toBe('number');
  });

  it('saves and loads cached country details case-insensitively', async () => {
    await countryCacheStorage.saveCountryDetails(sampleDetails);
    const loaded = await countryCacheStorage.loadCountryDetails('lka');

    expect(loaded).toEqual(sampleDetails);
  });

  it('returns null safely when cached JSON is corrupted', async () => {
    await AsyncStorage.setItem('atlasly.cache.countries', '{invalid-json');
    expect(await countryCacheStorage.loadCountries()).toBeNull();
  });
});
