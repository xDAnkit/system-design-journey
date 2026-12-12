export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? '',
  socketUrl: import.meta.env.VITE_SOCKET_URL ?? '',
  appEnv: import.meta.env.VITE_APP_ENV ?? 'local',
}
