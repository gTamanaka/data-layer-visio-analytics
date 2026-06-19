type Environment = 'development' | 'rc' | 'production'

const mode = import.meta.env.MODE as Environment

const configs: Record<
  Environment,
  {
    apiBaseUrl: string
    features: { devTools: boolean }
    simulatedDate: string | null
  }
> = {
  development: {
    apiBaseUrl: 'https://admin.visio.dev.br/api',
    features: { devTools: true },
    simulatedDate: null,
  },
  rc: {
    apiBaseUrl: 'https://admin.visio.dev.br/api',
    features: { devTools: true },
    simulatedDate: null,
  },
  production: {
    apiBaseUrl: 'https://admin.visio.ai/api',
    features: { devTools: false },
    simulatedDate: null,
  },
}

export const env = configs[mode] ?? configs.development
