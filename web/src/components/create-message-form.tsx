import { useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { createMessage } from "../http/create-message";
import { toast } from "sonner";
import { applyWebhookMessage } from "../hooks/use-messages-web-sockets";
import { SubmitButton } from "./submit-button";

export function CreateMessageForm() {
  const { roomId } = useParams()
  const queryClient = useQueryClient()

  if (!roomId) {
    throw new Error('Messages components must be used within room page')
  }

  async function createMessageAction(data: FormData) {
    const message = data.get('message')?.toString().trim()

    if (!message || !roomId) {
      return
    }

    try {
      const { messageId } = await createMessage({ message, roomId })

      // Mostra a pergunta na hora, mesmo que o WebSocket esteja desconectado
      applyWebhookMessage(queryClient, roomId, {
        kind: 'message_created',
        value: { id: messageId, message },
      })
    } catch {
      toast.error('Falha ao enviar pergunta, tente novamente!')
    }
  }

  return (
    <form 
      action={createMessageAction}
      className="flex items-center gap-2 bg-zinc-900 p-2 rounded-xl border border-zinc-800 ring-orange-400 ring-offset-2 ring-offset-zinc-950 focus-within:ring-1"
    >
      <input 
        type="text" 
        name="message"
        placeholder="Qual a sua pergunta?"
        autoComplete="off"
        maxLength={255}
        className="flex-1 min-w-0 text-sm bg-transparent mx-2 outline-none text-zinc-100 placeholder:text-zinc-500"
        required
      />

      <SubmitButton>Criar pergunta</SubmitButton>
    </form>
  )
}
