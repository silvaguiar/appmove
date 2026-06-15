import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native'
import { VisualConfig } from '../../config/defaults'

interface Props {
  visual: VisualConfig
  onNext: () => void
}

/**
 * Tela de revelação de preço — mostra foto do produto + mensagem de impacto.
 *
 * Para adicionar a foto do produto:
 * 1. Coloque o arquivo "produto.png" (fundo branco ou transparente) na pasta assets/
 * 2. Comente o bloco <View style={styles.imagePlaceholder}> abaixo
 * 3. Descomente o <Image> abaixo
 */
export function PriceRevealScreen({ visual, onNext }: Props) {
  const accent = visual.primaryColor
  const bg = visual.backgroundColor

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.content}>

        {/* Slot da foto do produto — substitua pelo <Image> quando tiver o arquivo */}
        <View style={[styles.imagePlaceholder, { borderColor: accent }]}>
          <Text style={[styles.placeholderIcon, { color: accent }]}>👕</Text>
          <Text style={[styles.placeholderText, { color: accent }]}>
            COLOQUE AQUI{'\n'}A FOTO DO PRODUTO
          </Text>
          <Text style={styles.placeholderHint}>
            assets/produto.png
          </Text>
        </View>

        {/* <Image
          source={require('../../../assets/produto.png')}
          style={styles.productImage}
          resizeMode="contain"
        /> */}

        <Text style={[styles.title, { color: 'white' }]}>
          E SE EU TE DISSER QUE CUSTA MENOS QUE ISSO?
        </Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 48,
    gap: 40,
  },
  imagePlaceholder: {
    width: 220,
    aspectRatio: 3 / 4,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    opacity: 0.5,
  },
  placeholderIcon: {
    fontSize: 40,
  },
  placeholderText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textAlign: 'center',
  },
  placeholderHint: {
    fontSize: 10,
    color: '#666',
    fontFamily: 'monospace',
  },
  productImage: {
    width: 220,
    aspectRatio: 3 / 4,
    borderRadius: 16,
  },
  title: {
    flex: 1,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 3,
    lineHeight: 42,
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
