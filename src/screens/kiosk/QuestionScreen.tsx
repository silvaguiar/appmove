import React, { useState, useRef, useEffect } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Animated, TextInput, KeyboardAvoidingView, Platform } from 'react-native'
import { Question, VisualConfig } from '../../config/defaults'
import { BrandLogo } from '../../components/BrandLogo'

interface Props {
  question: Question
  visual: VisualConfig
  onAnswer: (answer: string) => void
  onBack: () => void
  questionIndex: number
  totalQuestions: number
}

export function QuestionScreen({ question, visual, onAnswer, onBack, questionIndex, totalQuestions }: Props) {
  const [selected, setSelected] = useState<string | null>(null)
  const [otherText, setOtherText] = useState('')
  const accent = visual.primaryColor
  const bg = visual.backgroundColor

  const isOtherSelected = selected === '__outros__'
  const isValid = selected !== null && (isOtherSelected ? otherText.trim().length > 0 : true)

  const progress = (questionIndex + 1) / totalQuestions
  const progressAnim = useRef(new Animated.Value(questionIndex / totalQuestions)).current

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 400,
      useNativeDriver: false,
    }).start()
  }, [questionIndex])

  function handleConfirm() {
    if (!isValid) return
    const answer = isOtherSelected ? `Outros: ${otherText.trim()}` : selected!
    onAnswer(answer)
  }

  function handleSelect(option: string) {
    setSelected(option)
    if (option !== '__outros__') setOtherText('')
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: '#9ca3af' }]}>
        <BrandLogo />
        <Text style={[styles.progressLabel, { color: accent }]}>
          {questionIndex + 1} / {totalQuestions}
        </Text>
      </View>

      {/* Barra de progresso */}
      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            {
              backgroundColor: accent,
              width: progressAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>

      {/* Voltar */}
      <TouchableOpacity style={styles.arrowContainer} onPress={onBack} activeOpacity={0.6}>
        <Text style={[styles.arrow, { color: accent }]}>{'«'}</Text>
      </TouchableOpacity>

      {/* Conteúdo */}
      <View style={styles.content}>
        <Text style={[styles.question, { color: accent }]}>{question.label}</Text>
        <View style={styles.options}>

          {/* Opções normais */}
          {question.options.map(option => {
            const isSelected = selected === option
            return (
              <TouchableOpacity
                key={option}
                style={[
                  styles.option,
                  { borderColor: accent },
                  isSelected && { backgroundColor: accent, borderWidth: 3 },
                ]}
                onPress={() => handleSelect(option)}
                activeOpacity={0.75}
              >
                <Text style={[styles.optionText, isSelected && { color: 'white' }]}>
                  {option}
                </Text>
              </TouchableOpacity>
            )
          })}

          {/* Opção OUTROS */}
          {question.hasOther && (
            <TouchableOpacity
              style={[
                styles.option,
                styles.otherOption,
                { borderColor: accent },
                isOtherSelected && { backgroundColor: accent, borderWidth: 3 },
              ]}
              onPress={() => handleSelect('__outros__')}
              activeOpacity={0.75}
            >
              <Text style={[styles.optionText, isOtherSelected && { color: 'white' }]}>
                OUTROS
              </Text>
            </TouchableOpacity>
          )}

          {/* Campo de texto livre — aparece ao selecionar OUTROS */}
          {isOtherSelected && (
            <TextInput
              style={[styles.otherInput, { borderColor: accent }]}
              value={otherText}
              onChangeText={setOtherText}
              placeholder="Digite sua resposta..."
              placeholderTextColor="#888"
              autoFocus
              autoCapitalize="characters"
            />
          )}

        </View>
      </View>

      {/* CTA */}
      <TouchableOpacity
        style={[styles.cta, { backgroundColor: accent, opacity: isValid ? 1 : 0.4 }]}
        onPress={handleConfirm}
        activeOpacity={0.85}
        disabled={!isValid}
      >
        <Text style={styles.ctaText}>
          {questionIndex + 1 === totalQuestions ? 'FINALIZAR  →' : 'PRÓXIMO  →'}
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    height: 112,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingBottom: 16,
    paddingHorizontal: 24,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 3,
  },
  progressTrack: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    width: '100%',
  },
  progressFill: {
    height: 4,
    borderRadius: 2,
  },
  arrowContainer: {
    position: 'absolute',
    left: 0,
    top: 100,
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
    paddingHorizontal: 80,
    gap: 20,
  },
  question: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },
  options: { gap: 10 },
  option: {
    borderWidth: 2,
    borderRadius: 40,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
    backgroundColor: '#F5F0EB',
  },
  otherOption: {
    borderStyle: 'dashed',
  },
  optionText: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#1a1a1a',
  },
  otherInput: {
    backgroundColor: '#F5F0EB',
    borderWidth: 2,
    borderRadius: 40,
    height: 60,
    paddingHorizontal: 24,
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    textAlign: 'center',
    marginTop: 4,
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
