import { Toaster } from 'sonner'
import { createBrowserRouter, createHashRouter, RouterProvider } from 'react-router-dom'
import { CreateRoom } from './pages/create-room'
import { Room } from './pages/room'
import { RoomError } from './pages/room-error'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './lib/react-query'
import { isDemo } from './lib/api'

// O GitHub Pages não sabe redirecionar /room/:roomId para o index.html,
// então a versão de demonstração usa rotas com # (ex.: /#/room/123).
const createRouter = isDemo ? createHashRouter : createBrowserRouter

const router = createRouter([
  {
    path: '/',
    element: <CreateRoom />
  },
  {
    path: '/room/:roomId',
    element: <Room />,
    errorElement: <RoomError />,
  }
])

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster invert richColors />
    </QueryClientProvider>
  )
}
