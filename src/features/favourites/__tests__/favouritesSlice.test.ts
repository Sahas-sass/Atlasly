import type { CountryDetails, CountrySummary } from '@/features/countries/types';

import {
  clearFavourites,
  favouritesReducer,
  hydrateFavourites,
  removeFavourite,
  selectFavouriteCodes,
  selectFavourites,
  selectFavouritesCount,
  selectIsFavourite,
  toggleFavourite,
} from '../favouritesSlice';

const japan: CountrySummary = {
  code: 'JPN',
  name: 'Japan',
  officialName: 'Japan',
  capital: 'Tokyo',
  region: 'Asia',
  subregion: 'Eastern Asia',
  population: 125_700_000,
  flagUrl: 'https://flagcdn.com/w320/jp.png',
  flagEmoji: '🇯🇵',
};

const sriLanka: CountrySummary = {
  code: 'LKA',
  name: 'Sri Lanka',
  officialName: 'Democratic Socialist Republic of Sri Lanka',
  capital: 'Sri Jayawardenepura Kotte',
  region: 'Asia',
  subregion: 'Southern Asia',
  population: 22_000_000,
  flagUrl: 'https://flagcdn.com/w320/lk.png',
  flagEmoji: '🇱🇰',
};

describe('favouritesSlice', () => {
  it('adds and removes countries via toggleFavourite with normalised codes', () => {
    const initial = favouritesReducer(undefined, { type: '@@INIT' });
    expect(initial.items).toEqual([]);

    // Passing a full CountryDetails object should only persist summary fields.
    const detailedJapan: CountryDetails = {
      ...japan,
      code: 'jpn',
      area: 377_930,
      currencies: [{ code: 'JPY', name: 'Japanese yen', symbol: '¥' }],
      languages: ['Japanese'],
      timezones: ['UTC+09:00'],
      borders: [],
      continents: ['Asia'],
      callingCodes: ['81'],
      landlocked: false,
      description: 'Island country in East Asia.',
      flagDescription: null,
      mapsUrl: null,
      wikipediaUrl: null,
    };

    const added = favouritesReducer(initial, toggleFavourite(detailedJapan));
    expect(added.items).toEqual([japan]);

    const secondAdded = favouritesReducer(added, toggleFavourite(sriLanka));
    expect(secondAdded.items.map((c) => c.code)).toEqual(['LKA', 'JPN']);

    const toggledOff = favouritesReducer(secondAdded, toggleFavourite(japan));
    expect(toggledOff.items).toEqual([sriLanka]);
  });

  it('removes by code case-insensitively and clears all', () => {
    let state = favouritesReducer(undefined, toggleFavourite(japan));
    state = favouritesReducer(state, toggleFavourite(sriLanka));

    state = favouritesReducer(state, removeFavourite('lka'));
    expect(state.items).toEqual([japan]);

    state = favouritesReducer(state, clearFavourites());
    expect(state.items).toEqual([]);
  });

  it('deduplicates hydrated favourites and marks hydrated true', () => {
    const state = favouritesReducer(
      undefined,
      hydrateFavourites.fulfilled([japan, { ...japan, code: 'jpn' }, sriLanka], 'req-1'),
    );

    expect(state.hydrated).toBe(true);
    expect(state.items).toEqual([japan, sriLanka]);
  });

  it('exposes accurate selectors', () => {
    const state = {
      favourites: favouritesReducer(undefined, toggleFavourite(japan)),
    };

    expect(selectFavourites(state)).toEqual([japan]);
    expect(selectFavouritesCount(state)).toBe(1);
    expect(selectFavouriteCodes(state)).toEqual(['JPN']);
    expect(selectIsFavourite('jpn')(state)).toBe(true);
    expect(selectIsFavourite('LKA')(state)).toBe(false);
  });
});
