export interface AgenteDPResponse {
  payload: Payload;
  estado: string;
  rad_open: string;
}

export interface Payload {
  rad_open: string
  estado: string
  address: string
  agent_name: string
  contact_phone: string
  company_info: any
  nic: number
  checklist: any[]
  contact_email: string
  extraction_metadata: any[]
  processed_at: string
  state: string
  metrics: any[]
  customer_name: string
  detected_company: string
  claim_summary: string
}
