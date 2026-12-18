import { isDemo, request } from "../lib/api"
import { demoGetRoomMessages } from "../demo/demo-store"

interface GetRoomMessagesRequest {
  roomId: string
}

export interface GetRoomMessagesResponse {
  messages: {
    id: string;
    text: string;
    amountOfReactions: number;
    answered: boolean;
  }[]
}

export async function getRoomMessages({ roomId }: GetRoomMessagesRequest): Promise<GetRoomMessagesResponse> {
  let data: Array<{
    id: string
    room_id: string
    message: string
    reaction_count: number
    answered: boolean
  }>

  if (isDemo) {
    data = await demoGetRoomMessages(roomId)
  } else {
    const response = await request(`/rooms/${roomId}/messages`)
    data = await response.json()
  }

  return {
    messages: data.map(item => {
      return {
        id: item.id,
        text: item.message,
        amountOfReactions: item.reaction_count,
        answered: item.answered,
      }
    })
  }
}
