import { isDemo, request } from "../lib/api"
import { demoChangeReaction } from "../demo/demo-store"

interface CreateMessageReactionRequest {
  roomId: string
  messageId: string
}

export async function createMessageReaction({ messageId, roomId }: CreateMessageReactionRequest) {
  if (isDemo) {
    await demoChangeReaction(roomId, messageId, 1)
    return
  }

  await request(`/rooms/${roomId}/messages/${messageId}/react`, {
    method: 'PATCH',
  })
}
