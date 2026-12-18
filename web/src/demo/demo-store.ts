import { ApiError } from '../lib/api'
import type { WebhookMessage } from '../lib/webhook-message'

// Versão "sem servidor" da API, usada no GitHub Pages.
// Faz o mesmo papel do servidor em Go: guarda salas e perguntas (aqui no
// localStorage) e avisa quem está na sala quando algo muda (aqui com um
// BroadcastChannel, que funciona entre abas do mesmo navegador, no lugar do WebSocket).

interface DemoMessage {
  id: string
  message: string
  reaction_count: number
  answered: boolean
}

interface DemoRoom {
  theme: string
  messages: DemoMessage[]
}

type Store = Record<string, DemoRoom>

const STORAGE_KEY = 'ama:demo'
export const EXAMPLE_ROOM_ID = '8f3c2a1e-5b7d-4c9e-a2f1-0d6e4b3a7c59'

const exampleRoom: DemoRoom = {
  theme: 'AMA de Go + React',
  messages: [
    { id: 'c1a7e2f0-1d3b-4e5a-9c8d-1a2b3c4d5e01', message: 'Por que usar Go no back-end em vez de Node.js?', reaction_count: 12, answered: false },
    { id: 'c1a7e2f0-1d3b-4e5a-9c8d-1a2b3c4d5e02', message: 'Qual a vantagem de usar o sqlc em vez de um ORM?', reaction_count: 8, answered: false },
    { id: 'c1a7e2f0-1d3b-4e5a-9c8d-1a2b3c4d5e03', message: 'O que muda no React 19 com as actions nos formulários?', reaction_count: 5, answered: false },
    { id: 'c1a7e2f0-1d3b-4e5a-9c8d-1a2b3c4d5e04', message: 'WebSocket ou Server-Sent Events para atualizar a tela em tempo real?', reaction_count: 3, answered: false },
    { id: 'c1a7e2f0-1d3b-4e5a-9c8d-1a2b3c4d5e05', message: 'Como vocês organizam as pastas de um projeto em Go?', reaction_count: 2, answered: true },
  ],
}

function load(): Store {
  let store: Store = {}

  try {
    store = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
  } catch {
    store = {}
  }

  if (!store[EXAMPLE_ROOM_ID]) {
    store[EXAMPLE_ROOM_ID] = structuredClone(exampleRoom)
  }

  return store
}

function save(store: Store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    // sem localStorage: os dados duram só enquanto a página estiver aberta
  }
}

function getRoom(store: Store, roomId: string) {
  const room = store[roomId]

  if (!room) {
    throw new ApiError(404, 'room not found')
  }

  return room
}

function getMessage(room: DemoRoom, messageId: string) {
  const message = room.messages.find(item => item.id === messageId)

  if (!message) {
    throw new ApiError(404, 'message not found')
  }

  return message
}

function newId() {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`
}

// Pequeno atraso para imitar uma chamada de rede
function delay() {
  return new Promise(resolve => setTimeout(resolve, 150))
}

// --- "tempo real" ---------------------------------------------------------

type Listener = (data: WebhookMessage) => void

const listeners = new Map<string, Set<Listener>>()
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('ama-demo') : null

function dispatch(roomId: string, data: WebhookMessage) {
  listeners.get(roomId)?.forEach(listener => listener(data))
}

channel?.addEventListener('message', (event: MessageEvent<{ roomId: string, data: WebhookMessage }>) => {
  dispatch(event.data.roomId, event.data.data)
})

function notify(roomId: string, data: WebhookMessage) {
  dispatch(roomId, data)
  channel?.postMessage({ roomId, data })
}

export function subscribe(roomId: string, listener: Listener) {
  if (!listeners.has(roomId)) {
    listeners.set(roomId, new Set())
  }

  listeners.get(roomId)!.add(listener)

  return () => {
    listeners.get(roomId)?.delete(listener)
  }
}

// --- "rotas" ----------------------------------------------------------------

export async function demoCreateRoom(theme: string) {
  await delay()

  const store = load()
  const id = newId()

  store[id] = { theme, messages: [] }
  save(store)

  return { id }
}

export async function demoGetRoomMessages(roomId: string) {
  await delay()

  return getRoom(load(), roomId).messages.map(message => ({ ...message, room_id: roomId }))
}

export async function demoCreateMessage(roomId: string, text: string) {
  await delay()

  const store = load()
  const room = getRoom(store, roomId)
  const id = newId()

  room.messages.push({ id, message: text, reaction_count: 0, answered: false })
  save(store)

  notify(roomId, { kind: 'message_created', value: { id, message: text } })

  return { id }
}

export async function demoChangeReaction(roomId: string, messageId: string, amount: 1 | -1) {
  await delay()

  const store = load()
  const message = getMessage(getRoom(store, roomId), messageId)

  message.reaction_count = Math.max(message.reaction_count + amount, 0)
  save(store)

  notify(roomId, {
    kind: amount > 0 ? 'message_reaction_increased' : 'message_reaction_decreased',
    value: { id: messageId, count: message.reaction_count },
  })

  return { count: message.reaction_count }
}
