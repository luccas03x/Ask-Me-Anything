import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

// Botão laranja dos formulários. Fica desabilitado enquanto a action roda,
// para não criar a mesma sala ou pergunta duas vezes com cliques repetidos.
export function SubmitButton({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus()

  return (
    <button 
      type="submit" 
      disabled={pending}
      className="bg-orange-400 text-orange-950 px-3 py-1.5 gap-1.5 flex items-center rounded-lg font-medium text-sm transition-colors hover:bg-orange-500 disabled:opacity-60 disabled:cursor-wait shrink-0"
    >
      {children}
      <ArrowRight className="size-4" />
    </button>
  )
}
