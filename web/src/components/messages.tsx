import { useParams } from "react-router-dom";
import { Message } from "./message";
import { getRoomMessages } from "../http/get-room-messages";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMessagesWebSockets } from "../hooks/use-messages-web-sockets";

export function Messages() {
  const { roomId } = useParams()

  if (!roomId) {
    throw new Error('Messages components must be used within room page')
  }

  const { data } = useSuspenseQuery({
    queryKey: ['messages', roomId],
    queryFn: () => getRoomMessages({ roomId }),
  })

  useMessagesWebSockets({ roomId })

  // Na aula o .sort() era chamado direto em data.messages, o que altera o
  // array guardado no cache do React Query. Aqui a ordenação é feita numa cópia.
  const sortedMessages = [...data.messages].sort((a, b) => {
    return b.amountOfReactions - a.amountOfReactions
  })

  if (sortedMessages.length === 0) {
    return (
      <p className="px-3 text-sm text-zinc-500">
        Nenhuma pergunta ainda. Seja o primeiro a perguntar!
      </p>
    )
  }

  return (
    <ol className="list-decimal list-outside px-3 space-y-8">
      {sortedMessages.map(message => {
        return (
          <Message 
            key={message.id}
            id={message.id}
            text={message.text}
            amountOfReactions={message.amountOfReactions} 
            answered={message.answered} 
          />
        )
      })}
    </ol>
  )
}
