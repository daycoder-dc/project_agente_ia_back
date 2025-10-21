export type AgenteChatPqrQueryResponse = {
  response: string
  intention: string
  confidence: number
  agents_executed: Array<string>
  processing_data: {
    rad_open: string
    query_type: string
    agent_capabilities: {
      ExtractorAgent: Array<string>
      ClassifierAgent: Array<string>
      DecisionAgent: Array<string>
      ValidationAgent: Array<string>
      ResponderAgent: Array<string>
      WebServices: Array<string>
    }
  }
  session_id: string
  processing_time: number
  status: string
}
