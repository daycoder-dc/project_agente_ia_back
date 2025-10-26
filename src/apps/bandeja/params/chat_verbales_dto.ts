export interface ChatVerbalesDto {
  response: string
  intention: string
  confidence: number
  session_id: string
  processing_time: number
  agents_executed: Array<any>
  changes_made: Record<string, any>
}
