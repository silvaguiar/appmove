import React, { useRef, useEffect } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native'
import { VisualConfig } from '../../config/defaults'
import { BrandLogo } from '../../components/BrandLogo'

interface Props {
  visual: VisualConfig
  onNext: () => void
  onAdminAccess: () => void
  cooldownActive?: boolean
}

export function SplashScreen({ visual, onNext, onAdminAccess, cooldownActive }: Props) {
  const tapCount = useRef(0)
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pulseScale = useRef(new Animated.Value(1)).current
  const pulseOpacity = useRef(new Animated.Value(1)).current
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null)

  function startPulse() {
    pulseLoop.current = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(pulseScale, { toValue: 1.06, duration: 700, useNativeDriver: true }),
          Animated.timing(pulseOpacity, { toValue: 0.82, duration: 700, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(pulseScale, { toValue: 1, duration: 700, useNativeDriver: true }),
          Animated.timing(pulseOpacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        ]),
      ])
    )
    pulseLoop.current.start()
  }

  function resetIdle() {
    if (idleTimer.current) clearTimeout(idleTimer.current)
  }

  useEffect(() => {
    startPulse()
    return () => {
      pulseLoop.current?.stop()
    }
  }, [])

  function handleLogoTap() {
    tapCount.current += 1
    if (tapTimer.current) clearTimeout(tapTimer.current)
    tapTimer.current = setTimeout(() => { tapCount.current = 0 }, 2000)
    if (tapCount.current >= 5) {
      tapCount.current = 0
      onAdminAccess()
    }
  }

  function handleStart() {
    if (cooldownActive) return
    resetIdle()
    onNext()
  }

  const bg = visual.backgroundColor
  const accent = visual.primaryColor

  return (
    <View style={[styles.container, { backgroundColor: bg }]} onTouchStart={resetIdle}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: 'white' }]}>
        <TouchableOpacity onPress={handleLogoTap} activeOpacity={1}>
          <BrandLogo />
        </TouchableOpacity>
      </View>

      {/* Left arrows decoration */}
      <View style={[styles.arrowContainer, { borderColor: accent }]}>
        <Text style={[styles.arrow, { color: accent }]}>{'«'}</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.title, { color: accent }]}>{visual.splashTitle}</Text>
        <Text style={styles.subtitle}>{visual.splashSubtitle}</Text>
      </View>

      {/* CTA */}
      <Animated.View style={{
        transform: [{ scale: cooldownActive ? 1 : pulseScale }],
        opacity: cooldownActive ? 1 : pulseOpacity,
      }}>
        <TouchableOpacity
          style={[
            styles.cta,
            { backgroundColor: cooldownActive ? '#555' : accent },
          ]}
          onPress={handleStart}
          activeOpacity={0.85}
          disabled={cooldownActive}
        >
          <Text style={styles.ctaText}>
            {cooldownActive ? 'AGUARDE...' : 'COMEÇAR  →'}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowContainer: {
    position: 'absolute',
    left: 0,
    top: 140,
    zIndex: 10,
  },
  arrow: {
    fontSize: 60,
    fontWeight: '900',
    lineHeight: 64,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 80,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 3,
    textAlign: 'center',
  },
  subtitle: {
    color: 'white',
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: 6,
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
