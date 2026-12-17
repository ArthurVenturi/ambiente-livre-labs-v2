export interface Conference {
  id: string
  name: string
  initials: string
  logo?: string       // optional, falls back to initials
  edition: string
}

export interface Talk {
  slug: string
  title: string
  description?: string
  speaker: string
  category: string
  date?: string
  pdf: string
  conference: Conference
}