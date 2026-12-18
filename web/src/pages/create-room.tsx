import { toast } from 'sonner'
import { Link, useNavigate } from 'react-router-dom'

import amaLogo from '../assets/ama-logo.svg'
import { createRoom } from '../http/create-room'
import { SubmitButton } from '../components/submit-button'
import { isDemo } from '../lib/api'
import { EXAMPLE_ROOM_ID } from '../demo/demo-store'

export function CreateRoom() {
  const navigate = useNavigate()

  async function handleCreateRoom(data: FormData) {
    const theme = data.get('theme')?.toString().trim()

    if (!theme) {
      return
    }

    try {
      const { roomId } = await createRoom({ theme })

      navigate(`/room/${roomId}`)
    } catch {
      toast.error('Falha ao criar sala!')
    }
  }

  return (
    <main className="h-screen flex items-center justify-center px-4">
      <div className="max-w-[450px] flex flex-col gap-6">
        <img src={amaLogo} alt="AMA" className="h-10" />

        <p className="leading-relaxed text-zinc-300 text-center">
          Crie uma sala pública de AMA (Ask me anything) e priorize as perguntas mais importantes para a comunidade.
        </p>

        <form 
          action={handleCreateRoom}
          className="flex items-center gap-2 bg-zinc-900 p-2 rounded-xl border border-zinc-800 ring-orange-400 ring-offset-2 ring-offset-zinc-950 focus-within:ring-1"
        >
          <input 
            type="text" 
            name="theme"
            placeholder="Nome da sala"
            autoComplete="off"
            maxLength={255}
            className="flex-1 min-w-0 text-sm bg-transparent mx-2 outline-none text-zinc-100 placeholder:text-zinc-500"
            required
          />

          <SubmitButton>Criar sala</SubmitButton>
        </form>

        {isDemo && (
          <p className="text-xs leading-relaxed text-zinc-500 text-center">
            Versão de demonstração: as salas e perguntas ficam salvas só no seu navegador.
            Abra a mesma sala em duas abas para ver as perguntas chegando em tempo real, ou{' '}
            <Link to={`/room/${EXAMPLE_ROOM_ID}`} className="text-orange-400 hover:text-orange-500">
              veja uma sala de exemplo
            </Link>.
          </p>
        )}
      </div>
    </main>
  )
}
