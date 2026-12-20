import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { BRAND_LOGO } from '../data/foodImages';
import { useTheme } from '../context/ThemeContext';

/**
 * Circular gold-rimmed emblem featuring the traditional Pashtun man in a black pagri.
 */
export default function BrandLogo({ size = 44 }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        s.ring,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: colors.primary,
        },
      ]}
    >
      <Image
        source={BRAND_LOGO}
        style={{
          width: size - 4,
          height: size - 4,
          borderRadius: (size - 4) / 2,
        }}
        resizeMode="cover"
      />
    </View>
  );
}

const s = StyleSheet.create({
  ring: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B0B0E',
    overflow: 'hidden',
  },
});
