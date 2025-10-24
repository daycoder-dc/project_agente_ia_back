export interface AgenteChatResponse {
  response: string
  intention: string
  confidence: number
  agents_executed: Array<string>
  processing_data: {
    pdf_path: string
    pdf_bytes_info: {
      size: number
      type: string
      available: boolean
    }
    company: string
    document_content: string
    original_filename: string
    pdf_name: string
    metadata: {
      input_type: string
      has_pdf: boolean
      original_filename: string
      timestamp: string
      detected_company: string
      detection_confidence: number
      claim_category: string
      extracted_text: string
      nic: number
      customer_name: string
      claim_date: string
    }
    session_id: string
    run_id: string
    execution_id: string
    claim_radicado_pqr: string
    structured_output_str: string
    raw_text: string
    extracted_text: string
    nic: number
    customer_name: string
    customer_id: string
    address: string
    contact_email: string
    contact_phone: string
    claim_category: string
    claim_summary: string
    claim_date: string
    historical_consumption_from_images: Array<any>
    detected_company: string
    detection_confidence: number
    detection_method: string
    detection_details: string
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
      metadata: {
        categoria_principal: string
        subcategoria: string
        categoria_id: number
        tipologia_id: number
        normativa: string
        requisito: string
        requires_data: Array<string>
        strategy: string
        match_details: {
          scores: {
            concept_similarity: number
            keyword_match: number
            exact_match: number
            name_similarity: number
            company_match: number
          }
          total_score: number
          normalized_score: number
          tipologia_id: number
          categoria_id: number
          nombre: string
        }
        api_calls: number
        api_tokens: number
        empresa: string
        forced_by_keywords: boolean
        estado: string
        agent_name: string
        processed_at: string
      }
      execution_details: {
        mode: string
        strategy_used: string
        confidence_threshold: number
        rds_match_confidence: number
        gemini_calls_saved: number
        forced_by_keywords: boolean
      }
      strategy_results: Array<{
        document_type: string
        confidence: number
        metadata: {
          categoria_principal: string
          subcategoria: string
          categoria_id: number
          tipologia_id: number
          normativa: string
          requisito: string
          requires_data: Array<string>
          strategy: string
          match_details: {
            scores: {
              concept_similarity: number
              keyword_match: number
              exact_match: number
              name_similarity: number
              company_match: number
            }
            total_score: number
            normalized_score: number
            tipologia_id: number
            categoria_id: number
            nombre: string
          }
          api_calls: number
          api_tokens: number
          empresa: string
          forced_by_keywords: boolean
          estado: string
          agent_name: string
          processed_at: string
        }
        success: boolean
      }>
      claim_category: string
      claim_subcategory: string
      classification_confidence: number
      classification_strategy: string
      classifier_version: string
      classification_metadata: {
        categoria_principal: string
        subcategoria: string
        categoria_id: number
        tipologia_id: number
        normativa: string
        requisito: string
        requires_data: Array<string>
        strategy: string
        match_details: {
          scores: {
            concept_similarity: number
            keyword_match: number
            exact_match: number
            name_similarity: number
            company_match: number
          }
          total_score: number
          normalized_score: number
          tipologia_id: number
          categoria_id: number
          nombre: string
        }
        api_calls: number
        api_tokens: number
        empresa: string
        forced_by_keywords: boolean
        estado: string
        agent_name: string
        processed_at: string
      }
    }
    claim_subcategory: string
    classification_confidence: number
    classification_strategy: string
    classifier_version: string
    classification_metadata: {
      categoria_principal: string
      subcategoria: string
      categoria_id: number
      tipologia_id: number
      normativa: string
      requisito: string
      requires_data: Array<string>
      strategy: string
      match_details: {
        scores: {
          concept_similarity: number
          keyword_match: number
          exact_match: number
          name_similarity: number
          company_match: number
        }
        total_score: number
        normalized_score: number
        tipologia_id: number
        categoria_id: number
        nombre: string
      }
      api_calls: number
      api_tokens: number
      empresa: string
      forced_by_keywords: boolean
      estado: string
      agent_name: string
      processed_at: string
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
    }
    decision: string
    decision_justification: string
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
        claim_subcategory?: string
        classification_confidence?: number
        decision?: string
        decision_justification?: string
        is_claim_valid: any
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
        output_file?: string
        keys?: Array<string>
      }
    }>
    user_prompts: Array<any>
  }
  session_id: string
  processing_time: number
  status: string
}
