import React, { useRef, useEffect } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native'
import { VisualConfig } from '../../config/defaults'

interface Props {
  visual: VisualConfig
  onNext: () => void
}

export function PriceRevealScreen({ visual, onNext }: Props) {
  const accent = visual.primaryColor
  const bg = visual.backgroundColor

  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(-40)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start()
  }, [])

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.content}>
        <Animated.Text style={[styles.title, { color: 'white', opacity: fadeAnim, transform: [{ translateX: slideAnim }] }]}>
          E SE EU TE DISSER QUE CUSTA MENOS QUE ISSO?
        </Animated.Text>
      </View>

      <TouchableOpacity
        style={[styles.cta, { backgroundColor: accent }]}
        onPress={onNext}
        activeOpacity={0.85}
      >
        <Text style={styles.ctaText}>CONTINUAR  →</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 80,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 3,
    lineHeight: 52,
    textAlign: 'center',
  },
  cta: {
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaText: {
    color: 'white',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 4,
  },
})
