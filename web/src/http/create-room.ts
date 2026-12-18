import { isDemo, request } from "../lib/api"
import { demoCreateRoom } from "../demo/demo-store"

interface CreateRoomRequest {
  theme: string
}

export async function createRoom({ theme }: CreateRoomRequest) {
  if (isDemo) {
    const { id } = await demoCreateRoom(theme)
    return { roomId: id }
  }

  const response = await request('/rooms', {
    method: 'POST',
    body: JSON.stringify({
      theme,
    })
  })

  const data: { id: string } = await response.json()

  return { roomId: data.id }
}
