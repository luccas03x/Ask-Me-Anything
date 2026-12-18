import { isDemo, request } from "../lib/api"
import { demoChangeReaction } from "../demo/demo-store"

interface RemoveMessageReactionRequest {
  roomId: string
  messageId: string
}

export async function removeMessageReaction({ messageId, roomId }: RemoveMessageReactionRequest) {
  if (isDemo) {
    await demoChangeReaction(roomId, messageId, -1)
    return
  }

  await request(`/rooms/${roomId}/messages/${messageId}/react`, {
    method: 'DELETE',
  })
}
