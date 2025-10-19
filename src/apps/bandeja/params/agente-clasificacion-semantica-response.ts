
export interface AgenteCSResponse {
  payload: {
    keywords_found: Array<string>
    pqrs_category: string
    strategy_used: string
    required_data: Array<any>
    reasoning: string
    priority: string
    template_name: any
    auto_response: boolean
    category: string
    subcategory: string
    strategy: string,
    source: string
    categoria_principal: string
    claim_category: string
    tipologia_especifica: string
    extracted_text: string
    subcategoria: string
  }
  context: {
    document_context: {
      detection_confidence: number
      nic: number
      rad_open: string
      customer_name: string
      detected_company: string
    }
    pqr_identifiers: {
      nic: number
      rad_open: any
      claim_radicado_pqr: string
      company_claim_id: string
    }
    classification_strategy: string
    claim_category: string
    classification_confidence: number
    claim_subcategory: string
  }
}
