import React, { useRef, useEffect } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native'
import { VisualConfig } from '../../config/defaults'

interface Props {
  title: string
  visual: VisualConfig
  onNext: () => void
}

export function TransitionScreen({ title, visual, onNext }: Props) {
  const accent = visual.primaryColor
  const bg = visual.backgroundColor

  const anim1 = useRef(new Animated.Value(0)).current
  const anim2 = useRef(new Animated.Value(0)).current
  const anim3 = useRef(new Animated.Value(0)).current

  const slide1 = useRef(new Animated.Value(30)).current
  const slide2 = useRef(new Animated.Value(30)).current
  const slide3 = useRef(new Animated.Value(30)).current

  useEffect(() => {
    Animated.stagger(220, [
      Animated.parallel([
        Animated.timing(anim1, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(slide1, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(anim2, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(slide2, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(anim3, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(slide3, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
    ]).start()
  }, [])

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.content}>
        <Animated.Text style={[styles.line1, { color: 'white', opacity: anim1, transform: [{ translateY: slide1 }] }]}>
          PEGUE SUA ÁGUA
        </Animated.Text>
        <Animated.Text style={[styles.line2, { color: accent, opacity: anim2, transform: [{ translateY: slide2 }] }]}>
          E
        </Animated.Text>
        <Animated.Text style={[styles.line3, { color: 'white', opacity: anim3, transform: [{ translateY: slide3 }] }]}>
          AGUARDE ESSA NOVIDADE...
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
    paddingHorizontal: 60,
  },
  line1: {
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 4,
    textAlign: 'center',
  },
  line2: {
    fontSize: 52,
    fontWeight: '900',
    letterSpacing: 8,
    textAlign: 'center',
    marginVertical: 8,
  },
  line3: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 3,
    textAlign: 'center',
    opacity: 0.7,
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
