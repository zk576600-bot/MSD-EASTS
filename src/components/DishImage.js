import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { FOOD_IMAGES } from '../data/foodImages';

/**
 * Renders authentic restaurant food photography when `photoKey` matches a bundled asset,
 * falling back to an emoji placeholder for manager-added items without a photo.
 */
export default function DishImage({ photoKey, emoji = '🍽️', style, emojiSize = 36 }) {
  const src = photoKey ? FOOD_IMAGES[photoKey] : null;
  if (src) {
    return <Image source={src} style={[s.img, style]} resizeMode="cover" />;
  }
  return (
    <View style={[s.fallback, style]}>
      <Text style={{ fontSize: emojiSize }}>{emoji}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  img: { width: '100%', height: '100%', backgroundColor: '#16161B' },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1C1C23',
  },
});
