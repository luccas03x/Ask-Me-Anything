import { isDemo, request } from "../lib/api"
import { demoCreateMessage } from "../demo/demo-store"

interface CreateMessageRequest {
  roomId: string
  message: string
}

export async function createMessage({ roomId, message }: CreateMessageRequest) {
  if (isDemo) {
    const { id } = await demoCreateMessage(roomId, message)
    return { messageId: id }
  }

  const response = await request(`/rooms/${roomId}/messages`, {
    method: 'POST',
    body: JSON.stringify({
      message,
    })
  })

  const data: { id: string } = await response.json()

  return { messageId: data.id }
}
