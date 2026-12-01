declare module '@vercel/analytics/next' {
  import type { ComponentType } from 'react'

  export interface PageViewEvent {
    type: 'pageview'
    url: string
  }

  export interface CustomEvent {
    type: 'event'
    url: string
  }

  export type BeforeSendEvent = PageViewEvent | CustomEvent
  export type Mode = 'auto' | 'development' | 'production'
  export type BeforeSend = (event: BeforeSendEvent) => BeforeSendEvent | null

  export interface AnalyticsProps {
    beforeSend?: BeforeSend
    debug?: boolean
    mode?: Mode
    scriptSrc?: string
    endpoint?: string
    dsn?: string
  }

  export const Analytics: ComponentType<AnalyticsProps>
}
