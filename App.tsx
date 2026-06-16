import 'react-native-url-polyfill/auto'
import React, { useEffect, useState, useCallback, useRef } from 'react'
import { View, StyleSheet, ActivityIndicator, Animated } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import * as Crypto from 'expo-crypto'

import { initDatabase, createSession, saveAnswer, getConfig } from './src/db/database'
import { syncPendingData } from './src/sync/sync'
import { FlowConfig, DEFAULT_CONFIG } from './src/config/defaults'

import { SplashScreen } from './src/screens/kiosk/SplashScreen'
import { FormScreen } from './src/screens/kiosk/FormScreen'
import { QuestionScreen } from './src/screens/kiosk/QuestionScreen'
import { TransitionScreen } from './src/screens/kiosk/TransitionScreen'
import { PriceRevealScreen } from './src/screens/kiosk/PriceRevealScreen'
import { ThanksScreen } from './src/screens/kiosk/ThanksScreen'
import { AdminModal } from './src/screens/admin/AdminModal'

type Screen =
  | 'splash'
  | 'form'
  | { type: 'question'; index: number }
  | 'transition_price'
  | 'transition_wait'
  | 'thanks'

const COOLDOWN_MS = 8000

export default function App() {
  const [ready, setReady] = useState(false)
  const [config, setConfig] = useState<FlowConfig>(DEFAULT_CONFIG)
  const [screen, setScreen] = useState<Screen>('splash')
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [adminVisible, setAdminVisible] = useState(false)
  const [cooldownActive, setCooldownActive] = useState(false)

  const fadeAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    async function init() {
      await initDatabase()
      const cfg = await getConfig()
      setConfig(cfg)
      setReady(true)
      syncPendingData().catch(() => {})
    }
    init()
  }, [])

  function navigateTo(next: Screen) {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      setScreen(next)
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start()
    })
  }

  const handleFormNext = useCallback(async (data: { nome: string; fone: string }) => {
    const id = Crypto.randomUUID()
    const userId = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `${data.nome.trim().toLowerCase()}:${data.fone.replace(/\D/g, '')}`
    )
    setSessionId(id)
    await createSession(id, data.nome, data.fone, userId)
    navigateTo({ type: 'question', index: 0 })
  }, [])

  const handleAnswer = useCallback(async (answer: string, index: number) => {
    if (!sessionId) return
    const question = config.questions[index]
    const answerId = Crypto.randomUUID()
    await saveAnswer(answerId, sessionId, question.key, question.label, answer)

    const nextIndex = index + 1
    if (nextIndex < config.questions.length) {
      navigateTo({ type: 'question', index: nextIndex })
    } else {
      navigateTo('transition_price')
    }
  }, [sessionId, config.questions])

  const restart = useCallback(() => {
    setScreen('splash')
    setSessionId(null)
    setCooldownActive(true)
    setTimeout(() => setCooldownActive(false), COOLDOWN_MS)
    syncPendingData().catch(() => {})
  }, [])

  if (!ready) {
    return (
      <View style={[styles.loading, { backgroundColor: DEFAULT_CONFIG.visual.backgroundColor }]}>
        <ActivityIndicator color="#E8510A" size="large" />
      </View>
    )
  }

  function renderScreen() {
    if (screen === 'splash') {
      return (
        <SplashScreen
          visual={config.visual}
          onNext={() => navigateTo('form')}
          onAdminAccess={() => setAdminVisible(true)}
          cooldownActive={cooldownActive}
        />
      )
    }
    if (screen === 'form') {
      return (
        <FormScreen
          visual={config.visual}
          onNext={handleFormNext}
          onBack={() => navigateTo('splash')}
        />
      )
    }
    if (typeof screen === 'object' && screen.type === 'question') {
      const q = config.questions[screen.index]
      const handleBack = () => {
        if (screen.index === 0) {
          navigateTo('form')
        } else {
          navigateTo({ type: 'question', index: screen.index - 1 })
        }
      }
      return (
        <QuestionScreen
          key={screen.index}
          question={q}
          visual={config.visual}
          onAnswer={answer => handleAnswer(answer, screen.index)}
          onBack={handleBack}
          questionIndex={screen.index}
          totalQuestions={config.questions.length}
        />
      )
    }
    if (screen === 'transition_price') {
      return (
        <PriceRevealScreen
          visual={config.visual}
          onNext={() => navigateTo('transition_wait')}
        />
      )
    }
    if (screen === 'transition_wait') {
      return (
        <TransitionScreen
          title="PEGUE SUA ÁGUA E AGUARDE ESSA NOVIDADE."
          visual={config.visual}
          onNext={() => navigateTo('thanks')}
        />
      )
    }
    if (screen === 'thanks') {
      return <ThanksScreen visual={config.visual} onRestart={restart} />
    }
    return null
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" hidden />
      <View style={styles.container}>
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
          {renderScreen()}
        </Animated.View>
        <AdminModal
          visible={adminVisible}
          config={config}
          onClose={() => setAdminVisible(false)}
          onConfigSaved={cfg => {
            setConfig(cfg)
            setAdminVisible(false)
          }}
        />
      </View>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
})
