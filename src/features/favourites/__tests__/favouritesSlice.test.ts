import type { CountryDetails, CountrySummary } from '@/features/countries/types';
import { sessionExpired } from '@/services/authEvents';

import {
  clearFavourites,
  favouritesReducer,
  hydrateFavourites,
  removeFavourite,
  selectFavouriteCodes,
  selectFavourites,
  selectFavouritesCount,
  selectIsFavourite,
  selectVisitedCount,
  setFavouriteNote,
  toggleFavourite,
  toggleVisited,
} from '../favouritesSlice';
import type { FavouriteCountry } from '../storage/favouritesStorage';

const japan: CountrySummary = {
  code: 'JPN',
  name: 'Japan',
  officialName: 'Japan',
  capital: 'Tokyo',
  region: 'Asia',
  subregion: 'Eastern Asia',
  population: 125_700_000,
  area: 377_930,
  landlocked: false,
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
  area: 65_610,
  landlocked: false,
  flagUrl: 'https://flagcdn.com/w320/lk.png',
  flagEmoji: '🇱🇰',
};

const savedJapan: FavouriteCountry = { ...japan, visited: false, note: '' };
const savedSriLanka: FavouriteCountry = { ...sriLanka, visited: false, note: '' };

describe('favouritesSlice', () => {
  it('adds and removes countries via toggleFavourite with normalised codes', () => {
    const initial = favouritesReducer(undefined, { type: '@@INIT' });
    expect(initial.items).toEqual([]);

    // Passing a full CountryDetails object should only persist summary fields + tracker defaults.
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
    expect(added.items).toEqual([savedJapan]);

    const secondAdded = favouritesReducer(added, toggleFavourite(sriLanka));
    expect(secondAdded.items.map((c) => c.code)).toEqual(['LKA', 'JPN']);

    const toggledOff = favouritesReducer(secondAdded, toggleFavourite(japan));
    expect(toggledOff.items).toEqual([savedSriLanka]);
  });

  it('tracks visited state and offline travel notes', () => {
    let state = favouritesReducer(undefined, toggleFavourite(japan));
    state = favouritesReducer(state, toggleVisited('jpn'));
    expect(state.items[0]?.visited).toBe(true);

    state = favouritesReducer(
      state,
      setFavouriteNote({ code: 'JPN', note: '  Visit Kyoto in autumn  ' }),
    );
    expect(state.items[0]?.note).toBe('Visit Kyoto in autumn');
    expect(selectVisitedCount({ favourites: state })).toBe(1);
  });

  it('removes by code case-insensitively and clears all', () => {
    let state = favouritesReducer(undefined, toggleFavourite(japan));
    state = favouritesReducer(state, toggleFavourite(sriLanka));

    state = favouritesReducer(state, removeFavourite('lka'));
    expect(state.items).toEqual([savedJapan]);

    state = favouritesReducer(state, clearFavourites());
    expect(state.items).toEqual([]);
  });

  it('deduplicates hydrated favourites, tracks userKey and resets on sign-out', () => {
    const state = favouritesReducer(
      undefined,
      hydrateFavourites.fulfilled(
        {
          items: [savedJapan, { ...savedJapan, code: 'jpn' }, savedSriLanka],
          userKey: 'user_1',
        },
        'req-1',
        'user_1',
      ),
    );

    expect(state.hydrated).toBe(true);
    expect(state.userKey).toBe('user_1');
    expect(state.items).toEqual([savedJapan, savedSriLanka]);

    const expired = favouritesReducer(state, sessionExpired());
    expect(expired.items).toEqual([]);
    expect(expired.userKey).toBe('guest');
  });

  it('exposes accurate selectors', () => {
    const state = {
      favourites: favouritesReducer(undefined, toggleFavourite(japan)),
    };

    expect(selectFavourites(state)).toEqual([savedJapan]);
    expect(selectFavouritesCount(state)).toBe(1);
    expect(selectFavouriteCodes(state)).toEqual(['JPN']);
    expect(selectIsFavourite('jpn')(state)).toBe(true);
    expect(selectIsFavourite('LKA')(state)).toBe(false);
  });
});
