// Endereço da API em Go, vindo do arquivo .env (VITE_APP_API_URL).
const apiUrl = import.meta.env.VITE_APP_API_URL?.replace(/\/$/, '')

// Sem API configurada (ou no build do GitHub Pages) o site roda no modo
// demonstração, com os dados salvos no próprio navegador.
export const isDemo = import.meta.env.MODE === 'pages' || !apiUrl

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

export async function request(path: string, init?: RequestInit) {
  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })

  // Na aula o fetch não checava o status, então um erro 400/404/500 do
  // servidor passava como sucesso e o toast de erro nunca aparecia.
  if (!response.ok) {
    throw new ApiError(response.status, await response.text())
  }

  return response
}

// O WebSocket fica em /subscribe, fora do /api. Na aula o endereço estava
// fixo em ws://localhost:8080 e não seguia o .env.
export function getWebSocketUrl(roomId: string) {
  const url = new URL(apiUrl ?? 'http://localhost:8080')
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  url.pathname = `/subscribe/${roomId}`

  return url.toString()
}
