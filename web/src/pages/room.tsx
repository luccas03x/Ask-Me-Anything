import { useParams } from "react-router-dom"
import { Share2 } from "lucide-react"
import { toast } from "sonner"

import amaLogo from '../assets/ama-logo.svg'
import { Messages } from "../components/messages"
import { Suspense } from "react"
import { CreateMessageForm } from "../components/create-message-form"

export function Room() {
  const { roomId } = useParams()

  async function handleShareRoom() {
    const url = window.location.href.toString()

    // Na aula o canShare() era chamado sem argumentos (sempre dá false em
    // alguns navegadores) e o erro de quem fecha a janela de compartilhar não era tratado.
    if (navigator.share !== undefined && navigator.canShare?.({ url })) {
      try {
        await navigator.share({ url })
      } catch {
        // a pessoa cancelou o compartilhamento
      }

      return
    }

    try {
      await navigator.clipboard.writeText(url)

      toast.info('O link da sala foi copiado para área de transferência!')
    } catch {
      toast.error('Não foi possível copiar o link da sala.')
    }
  }

  return (
    <div className="mx-auto max-w-[640px] flex flex-col gap-6 py-10 px-4">
      <div className="flex items-center gap-3 px-3">
        <img src={amaLogo} alt="AMA" className="h-5" />

        <span className="text-sm text-zinc-500 truncate">
          Código da sala: <span className="text-zinc-300">{roomId}</span>
        </span>

        <button 
          type="button" 
          onClick={handleShareRoom}
          className="ml-auto bg-zinc-800 text-zinc-300 px-3 py-1.5 gap-1.5 flex items-center rounded-lg font-medium text-sm transition-colors hover:bg-zinc-700 shrink-0"
        >
          Compartilhar
          <Share2 className="size-4" />
        </button>
      </div>

      <div className="h-px w-full bg-zinc-900" />

      <CreateMessageForm />

      <Suspense fallback={<p className="px-3 text-sm text-zinc-500">Carregando...</p>}>
        <Messages />
      </Suspense>
    </div>
  )
}
