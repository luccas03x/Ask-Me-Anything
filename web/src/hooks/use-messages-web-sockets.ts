import { useQueryClient, type QueryClient } from "@tanstack/react-query"
import { useEffect } from "react"
import type { GetRoomMessagesResponse } from "../http/get-room-messages"
import type { WebhookMessage } from "../lib/webhook-message"
import { getWebSocketUrl, isDemo } from "../lib/api"
import { subscribe } from "../demo/demo-store"

interface useMessagesWebSocketsParams {
  roomId: string
}

// Atualiza o cache do React Query com o evento recebido do servidor
export function applyWebhookMessage(queryClient: QueryClient, roomId: string, data: WebhookMessage) {
  switch(data.kind) {
    case 'message_created':
      queryClient.setQueryData<GetRoomMessagesResponse>(['messages', roomId], state => {
        // Evita pergunta duplicada (quem enviou já adiciona a própria pergunta na tela)
        if (state?.messages.some(item => item.id === data.value.id)) {
          return state
        }

        return {
          messages: [
            ...(state?.messages ?? []),
            {
              id: data.value.id,
              text: data.value.message,
              amountOfReactions: 0,
              answered: false,
            }
          ],
        }
      })

      break;
    case 'message_answered':
      queryClient.setQueryData<GetRoomMessagesResponse>(['messages', roomId], state => {
        if (!state) {
          return undefined
        }

        return {
          messages: state.messages.map(item => {
            if (item.id === data.value.id) {
              return { ...item, answered: true }
            }

            return item
          }),
        }
      })

      break;
    case 'message_reaction_increased':
    case 'message_reaction_decreased':
      queryClient.setQueryData<GetRoomMessagesResponse>(['messages', roomId], state => {
        if (!state) {
          return undefined
        }

        return {
          messages: state.messages.map(item => {
            if (item.id === data.value.id) {
              return { ...item, amountOfReactions: data.value.count }
            }

            return item
          }),
        }
      })

      break;
  }
}

export function useMessagesWebSockets({
  roomId,
}: useMessagesWebSocketsParams) {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (isDemo) {
      return subscribe(roomId, data => applyWebhookMessage(queryClient, roomId, data))
    }

    let ws: WebSocket
    let reconnectTimeout: ReturnType<typeof setTimeout>
    let stopped = false

    function connect() {
      ws = new WebSocket(getWebSocketUrl(roomId))

      ws.onopen = () => {
        console.log('Websocket connected!')
      }

      ws.onclose = () => {
        console.log('Websocket connection closed!')

        // Se a conexão cair (servidor reiniciou, rede caiu...), tenta de novo
        // e busca as perguntas outra vez para não perder o que mudou nesse meio tempo.
        if (!stopped) {
          reconnectTimeout = setTimeout(() => {
            connect()
            queryClient.invalidateQueries({ queryKey: ['messages', roomId] })
          }, 3000)
        }
      }

      ws.onmessage = (event) => {
        const data: WebhookMessage = JSON.parse(event.data)

        applyWebhookMessage(queryClient, roomId, data)
      }
    }

    connect()

    return () => {
      stopped = true
      clearTimeout(reconnectTimeout)
      ws.close()
    }
  }, [roomId, queryClient])
}
