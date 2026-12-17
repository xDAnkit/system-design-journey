export type SocketStatus = 'closed' | 'connecting' | 'open'

/**
 * TODO: wire a socket client when a realtime feature lands.
 * Pages never open a socket directly.
 */
export function getSocketStatus(): SocketStatus {
  return 'closed'
}
