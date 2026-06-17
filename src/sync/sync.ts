import { createClient } from '@supabase/supabase-js'
import * as Network from 'expo-network'
import {
  getUnsyncedSessions,
  getAnswersForSession,
  markSessionSynced,
  markAnswersSynced,
} from '../db/database'

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? ''
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? ''

function getSupabase() {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
}

export async function isOnline(): Promise<boolean> {
  const state = await Network.getNetworkStateAsync()
  return state.isConnected === true && state.isInternetReachable === true
}

export async function syncPendingData(): Promise<{ synced: number; errors: number; lastError?: string }> {
  const online = await isOnline()
  if (!online) return { synced: 0, errors: 0 }

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return { synced: 0, errors: 0 }

  const supabase = getSupabase()
  const sessions = await getUnsyncedSessions()
  let synced = 0
  let errors = 0
  let lastError: string | undefined

  for (const session of sessions) {
    const answers = await getAnswersForSession(session.id)

    const { error: sessionError } = await supabase
      .from('survey_sessions')
      .upsert({
        id: session.id,
        nome: session.nome,
        fone: session.fone,
        user_id: session.user_id,
        created_at: session.created_at,
      })

    if (sessionError) {
      lastError = sessionError.message
      console.error('[SYNC] session error:', sessionError)
      errors++
      continue
    }

    if (answers.length > 0) {
      const { error: answersError } = await supabase
        .from('survey_answers')
        .upsert(answers.map(a => ({
          id: a.id,
          session_id: a.session_id,
          question_key: a.question_key,
          question_label: a.question_label,
          answer: a.answer,
          created_at: a.created_at,
        })))

      if (answersError) {
        lastError = answersError.message
        console.error('[SYNC] answers error:', answersError)
        errors++
        continue
      }
    }

    await markSessionSynced(session.id)
    await markAnswersSynced(session.id)
    synced++
  }

  return { synced, errors, lastError }
}
