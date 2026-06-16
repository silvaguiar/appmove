export interface Question {
  key: string
  label: string
  options: string[]
  hasOther?: boolean
}

export interface VisualConfig {
  primaryColor: string
  backgroundColor: string
  splashTitle: string
  splashSubtitle: string
  thanksTitle: string
  thanksSubtitle: string
  adminPin: string
}

export interface FlowConfig {
  questions: Question[]
  visual: VisualConfig
}

export const DEFAULT_CONFIG: FlowConfig = {
  questions: [
    {
      key: 'escolha_marca',
      label: 'O QUE FARIA VOCÊ ESCOLHER UMA MARCA FITNESS?',
      options: ['QUALIDADE DO PRODUTO', 'PREÇO COMPETITIVO', 'DESIGN E ID DA MARCA'],
    },
    {
      key: 'preco_camisa',
      label: 'QUANTO VOCÊ NORMALMENTE PAGA EM UMA CAMISA FITNESS?',
      options: ['MAIS DE R$: 79,90', 'MAIS DE R$: 149,90', 'MAIS DE R$: 199,90'],
    },
    {
      key: 'preco_short',
      label: 'QUANTO VOCÊ NORMALMENTE PAGA EM UM SHORT FITNESS?',
      options: ['MAIS DE R$: 79,90', 'MAIS DE R$: 149,90', 'MAIS DE R$: 199,90'],
    },
    {
      key: 'percepcao_preco',
      label: 'QUANTO VOCÊ ACHA QUE CUSTA ESTE PRODUTO?',
      options: ['MAIS DE R$: 79,90', 'MAIS DE R$: 149,90', 'MAIS DE R$: 199,90'],
    },
  ],
  visual: {
    primaryColor: '#E8510A',
    backgroundColor: '#0D1117',
    splashTitle: 'FAÇA PARTE DA CRIAÇÃO DE UMA',
    splashSubtitle: 'NOVA MARCA',
    thanksTitle: 'OBRIGADO',
    thanksSubtitle: 'PELA COLABORAÇÃO!',
    adminPin: '1234',
  },
}
