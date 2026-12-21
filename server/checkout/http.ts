import type { IncomingMessage, ServerResponse } from 'node:http'

export type ApiRequest = IncomingMessage & { body?: unknown }
export type ApiResponse = ServerResponse

export class ApiError extends Error {
  readonly statusCode: number

  constructor(message: string, statusCode: number) {
    super(message)
    this.statusCode = statusCode
  }
}

export function applyCors(req: ApiRequest, res: ApiResponse): boolean {
  const origin = req.headers.origin
  const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  if (!origin) return true
  if (!allowedOrigins.includes(origin)) return false

  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Vary', 'Origin')
  return true
}

export function sendJson(
  res: ApiResponse,
  statusCode: number,
  payload: Record<string, unknown>,
): void {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(payload))
}

export async function readJsonBody(req: ApiRequest): Promise<Record<string, unknown>> {
  const body = req.body
  if (typeof body === 'string') return parseJson(body)
  if (body && typeof body === 'object' && !Array.isArray(body)) {
    return body as Record<string, unknown>
  }

  let rawBody = ''
  for await (const chunk of req) {
    rawBody += typeof chunk === 'string' ? chunk : chunk.toString('utf8')
    if (rawBody.length > 32_000) {
      throw new ApiError('Request body is too large.', 413)
    }
  }
  return parseJson(rawBody)
}

function parseJson(value: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(value)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>
    }
  } catch {
    throw new ApiError('Request body must be valid JSON.', 400)
  }
  throw new ApiError('Request body must be a JSON object.', 400)
}

export function handleOptions(req: ApiRequest, res: ApiResponse): boolean {
  if (req.method !== 'OPTIONS') return false
  res.writeHead(204)
  res.end()
  return true
}

export function sendApiError(res: ApiResponse, error: unknown): void {
  if (error instanceof ApiError) {
    sendJson(res, error.statusCode, { error: error.message })
    return
  }

  console.error('Checkout API request failed.', error)
  sendJson(res, 500, { error: 'The request could not be completed. Please try again.' })
}
