import { Link, useRouteError } from "react-router-dom"
import { ArrowLeft } from "lucide-react"

import amaLogo from '../assets/ama-logo.svg'
import { ApiError } from "../lib/api"

// Na aula, abrir uma sala que não existe (ou com o servidor desligado) deixava
// a tela toda em branco, porque o erro da busca das perguntas não era tratado.
export function RoomError() {
  const error = useRouteError()
  const notFound = error instanceof ApiError && (error.status === 404 || error.status === 400)

  return (
    <main className="h-screen flex items-center justify-center px-4">
      <div className="max-w-[450px] flex flex-col items-center gap-6 text-center">
        <img src={amaLogo} alt="AMA" className="h-10" />

        <p className="leading-relaxed text-zinc-300">
          {notFound
            ? 'Essa sala não existe. Confira o link ou crie uma sala nova.'
            : 'Não foi possível carregar a sala. Verifique se o servidor está rodando e tente de novo.'}
        </p>

        <Link
          to="/"
          className="bg-zinc-800 text-zinc-300 px-3 py-1.5 gap-1.5 flex items-center rounded-lg font-medium text-sm transition-colors hover:bg-zinc-700"
        >
          <ArrowLeft className="size-4" />
          Voltar para o início
        </Link>
      </div>
    </main>
  )
}
