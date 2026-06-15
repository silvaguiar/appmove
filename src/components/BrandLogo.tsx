import React from 'react'
import { Text, StyleSheet } from 'react-native'
// import { Image } from 'react-native'

/**
 * Para usar o logo real:
 * 1. Coloque o arquivo "logo.png" (fundo transparente, versão branca) na pasta assets/
 * 2. Comente a linha do <Text> abaixo
 * 3. Descomente as 2 linhas de <Image> abaixo
 */
export function BrandLogo() {
  return <Text style={styles.text}>MOVE</Text>

  // return (
  //   <Image
  //     source={require('../../assets/logo.png')}
  //     style={styles.logo}
  //     resizeMode="contain"
  //   />
  // )
}

const styles = StyleSheet.create({
  text: {
    color: 'white',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 8,
  },
  logo: {
    height: 44,
    width: 140,
  },
})
