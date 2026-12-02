import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

type Props = {
  uri: string | null;
  emoji: string;
  name: string;
  width: number;
  height: number;
  style?: StyleProp<ViewStyle>;
};

/** Country flag image; shows the flag emoji if the image is missing or fails to load. */
export function FlagImage({ uri, emoji, name, width, height, style }: Props) {
  const { colors, radius } = useTheme();
  const [failed, setFailed] = useState(false);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Flag of ${name}`}
      style={[
        styles.box,
        { width, height, borderRadius: radius.sm, backgroundColor: colors.surfaceMuted },
        style,
      ]}
    >
      {uri && !failed ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
          cachePolicy="memory-disk"
          onError={() => setFailed(true)}
        />
      ) : (
        <Text style={{ fontSize: height * 0.6 }}>{emoji || '🏳️'}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
