const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? ''
const isVercelHost = window.location.hostname.endsWith('.vercel.app')

export const checkoutApiBaseUrl =
  configuredApiBaseUrl || (isVercelHost ? window.location.origin : '')
export const hasCheckoutBuildConfig = Boolean(checkoutApiBaseUrl)
