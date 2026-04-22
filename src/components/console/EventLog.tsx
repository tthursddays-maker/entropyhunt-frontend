import React from 'react'
import type { LogEvent } from '@/types/console'
import styles from '@/styles/console.module.css'

interface EventLogProps {
  events: LogEvent[]
}

const typeClassMap: Record<LogEvent['type'], string> = {
  bft: styles.logBft,
  ok: styles.logOk,
  err: styles.logErr,
  warn: styles.logWarn,
  info: styles.logInfo,
}

const EventLog: React.FC<EventLogProps> = ({ events }) => {
  return (
    <div className={`${styles.sideBlock} ${styles.sideBlockFlex}`}>
      <div className={styles.sideHead}>
        Event Log
        <span className={styles.sideHeadMeta}>{events.length} entries</span>
      </div>
      <div className={styles.sideBody}>
        {events.length === 0 ? (
          <div className={styles.emptyState}>No events yet</div>
        ) : (
          events.map((event, index) => (
            <div key={`${event.t}-${index}`} className={styles.logLine}>
              <span className={`${styles.logType} ${typeClassMap[event.type] || styles.logInfo}`}>
                {event.type}
              </span>
              <span className={styles.logTime}>t={event.t}s</span>
              <span className={styles.logMsg}>{event.msg}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default React.memo(EventLog)
