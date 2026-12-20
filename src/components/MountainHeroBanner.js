import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

/**
 * Premium Pashtun-inspired mountain hero banner featuring MSD EATS gold typography
 * and a prominent Order Now button (intentionally quote-free).
 */
export default function MountainHeroBanner({ onOrderNow }) {
  const { colors } = useTheme();
  return (
    <View style={[s.banner, { borderColor: colors.borderStrong }]}>
      {/* Moody twilight sky & golden-hour horizon glow */}
      <View style={s.sky} />
      <View style={s.horizonGlow} />

      {/* Layered Pashtun mountain range silhouettes */}
      <View style={s.rangeBackLeft} />
      <View style={s.rangeBackCenter} />
      <View style={s.rangeBackRight} />

      <View style={s.rangeMidLeft} />
      <View style={s.rangeMidRight} />

      {/* Golden rim highlights along foreground peaks */}
      <View style={s.peakGoldRimLeft} />
      <View style={s.peakGoldRimRight} />
      <View style={s.rangeFrontLeft} />
      <View style={s.rangeFrontCenter} />
      <View style={s.rangeFrontRight} />

      {/* Subtle dark vignette for crisp foreground legibility */}
      <View style={s.vignette} />

      <View style={s.content}>
        <Text style={[s.brand, { color: colors.primaryLight }]}>MSD EATS</Text>
        <Pressable
          onPress={onOrderNow}
          style={({ pressed }) => [
            s.cta,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Text style={[s.ctaText, { color: colors.onPrimary }]}>Order Now</Text>
        </Pressable>
      </View>
    </View>
  );
}

const tri = (left, right, bottom, color) => ({
  width: 0,
  height: 0,
  backgroundColor: 'transparent',
  borderStyle: 'solid',
  borderLeftWidth: left,
  borderRightWidth: right,
  borderBottomWidth: bottom,
  borderLeftColor: 'transparent',
  borderRightColor: 'transparent',
  borderBottomColor: color,
});

const s = StyleSheet.create({
  banner: {
    height: 174,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: '#0E0E13',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sky: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#121218',
  },
  horizonGlow: {
    position: 'absolute',
    bottom: 24,
    left: '15%',
    right: '15%',
    height: 70,
    borderRadius: 80,
    backgroundColor: 'rgba(212, 175, 55, 0.16)',
  },
  rangeBackLeft: {
    position: 'absolute',
    bottom: 0,
    left: -30,
    ...tri(110, 120, 128, '#1B1A22'),
  },
  rangeBackCenter: {
    position: 'absolute',
    bottom: 0,
    left: 95,
    ...tri(130, 130, 146, '#1E1D25'),
  },
  rangeBackRight: {
    position: 'absolute',
    bottom: 0,
    right: -35,
    ...tri(120, 110, 132, '#1A1920'),
  },
  rangeMidLeft: {
    position: 'absolute',
    bottom: 0,
    left: -10,
    ...tri(95, 115, 108, '#16151B'),
  },
  rangeMidRight: {
    position: 'absolute',
    bottom: 0,
    right: -10,
    ...tri(115, 95, 112, '#15141A'),
  },
  peakGoldRimLeft: {
    position: 'absolute',
    bottom: 0,
    left: 38,
    ...tri(84, 94, 96, 'rgba(212, 175, 55, 0.34)'),
  },
  peakGoldRimRight: {
    position: 'absolute',
    bottom: 0,
    right: 34,
    ...tri(92, 82, 92, 'rgba(212, 175, 55, 0.32)'),
  },
  rangeFrontLeft: {
    position: 'absolute',
    bottom: 0,
    left: 39,
    ...tri(84, 92, 93, '#100F14'),
  },
  rangeFrontCenter: {
    position: 'absolute',
    bottom: 0,
    left: '26%',
    ...tri(100, 105, 82, '#0D0C10'),
  },
  rangeFrontRight: {
    position: 'absolute',
    bottom: 0,
    right: 35,
    ...tri(90, 82, 89, '#0F0E13'),
  },
  vignette: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11, 11, 14, 0.28)',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingHorizontal: 20,
  },
  brand: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 3.5,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  cta: {
    paddingHorizontal: 28,
    paddingVertical: 11,
    borderRadius: 24,
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  ctaText: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
