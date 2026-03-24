import { RouterProvider } from 'react-router-dom'
import { AppProviders } from '@/app/AppProviders'
import { ErrorBoundary } from '@/app/ErrorBoundary'
import { appRouter } from '@/routes/router'

export default function App() {
  return (
    <AppProviders>
      <ErrorBoundary>
        <RouterProvider router={appRouter} />
      </ErrorBoundary>
    </AppProviders>
  )
}

