import React, { useEffect } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { VisualConfig } from '../../config/defaults'

interface Props {
  visual: VisualConfig
  onRestart: () => void
}

export function ThanksScreen({ visual, onRestart }: Props) {
  const accent = visual.primaryColor
  const bg = visual.backgroundColor

  useEffect(() => {
    const timer = setTimeout(onRestart, 5000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: accent }]}>{visual.thanksTitle}</Text>
        <Text style={styles.subtitle}>{visual.thanksSubtitle}</Text>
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
})
