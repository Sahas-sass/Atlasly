import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fonts, useTheme } from '@/theme';

type Props = { name: string; uri?: string; size?: number };

/** Round user photo, falling back to initials when there is no image (or it fails offline). */
export function Avatar({ name, uri, size = 44 }: Props) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const circle = { width: size, height: size, borderRadius: size / 2 };

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={`${name}'s profile picture`}
      style={[styles.base, circle, { backgroundColor: colors.accent, borderColor: colors.surface }]}
    >
      {uri && !failed ? (
        <Image
          source={{ uri }}
          style={circle}
          contentFit="cover"
          cachePolicy="disk"
          onError={() => setFailed(true)}
        />
      ) : (
        <Text style={{ fontFamily: fonts.bold, fontSize: size * 0.38, color: colors.onAccent }}>
          {initials}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 2 },
});
