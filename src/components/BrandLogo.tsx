import React from 'react'
import { Image, StyleSheet } from 'react-native'

export function BrandLogo() {
  return (
    <Image
      source={require('../../assets/logo.png')}
      style={styles.logo}
      resizeMode="contain"
    />
  )
}

const styles = StyleSheet.create({
  logo: {
    height: 80,
    width: 280,
  },
})
