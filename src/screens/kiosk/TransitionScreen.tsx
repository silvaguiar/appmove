import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { VisualConfig } from '../../config/defaults'

interface Props {
  title: string
  visual: VisualConfig
  onNext: () => void
}

export function TransitionScreen({ title, visual, onNext }: Props) {
  const accent = visual.primaryColor
  const bg = visual.backgroundColor

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: 'white' }]}>{title}</Text>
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
  title: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 4,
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
