import React, { useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated, Image } from 'react-native'
import { VisualConfig } from '../../config/defaults'

interface Props {
  visual: VisualConfig
  onRestart: () => void
}

export function ThanksScreen({ visual, onRestart }: Props) {
  const accent = visual.primaryColor
  const bg = visual.backgroundColor

  const scaleAnim = useRef(new Animated.Value(0.3)).current
  const fadeTitle = useRef(new Animated.Value(0)).current
  const fadeSub = useRef(new Animated.Value(0)).current
  const logoFade = useRef(new Animated.Value(0)).current
  const logoScale = useRef(new Animated.Value(0.2)).current
  const logoSlide = useRef(new Animated.Value(40)).current

  useEffect(() => {
    Animated.sequence([
      // 1. OBRIGADO estoura
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
        Animated.timing(fadeTitle, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
      // 2. subtítulo aparece
      Animated.timing(fadeSub, { toValue: 1, duration: 500, useNativeDriver: true }),
      // 3. pausa dramática
      Animated.delay(300),
      // 4. logo entra: sobe + escala + fade simultâneos
      Animated.parallel([
        Animated.timing(logoFade, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.spring(logoScale, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
        Animated.timing(logoSlide, { toValue: 0, duration: 700, useNativeDriver: true }),
      ]),
    ]).start()

    const timer = setTimeout(onRestart, 6000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.content}>
        <Animated.Text style={[styles.title, { color: accent, opacity: fadeTitle, transform: [{ scale: scaleAnim }] }]}>
          {visual.thanksTitle}
        </Animated.Text>
        <Animated.Text style={[styles.subtitle, { opacity: fadeSub }]}>
          {visual.thanksSubtitle}
        </Animated.Text>
        <Animated.View style={{
          opacity: logoFade,
          marginTop: 32,
          transform: [{ scale: logoScale }, { translateY: logoSlide }],
        }}>
          <Image
            source={require('../../../assets/logo-white.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { alignItems: 'center', gap: 16 },
  title: {
    fontSize: 64,
    fontWeight: '900',
    letterSpacing: 8,
  },
  subtitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 4,
  },
  logo: {
    height: 60,
    width: 200,
  },
})
