export interface TrackerStep {
  id: string
  label: string
  done: boolean
}

export interface OrderTrackerProps {
  steps: TrackerStep[]
  label: string
  progressLabel: string
}
