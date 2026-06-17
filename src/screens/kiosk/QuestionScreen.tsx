import React, { useState, useRef, useEffect } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Animated, TextInput, KeyboardAvoidingView, Platform, PanResponder, LayoutChangeEvent } from 'react-native'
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

interface NativeSliderProps {
  min: number
  max: number
  step: number
  value: number
  onChange: (v: number) => void
  accent: string
}

function NativeSlider({ min, max, step, value, onChange, accent }: NativeSliderProps) {
  const trackWidth = useRef(0)
  const trackPageX = useRef(0)

  const ratio = (value - min) / (max - min)

  function updateValue(pageX: number) {
    if (trackWidth.current === 0) return
    const relative = pageX - trackPageX.current
    const clamped = Math.max(0, Math.min(relative, trackWidth.current))
    const raw = min + (clamped / trackWidth.current) * (max - min)
    const stepped = Math.round(raw / step) * step
    const final = Math.max(min, Math.min(max, stepped))
    onChange(final)
  }

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => updateValue(e.nativeEvent.pageX),
      onPanResponderMove: (e) => updateValue(e.nativeEvent.pageX),
    })
  ).current

  function onLayout(e: LayoutChangeEvent) {
    const { width, x } = e.nativeEvent.layout
    trackWidth.current = width
    trackPageX.current = x
  }

  return (
    <View
      style={nativeSliderStyles.wrapper}
      onLayout={onLayout}
      ref={(ref: any) => {
        if (ref) {
          ref.measure((_x: number, _y: number, _w: number, _h: number, px: number) => {
            trackPageX.current = px
          })
        }
      }}
      {...panResponder.panHandlers}
    >
      {/* Track */}
      <View style={nativeSliderStyles.track}>
        <View style={[nativeSliderStyles.fill, { width: `${ratio * 100}%`, backgroundColor: accent }]} />
      </View>
      {/* Thumb */}
      <View style={[nativeSliderStyles.thumb, { left: `${ratio * 100}%`, borderColor: accent, backgroundColor: accent }]} />
    </View>
  )
}

const nativeSliderStyles = StyleSheet.create({
  wrapper: {
    width: '100%',
    height: 48,
    justifyContent: 'center',
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
  },
  fill: {
    height: 6,
    borderRadius: 3,
  },
  thumb: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 3,
    marginLeft: -16,
    top: 8,
  },
})

export function QuestionScreen({ question, visual, onAnswer, onBack, questionIndex, totalQuestions }: Props) {
  const isSlider = question.type === 'slider'
  const sliderMin = question.sliderMin ?? 10
  const sliderMax = question.sliderMax ?? 500
  const sliderStep = question.sliderStep ?? 10

  const [selected, setSelected] = useState<string | null>(null)
  const [otherText, setOtherText] = useState('')
  const [sliderValue, setSliderValue] = useState(sliderMin)
  const accent = visual.primaryColor
  const bg = visual.backgroundColor

  const isOtherSelected = selected === '__outros__'
  const isValid = isSlider ? true : selected !== null && (isOtherSelected ? otherText.trim().length > 0 : true)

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
    if (isSlider) {
      onAnswer(`R$ ${sliderValue.toFixed(2).replace('.', ',')}`)
      return
    }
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
      <View style={[styles.header, { backgroundColor: 'white' }]}>
        <View style={styles.headerLogo}>
          <BrandLogo />
        </View>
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

        {isSlider ? (
          <View style={styles.sliderContainer}>
            {/* Valor em destaque */}
            <Text style={[styles.sliderValue, { color: accent }]}>
              R$ {sliderValue.toFixed(2).replace('.', ',')}
            </Text>

            <NativeSlider
              min={sliderMin}
              max={sliderMax}
              step={sliderStep}
              value={sliderValue}
              onChange={setSliderValue}
              accent={accent}
            />

            {/* Labels min/max */}
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabel}>R$ {sliderMin},00</Text>
              <Text style={styles.sliderLabel}>R$ {sliderMax},00</Text>
            </View>
          </View>
        ) : (
          <View style={styles.options}>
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
        )}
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  headerLogo: {
    flex: 1,
    alignItems: 'center',
  },
  progressLabel: {
    position: 'absolute',
    right: 24,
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
  sliderContainer: {
    alignItems: 'center',
    gap: 16,
    paddingVertical: 20,
  },
  sliderValue: {
    fontSize: 52,
    fontWeight: '900',
    letterSpacing: 2,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  sliderLabel: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1,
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
