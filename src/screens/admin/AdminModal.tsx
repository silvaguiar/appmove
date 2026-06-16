import React, { useState, useEffect } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Modal, ScrollView, Alert,
} from 'react-native'
import { FlowConfig, Question } from '../../config/defaults'
import { saveConfig, getAllSessions, getSessionAnswers, getTotalCount, getUnsyncedCount } from '../../db/database'
import { syncPendingData, isOnline } from '../../sync/sync'

interface Props {
  visible: boolean
  config: FlowConfig
  onClose: () => void
  onConfigSaved: (config: FlowConfig) => void
}

type Tab = 'questions' | 'visual' | 'data' | 'sync'

export function AdminModal({ visible, config, onClose, onConfigSaved }: Props) {
  const [pin, setPin] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>('questions')
  const [localConfig, setLocalConfig] = useState<FlowConfig>(config)
  const [sessions, setSessions] = useState<any[]>([])
  const [selectedSession, setSelectedSession] = useState<string | null>(null)
  const [sessionAnswers, setSessionAnswers] = useState<any[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [unsyncedCount, setUnsyncedCount] = useState(0)
  const [syncing, setSyncing] = useState(false)
  const [online, setOnline] = useState(false)

  useEffect(() => {
    if (visible) {
      setPin('')
      setUnlocked(false)
      setLocalConfig(config)
    }
  }, [visible])

  useEffect(() => {
    if (unlocked && activeTab === 'data') loadData()
    if (unlocked && activeTab === 'sync') loadSyncStatus()
  }, [unlocked, activeTab])

  async function loadData() {
    const s = await getAllSessions()
    setSessions(s)
    const total = await getTotalCount()
    setTotalCount(total)
  }

  async function loadSyncStatus() {
    const total = await getTotalCount()
    const unsynced = await getUnsyncedCount()
    const on = await isOnline()
    setTotalCount(total)
    setUnsyncedCount(unsynced)
    setOnline(on)
  }

  async function loadSessionAnswers(id: string) {
    const answers = await getSessionAnswers(id)
    setSessionAnswers(answers)
    setSelectedSession(id)
  }

  function checkPin() {
    if (pin === localConfig.visual.adminPin) {
      setUnlocked(true)
    } else {
      Alert.alert('PIN incorreto', 'Tente novamente.')
      setPin('')
    }
  }

  async function handleSave() {
    if (localConfig.visual.adminPin.length < 6) {
      Alert.alert('PIN fraco', 'O PIN precisa ter pelo menos 6 dígitos para garantir a segurança do painel admin.')
      return
    }
    await saveConfig(localConfig)
    onConfigSaved(localConfig)
    Alert.alert('Salvo!', 'Configurações atualizadas.')
  }

  async function handleSync() {
    setSyncing(true)
    const result = await syncPendingData()
    setSyncing(false)
    await loadSyncStatus()
    const msg = result.errors > 0 && result.lastError
      ? `${result.synced} sincronizados, ${result.errors} erros.\n\nDetalhe: ${result.lastError}`
      : `${result.synced} sincronizados, ${result.errors} erros.`
    Alert.alert('Sync', msg)
  }

  function updateQuestion(index: number, field: keyof Question, value: string | string[] | boolean) {
    const updated = [...localConfig.questions]
    updated[index] = { ...updated[index], [field]: value }
    setLocalConfig({ ...localConfig, questions: updated })
  }

  function updateOption(qIndex: number, oIndex: number, value: string) {
    const updated = [...localConfig.questions]
    const options = [...updated[qIndex].options]
    options[oIndex] = value
    updated[qIndex] = { ...updated[qIndex], options }
    setLocalConfig({ ...localConfig, questions: updated })
  }

  const accent = '#E8510A'

  if (!unlocked) {
    return (
      <Modal visible={visible} animationType="fade" transparent>
        <View style={styles.overlay}>
          <View style={styles.pinBox}>
            <Text style={[styles.pinTitle, { color: accent }]}>ADMIN</Text>
            <Text style={styles.pinLabel}>Digite o PIN de acesso</Text>
            <TextInput
              style={styles.pinInput}
              value={pin}
              onChangeText={setPin}
              secureTextEntry
              keyboardType="number-pad"
              maxLength={8}
              placeholder="••••"
              placeholderTextColor="#aaa"
            />
            <View style={styles.pinButtons}>
              <TouchableOpacity style={[styles.btn, { backgroundColor: '#444' }]} onPress={onClose}>
                <Text style={styles.btnText}>CANCELAR</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, { backgroundColor: accent }]} onPress={checkPin}>
                <Text style={styles.btnText}>ENTRAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    )
  }

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.adminContainer}>
        {/* Top bar */}
        <View style={[styles.topBar, { backgroundColor: accent }]}>
          <Text style={styles.topBarTitle}>CONFIGURAÇÕES — MOVE</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeBtn}>✕ FECHAR</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {(['questions', 'visual', 'data', 'sync'] as Tab[]).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && { borderBottomColor: accent, borderBottomWidth: 3 }]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && { color: accent }]}>
                {tab === 'questions' ? 'PERGUNTAS' : tab === 'visual' ? 'VISUAL' : tab === 'data' ? 'DADOS' : 'SYNC'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView style={styles.body} contentContainerStyle={{ padding: 20, gap: 20 }}>
          {/* ── Questions ── */}
          {activeTab === 'questions' && localConfig.questions.map((q, qi) => (
            <View key={qi} style={styles.card}>
              <Text style={[styles.cardTitle, { color: accent }]}>PERGUNTA {qi + 1}</Text>
              <Text style={styles.fieldLabel}>Texto da pergunta</Text>
              <TextInput
                style={styles.textInput}
                value={q.label}
                onChangeText={v => updateQuestion(qi, 'label', v)}
                multiline
              />
              <Text style={styles.fieldLabel}>Opções</Text>
              {q.options.map((opt, oi) => (
                <TextInput
                  key={oi}
                  style={styles.textInput}
                  value={opt}
                  onChangeText={v => updateOption(qi, oi, v)}
                  placeholder={`Opção ${oi + 1}`}
                  placeholderTextColor="#aaa"
                />
              ))}
              <TouchableOpacity
                style={[styles.toggleBtn, q.hasOther && { backgroundColor: accent }]}
                onPress={() => updateQuestion(qi, 'hasOther' as any, !q.hasOther)}
              >
                <Text style={[styles.toggleBtnText, q.hasOther && { color: 'white' }]}>
                  {q.hasOther ? '✓ Opção "OUTROS" ativada' : '+ Ativar opção "OUTROS"'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* ── Visual ── */}
          {activeTab === 'visual' && (
            <View style={styles.card}>
              <Text style={[styles.cardTitle, { color: accent }]}>CONFIGURAÇÕES VISUAIS</Text>
              {[
                { label: 'Cor principal (hex)', field: 'primaryColor' },
                { label: 'Cor de fundo (hex)', field: 'backgroundColor' },
                { label: 'Título da splash', field: 'splashTitle' },
                { label: 'Subtítulo da splash', field: 'splashSubtitle' },
                { label: 'Título do obrigado', field: 'thanksTitle' },
                { label: 'Subtítulo do obrigado', field: 'thanksSubtitle' },
                { label: 'PIN do admin', field: 'adminPin' },
              ].map(({ label, field }) => (
                <View key={field}>
                  <Text style={styles.fieldLabel}>{label}</Text>
                  <TextInput
                    style={[
                      styles.textInput,
                      field === 'adminPin' && (localConfig.visual as any)[field].length < 6
                        ? { borderColor: '#f87171', borderWidth: 1.5 }
                        : {},
                    ]}
                    value={(localConfig.visual as any)[field]}
                    onChangeText={v => setLocalConfig({
                      ...localConfig,
                      visual: { ...localConfig.visual, [field]: v },
                    })}
                    secureTextEntry={field === 'adminPin'}
                    keyboardType={field === 'adminPin' ? 'number-pad' : 'default'}
                  />
                  {field === 'adminPin' && (localConfig.visual as any)[field].length < 6 && (
                    <Text style={styles.pinWarning}>Mínimo de 6 dígitos (atual: {(localConfig.visual as any)[field].length})</Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* ── Data ── */}
          {activeTab === 'data' && (
            <View style={{ gap: 12 }}>
              <Text style={[styles.cardTitle, { color: accent }]}>
                TOTAL: {totalCount} respostas
              </Text>
              {selectedSession ? (
                <View style={styles.card}>
                  <TouchableOpacity onPress={() => setSelectedSession(null)}>
                    <Text style={{ color: accent, marginBottom: 12 }}>← Voltar</Text>
                  </TouchableOpacity>
                  {sessionAnswers.map((a, i) => (
                    <View key={i} style={styles.answerRow}>
                      <Text style={styles.answerLabel}>{a.question_label || a.question_key}</Text>
                      <Text style={styles.answerValue}>{a.answer}</Text>
                    </View>
                  ))}
                </View>
              ) : sessions.map(s => (
                <TouchableOpacity key={s.id} style={styles.sessionRow} onPress={() => loadSessionAnswers(s.id)}>
                  <Text style={styles.sessionName}>{s.nome}</Text>
                  <Text style={styles.sessionFone}>{s.fone}</Text>
                  <Text style={[styles.sessionSync, { color: s.synced ? '#4ade80' : '#facc15' }]}>
                    {s.synced ? '✓ sync' : '⏳ pendente'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* ── Sync ── */}
          {activeTab === 'sync' && (
            <View style={styles.card}>
              <Text style={[styles.cardTitle, { color: accent }]}>STATUS DO SYNC</Text>
              <View style={styles.syncRow}>
                <Text style={styles.syncLabel}>Internet</Text>
                <Text style={{ color: online ? '#4ade80' : '#f87171', fontWeight: '700' }}>
                  {online ? 'CONECTADO' : 'OFFLINE'}
                </Text>
              </View>
              <View style={styles.syncRow}>
                <Text style={styles.syncLabel}>Total coletado</Text>
                <Text style={styles.syncValue}>{totalCount}</Text>
              </View>
              <View style={styles.syncRow}>
                <Text style={styles.syncLabel}>Pendente de sync</Text>
                <Text style={[styles.syncValue, { color: unsyncedCount > 0 ? '#facc15' : '#4ade80' }]}>
                  {unsyncedCount}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.syncBtn, { backgroundColor: accent, opacity: syncing ? 0.6 : 1 }]}
                onPress={handleSync}
                disabled={syncing}
              >
                <Text style={styles.syncBtnText}>{syncing ? 'SINCRONIZANDO...' : 'SINCRONIZAR AGORA'}</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        {/* Save button (questions + visual) */}
        {(activeTab === 'questions' || activeTab === 'visual') && (
          <TouchableOpacity style={[styles.saveBar, { backgroundColor: accent }]} onPress={handleSave}>
            <Text style={styles.saveBtnText}>SALVAR CONFIGURAÇÕES</Text>
          </TouchableOpacity>
        )}
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' },
  pinBox: { backgroundColor: '#1a1a1a', borderRadius: 16, padding: 32, width: 320, gap: 16 },
  pinTitle: { fontSize: 28, fontWeight: '900', letterSpacing: 6, textAlign: 'center' },
  pinLabel: { color: '#aaa', textAlign: 'center', fontSize: 14 },
  pinInput: {
    backgroundColor: '#2a2a2a', borderRadius: 12, padding: 16,
    color: 'white', fontSize: 24, textAlign: 'center', letterSpacing: 8,
  },
  pinButtons: { flexDirection: 'row', gap: 12 },
  btn: { flex: 1, padding: 14, borderRadius: 10, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: '700', letterSpacing: 2 },
  adminContainer: { flex: 1, backgroundColor: '#f4f4f4' },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16, paddingTop: 48,
  },
  topBarTitle: { color: 'white', fontWeight: '900', fontSize: 16, letterSpacing: 3 },
  closeBtn: { color: 'white', fontWeight: '700', fontSize: 14 },
  tabs: { flexDirection: 'row', backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  tabText: { fontWeight: '700', fontSize: 12, letterSpacing: 1, color: '#888' },
  body: { flex: 1 },
  card: { backgroundColor: 'white', borderRadius: 12, padding: 16, gap: 12 },
  cardTitle: { fontWeight: '900', fontSize: 14, letterSpacing: 2 },
  fieldLabel: { color: '#666', fontSize: 12, fontWeight: '600', marginBottom: 4 },
  textInput: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    padding: 10, fontSize: 14, color: '#1a1a1a', backgroundColor: '#fafafa',
  },
  sessionRow: {
    backgroundColor: 'white', borderRadius: 10, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  sessionName: { flex: 1, fontWeight: '700', color: '#1a1a1a' },
  sessionFone: { color: '#666', fontSize: 13 },
  sessionSync: { fontSize: 12, fontWeight: '600' },
  answerRow: { borderBottomWidth: 1, borderBottomColor: '#eee', paddingVertical: 8 },
  answerLabel: { color: '#888', fontSize: 12, marginBottom: 2 },
  answerValue: { fontWeight: '700', color: '#1a1a1a' },
  syncRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  syncLabel: { color: '#666', fontWeight: '600' },
  syncValue: { fontWeight: '700', color: '#1a1a1a' },
  syncBtn: { marginTop: 16, padding: 16, borderRadius: 12, alignItems: 'center' },
  syncBtnText: { color: 'white', fontWeight: '900', letterSpacing: 2 },
  saveBar: { padding: 20, alignItems: 'center' },
  saveBtnText: { color: 'white', fontWeight: '900', letterSpacing: 3, fontSize: 16 },
  pinWarning: { color: '#f87171', fontSize: 11, fontWeight: '600', marginTop: 4 },
  toggleBtn: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    padding: 12, alignItems: 'center', backgroundColor: '#fafafa',
  },
  toggleBtnText: { fontSize: 13, fontWeight: '700', color: '#666' },
})
