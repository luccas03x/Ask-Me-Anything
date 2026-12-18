import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // As atualizações chegam pelo WebSocket, então não precisa
      // buscar tudo de novo toda vez que a janela ganha foco.
      refetchOnWindowFocus: false,
      // Sala inexistente não adianta tentar de novo
      retry: false,
    },
  },
});
