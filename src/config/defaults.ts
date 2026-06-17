export interface Question {
  key: string
  label: string
  options: string[]
  hasOther?: boolean
  type?: 'options' | 'slider'
  sliderMin?: number
  sliderMax?: number
  sliderStep?: number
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
      options: [],
      type: 'slider',
      sliderMin: 10,
      sliderMax: 500,
      sliderStep: 10,
    },
    {
      key: 'preco_short',
      label: 'QUANTO VOCÊ NORMALMENTE PAGA EM UM SHORT FITNESS?',
      options: [],
      type: 'slider',
      sliderMin: 10,
      sliderMax: 500,
      sliderStep: 10,
    },
    {
      key: 'percepcao_preco',
      label: 'QUANTO VOCÊ ACHA QUE CUSTA ESTE PRODUTO?',
      options: [],
      type: 'slider',
      sliderMin: 10,
      sliderMax: 500,
      sliderStep: 10,
    },
  ],
  visual: {
    primaryColor: '#ED6C39',
    backgroundColor: '#575759',
    splashTitle: 'FAÇA PARTE DA CRIAÇÃO DE UMA',
    splashSubtitle: 'NOVA MARCA',
    thanksTitle: 'OBRIGADO',
    thanksSubtitle: 'PELA COLABORAÇÃO!',
    adminPin: '1234',
  },
}
