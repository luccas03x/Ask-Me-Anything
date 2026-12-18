// Guarda no navegador quais perguntas a pessoa já curtiu em cada sala.
// Na aula isso ficava só no estado do componente, então ao recarregar a página
// o botão voltava para "não curtido" e dava para curtir a mesma pergunta de novo.
function key(roomId: string) {
  return `ama:reactions:${roomId}`
}

function read(roomId: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key(roomId)) ?? '[]')
  } catch {
    return []
  }
}

export function hasReactedTo(roomId: string, messageId: string) {
  return read(roomId).includes(messageId)
}

export function saveReaction(roomId: string, messageId: string, reacted: boolean) {
  const ids = new Set(read(roomId))

  if (reacted) {
    ids.add(messageId)
  } else {
    ids.delete(messageId)
  }

  try {
    localStorage.setItem(key(roomId), JSON.stringify([...ids]))
  } catch {
    // sem localStorage (aba anônima bloqueada etc.): só não persiste
  }
}
