export interface ProcessFisicoDto {
  session_id: string
  rad_open: string
  canal: string
  has_attachment: boolean
  attachment_type: string
  processing_data: {
    raw_text: string
    historical_consumption_from_images: Array<any>
    nic: number
    customer_name: string
    customer_id: string
    address: string
    claim_date: string
    contact_email: string
    contact_phone: string
    claim_radicado_pqr: string
    claim_category: string
    claim_summary: string
    company_consecutive_id: any
    company_claim_id: any
    is_claim_valid: boolean
    invalidation_reason: any
    decision: string
    decision_justification: string
    generated_response_text: any
    is_compliant: boolean
    compliance_details: any
    extraction_metadata: {
      method_used: string
      execution_time: number
      quality: string
      completeness_score: number
      cache_hit: boolean
    }
    extracted_text: string
    rad_open: string
    detected_company: string
    detection_confidence: number
    detection_method: string
    detection_details: string
    pdf_bytes_info: {
      size: number
      type: string
      available: boolean
    }
    canal: string
    company: string
    metadata: {
      input_type: string
      canal: string
      rad_open: string
      data_source: string
      timestamp: number
      pdf_filename: string
      detected_company: string
      detection_confidence: number
      claim_category: string
      extracted_text: string
      nic: number
      customer_name: string
      claim_date: string
      claim_summary: string
    }
    session_id: string
    execution_id: string
    structured_output_str: string
    extraction_data: {
      nic: number
      nombre_usuario: string
      direccion: string
      email: string
      fecha_reclamo: string
      numero_reclamo: string
      consumo_historico: Array<any>
    }
    pqr_data_str: string
    classification_result: {
      document_type: string
      confidence: number
      classification_successful: boolean
      error_message: string
    }
    decision_result: {
      decision: string
      decision_justification: string
      rule_engine_used: boolean
      confidence: number
      rules_evaluated: number
      execution_time: number
      contract_citations: Array<{
        article: string
        title: string
        content: string
        company: string
        relevance_score: number
      }>
      contract_company: string
      contract_query_terms: Array<string>
      tipologia_normativa_used: boolean
      tipologia_decision_policy: any
    }
    contract_citations: Array<{
      article: string
      title: string
      content: string
      company: string
      relevance_score: number
    }>
    contract_company: string
    contract_query_terms: Array<string>
    validation_result_str: string
    validation_status: boolean
    validation_errors: Array<any>
    validation_warnings: Array<any>
    validation_summary: string
    validation_report: {
      validation_id: string
      overall_status: boolean
      total_rules: number
      passed_rules: number
      failed_rules: number
      warnings: number
      errors: number
      summary: {
        message: string
      }
      execution_time: number
      results: Array<any>
    }
    validation_metrics: {
      total_rules: number
      passed_rules: number
      failed_rules: number
      warnings: number
      errors: number
      execution_time: number
    }
    current_consumption: number
    previous_consumption: number
    historical_consumption: Array<number>
    period_labels: Array<string>
    consumption_difference: number
    consumption_source: string
    nro_medidor: string
    debt_info: {
      deudaVencida: number
      deudaNoVencida: number
      totalDeuda: number
    }
    final_output: {
      final_output: any
      output_format: string
      metadata: {
        reason: string
        agent_name: string
        processing_time: number
      }
      status: string
    }
    output_format: string
    status: string
    agent_trace: Array<{
      agent: string
      state: string
      output: {
        nic?: number
        customer_name?: string
        address?: string
        claim_date?: string
        claim_radicado_pqr?: string
        claim_category?: string
        claim_subcategory: any
        classification_confidence: any
        decision?: string
        decision_justification?: string
        is_claim_valid?: boolean
        invalidation_reason: any
        contract_citations?: Array<{
          article: string
          title: string
          content: string
          company: string
          relevance_score: number
        }>
        validation_status?: boolean
        validation_errors?: Array<any>
        validation_warnings?: Array<any>
        response_generated?: boolean
        response_preview: any
        template_used: any
        output_formats?: Array<any>
        output_file: any
        keys?: Array<string>
      }
    }>
    claim_subcategory: string
    checklist: Array<string>
    keywords: Array<string>
  }
  welcome_message: string
  chat_enabled: boolean
  state: string
  checklist: Array<string>
  processing_time: number
}
