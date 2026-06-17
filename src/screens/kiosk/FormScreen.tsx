import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native'
import { VisualConfig } from '../../config/defaults'
import { BrandLogo } from '../../components/BrandLogo'

interface Props {
  visual: VisualConfig
  onNext: (data: { nome: string; fone: string }) => void
  onBack: () => void
}

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '')
  if (digits.length <= 2) return `(${digits}`
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`
}

export function FormScreen({ visual, onNext, onBack }: Props) {
  const [nome, setNome] = useState('')
  const [fone, setFone] = useState('')

  const accent = visual.primaryColor
  const bg = visual.backgroundColor
  const isValid = nome.trim().length > 0

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: 'white' }]}>
        <BrandLogo />
      </View>

      {/* Voltar */}
      <TouchableOpacity style={styles.arrowContainer} onPress={onBack} activeOpacity={0.6}>
        <Text style={[styles.arrow, { color: accent }]}>{'«'}</Text>
      </TouchableOpacity>

      {/* Campos lado a lado — aproveita largura landscape, ambos visíveis acima do teclado */}
      <View style={styles.content}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: accent }]}>NOME:</Text>
          <TextInput
            style={[styles.input, { borderColor: accent }]}
            value={nome}
            onChangeText={setNome}
            placeholder="Seu nome"
            placeholderTextColor="#888"
            autoCapitalize="characters"
          />
        </View>
        <View style={styles.field}>
          <Text style={[styles.label, { color: accent }]}>
            FONE: <Text style={styles.optional}>(opcional)</Text>
          </Text>
          <TextInput
            style={[styles.input, { borderColor: fone.length > 0 ? accent : '#ccc' }]}
            value={fone}
            onChangeText={v => setFone(formatPhone(v))}
            placeholder="(XX) XXXXX-XXXX"
            placeholderTextColor="#888"
            keyboardType="phone-pad"
            maxLength={15}
          />
        </View>
      </View>

      {/* Espaço reservado para o teclado flutuante */}
      <View style={styles.keyboardSpace} />

      {/* CTA fixo no bottom */}
      <TouchableOpacity
        style={[styles.cta, { backgroundColor: accent, opacity: isValid ? 1 : 0.4 }]}
        onPress={() => isValid && onNext({ nome: nome.trim().toUpperCase(), fone })}
        activeOpacity={0.85}
        disabled={!isValid}
      >
        <Text style={styles.ctaText}>CONTINUAR  →</Text>
      </TouchableOpacity>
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
    flexDirection: 'row',
    paddingHorizontal: 80,
    paddingTop: 24,
    gap: 32,
  },
  keyboardSpace: {
    flex: 1,
  },
  field: {
    flex: 1,
    gap: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 4,
  },
  optional: {
    fontSize: 11,
    fontWeight: '400',
    letterSpacing: 1,
    color: '#999',
    textTransform: 'none',
  },
  input: {
    backgroundColor: '#F5F0EB',
    borderWidth: 2,
    borderRadius: 40,
    height: 60,
    paddingHorizontal: 24,
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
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
