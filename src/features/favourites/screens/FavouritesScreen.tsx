import { Feather } from '@expo/vector-icons';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StateView } from '@/components';
import { CountryCard } from '@/features/countries/components/CountryCard';
import type { FavouritesScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fonts, useTheme } from '@/theme';

import {
  selectFavourites,
  selectVisitedCount,
  setFavouriteNote,
  toggleVisited,
} from '../favouritesSlice';
import type { FavouriteCountry } from '../storage/favouritesStorage';

type FilterTab = 'all' | 'bucket' | 'visited';

/** Saved countries travel tracker with visited status and offline notes. */
export function FavouritesScreen({ navigation }: FavouritesScreenProps<'Favourites'>) {
  const { colors, radius, shadows, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectFavourites);
  const visitedCount = useAppSelector(selectVisitedCount);

  const [filter, setFilter] = useState<FilterTab>('all');
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');

  const visible = useMemo(() => {
    if (filter === 'visited') return favourites.filter((c) => c.visited);
    if (filter === 'bucket') return favourites.filter((c) => !c.visited);
    return favourites;
  }, [favourites, filter]);

  const openCountry = useCallback(
    (code: string) => navigation.navigate('Details', { code }),
    [navigation],
  );

  const startEditing = (item: FavouriteCountry) => {
    setEditingCode(item.code);
    setDraftNote(item.note);
  };

  const saveNote = (code: string) => {
    dispatch(setFavouriteNote({ code, note: draftNote }));
    setEditingCode(null);
    setDraftNote('');
  };

  const filterTabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: `All (${favourites.length})` },
    { key: 'bucket', label: `Bucket list (${favourites.length - visitedCount})` },
    { key: 'visited', label: `Visited (${visitedCount})` },
  ];

  return (
    <SafeAreaView edges={['top']} style={[styles.flex, { backgroundColor: colors.background }]}>
      <View
        style={{
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.lg,
          paddingBottom: spacing.md,
          gap: spacing.sm,
        }}
      >
        <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">
          Saved places
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {favourites.length === 0
            ? 'Your travel wishlist'
            : `${favourites.length} saved · ${visitedCount} visited`}
        </Text>

        {favourites.length > 0 && (
          <View style={[styles.row, { gap: spacing.sm, marginTop: spacing.xs }]}>
            {filterTabs.map((tab) => {
              const active = filter === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => setFilter(tab.key)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.filterChip,
                    {
                      borderRadius: radius.pill,
                      paddingHorizontal: spacing.md,
                      borderWidth: 1,
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active ? colors.primary : colors.surface,
                    },
                  ]}
                >
                  <Text
                    style={[typography.caption, { color: active ? colors.onPrimary : colors.text }]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {favourites.length === 0 ? (
        <View style={[styles.flex, { paddingHorizontal: spacing.xl, paddingBottom: 100 }]}>
          <StateView
            type="empty"
            icon="heart"
            title="No favourites yet"
            message="Tap the heart on any country to save it to your wishlist."
            actionLabel="Explore countries"
            onAction={() => navigation.navigate('ExploreTab', { screen: 'Explore' })}
          />
        </View>
      ) : visible.length === 0 ? (
        <View style={[styles.flex, { paddingHorizontal: spacing.xl, paddingBottom: 100 }]}>
          <StateView
            type="empty"
            icon={filter === 'visited' ? 'check-circle' : 'bookmark'}
            title={filter === 'visited' ? 'No visited countries yet' : 'Bucket list is empty'}
            message={
              filter === 'visited'
                ? 'Mark a saved country as visited to track your travels.'
                : 'Every saved country is already marked visited.'
            }
            actionLabel="Show all saved"
            onAction={() => setFilter('all')}
          />
        </View>
      ) : (
        <FlatList<FavouriteCountry>
          data={visible}
          keyExtractor={(item) => item.code}
          renderItem={({ item }) => {
            const isEditing = editingCode === item.code;
            return (
              <View style={{ gap: spacing.xs }}>
                <CountryCard country={item} onPress={openCountry} />

                <View
                  style={[
                    shadows.card,
                    {
                      backgroundColor: colors.surface,
                      borderRadius: radius.md,
                      paddingHorizontal: spacing.md,
                      paddingVertical: spacing.xs,
                      gap: spacing.xs,
                    },
                  ]}
                >
                  <View style={[styles.row, { justifyContent: 'space-between', gap: spacing.sm }]}>
                    <Pressable
                      onPress={() => dispatch(toggleVisited(item.code))}
                      accessibilityRole="button"
                      accessibilityState={{ selected: item.visited }}
                      accessibilityLabel={`Mark ${item.name} as ${item.visited ? 'bucket list' : 'visited'}`}
                      style={styles.metaAction}
                    >
                      <Feather
                        name={item.visited ? 'check-circle' : 'bookmark'}
                        size={14}
                        color={item.visited ? colors.success : colors.accent}
                      />
                      <Text
                        style={[
                          typography.caption,
                          { color: item.visited ? colors.success : colors.textMuted },
                        ]}
                      >
                        {item.visited ? 'Visited' : 'Bucket list'}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => (isEditing ? setEditingCode(null) : startEditing(item))}
                      accessibilityRole="button"
                      accessibilityLabel={
                        item.note ? `Edit note for ${item.name}` : `Add note for ${item.name}`
                      }
                      style={styles.metaAction}
                    >
                      <Feather name="edit-3" size={14} color={colors.accent} />
                      <Text style={[typography.caption, { color: colors.accent }]}>
                        {isEditing ? 'Cancel' : item.note ? 'Edit note' : 'Add note'}
                      </Text>
                    </Pressable>
                  </View>

                  {isEditing ? (
                    <View style={{ gap: spacing.sm, paddingBottom: spacing.sm }}>
                      <TextInput
                        value={draftNote}
                        onChangeText={setDraftNote}
                        placeholder="Add a travel note (saved offline)…"
                        placeholderTextColor={colors.textMuted}
                        maxLength={200}
                        multiline
                        style={[
                          styles.noteInput,
                          {
                            color: colors.text,
                            borderColor: colors.border,
                            backgroundColor: colors.background,
                            borderRadius: radius.sm,
                            padding: spacing.sm,
                            fontFamily: fonts.regular,
                          },
                        ]}
                      />
                      <Pressable
                        onPress={() => saveNote(item.code)}
                        accessibilityRole="button"
                        style={[
                          styles.saveNoteButton,
                          { backgroundColor: colors.primary, borderRadius: radius.pill },
                        ]}
                      >
                        <Text style={[typography.caption, { color: colors.onPrimary }]}>
                          Save note
                        </Text>
                      </Pressable>
                    </View>
                  ) : item.note ? (
                    <Text
                      style={[
                        typography.caption,
                        { color: colors.textMuted, paddingBottom: spacing.xs },
                      ]}
                    >
                      {item.note}
                    </Text>
                  ) : null}
                </View>
              </View>
            );
          }}
          ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
          contentContainerStyle={{
            paddingHorizontal: spacing.xl,
            paddingTop: spacing.xs,
            paddingBottom: 120,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  filterChip: {
    minHeight: 44,
    justifyContent: 'center',
  },
  metaAction: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  noteInput: {
    borderWidth: 1,
    minHeight: 56,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  saveNoteButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    alignSelf: 'flex-end',
  },
});
