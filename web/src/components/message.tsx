import { ArrowUp } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { createMessageReaction } from "../http/create-message-reaction";
import { toast } from "sonner";
import { removeMessageReaction } from "../http/remove-message-reaction";
import { hasReactedTo, saveReaction } from "../lib/reactions";

interface MessageProps {
  id: string
  text: string
  amountOfReactions: number
  answered?: boolean
}

export function Message({ 
  id: messageId, 
  text, 
  amountOfReactions, 
  answered = false,
}: MessageProps) {
  const { roomId } = useParams()
  const [hasReacted, setHasReacted] = useState(() => roomId ? hasReactedTo(roomId, messageId) : false)
  const [isPending, setIsPending] = useState(false)

  if (!roomId) {
    throw new Error('Messages components must be used within room page')
  }

  async function createMessageReactionAction() {
    if (!roomId || isPending) {
      return
    }

    setIsPending(true)

    try {
      await createMessageReaction({ messageId, roomId })

      // Na aula o setHasReacted ficava fora do try e marcava como curtido
      // mesmo quando a requisição falhava.
      setHasReacted(true)
      saveReaction(roomId, messageId, true)
    } catch {
      toast.error('Falha ao reagir mensagem, tente novamente!')
    } finally {
      setIsPending(false)
    }
  }

  async function removeMessageReactionAction() {
    if (!roomId || isPending) {
      return
    }

    setIsPending(true)

    try {
      await removeMessageReaction({ messageId, roomId })

      setHasReacted(false)
      saveReaction(roomId, messageId, false)
    } catch {
      toast.error('Falha ao remover reação, tente novamente!')
    } finally {
      setIsPending(false)
    }
  }

  return (
    <li data-answered={answered} className="ml-4 leading-relaxed text-zinc-100 break-words data-[answered=true]:opacity-50 data-[answered=true]:pointer-events-none">
      {text}

      {hasReacted ? (
        <button 
          type="button" 
          onClick={removeMessageReactionAction} 
          disabled={isPending}
          className="mt-3 flex items-center gap-2 text-orange-400 text-sm font-medium hover:text-orange-500"
        >
          <ArrowUp className="size-4" />
          Curtir pergunta ({amountOfReactions})
        </button>
      ) : (
        <button 
          type="button" 
          onClick={createMessageReactionAction} 
          disabled={isPending}
          className="mt-3 flex items-center gap-2 text-zinc-400 text-sm font-medium hover:text-zinc-300"
        >
          <ArrowUp className="size-4" />
          Curtir pergunta ({amountOfReactions})
        </button>
      )}
    </li>
  )
}
