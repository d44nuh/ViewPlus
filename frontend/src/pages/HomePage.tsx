import { useEffect, useState } from 'react'
import { CircleStackIcon, ServerIcon } from '@heroicons/react/24/outline'
import { Badge } from '../components/atoms/Badge'
import { Spinner } from '../components/atoms/Spinner'
import { Alert } from '../components/molecules/Alert'
import { PageHeader } from '../components/molecules/PageHeader'
import { PageContainer } from '../components/templates/PageContainer'
import { errorStatus } from '../conf/Api'
import { getHealth } from '../features/status/services/health.service'
import type { Health } from '../features/status/types'

// Base: confirms that the frontend reaches the backend
export function HomePage() {
  const [health, setHealth] = useState<Health | null>(null)
  const [failure, setFailure] = useState<string | null>(null)

  useEffect(() => {
    let ignoreResult = false

    async function loadHealth() {
      try {
        const data = await getHealth()
        if (!ignoreResult) setHealth(data)
      } catch (error) {
        if (ignoreResult) return
        // 500 = the server answers but cannot reach the database
        setFailure(
          errorStatus(error) === 500
            ? 'The server responds, but it could not connect to the database. Check the DB_ values in the backend .env file.'
            : 'The server is not responding. Start it with npm run dev inside backend/.',
        )
      }
    }

    void loadHealth()
    return () => {
      ignoreResult = true
    }
  }, [])

  return (
    <PageContainer narrow>
      <PageHeader
        title="Service status"
        subtitle="ViewPlus sells movie tickets online. This page checks that the server and the database respond."
      />
      {failure && <Alert kind="error">{failure}</Alert>}
      {!failure && !health && <Spinner label="Checking the server…" />}
      {health && (
        <ul className="divide-y divide-outline-variant rounded-md border border-outline-variant bg-surface">
          <li className="flex items-center justify-between gap-4 p-5">
            <span className="flex items-center gap-3 text-body-lg">
              <ServerIcon className="h-5 w-5 text-on-surface-muted" />
              Server
            </span>
            <Badge tone="success">{health.services.server}</Badge>
          </li>
          <li className="flex items-center justify-between gap-4 p-5">
            <span className="flex items-center gap-3 text-body-lg">
              <CircleStackIcon className="h-5 w-5 text-on-surface-muted" />
              Database
            </span>
            <Badge tone="success">{health.services.database}</Badge>
          </li>
        </ul>
      )}
    </PageContainer>
  )
}
