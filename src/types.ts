export type Group = {
  id: string
  name: string
  url: string
  createdAt: number
  lastSharedAt?: number | null
}

export type ShareStatus = 'pending' | 'opened' | 'done' | 'skipped'

export type ShareItem = {
  group: Group
  status: ShareStatus
}
