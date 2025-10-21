export type AgenteProcessPqrResponse = {
  output: {
    pdf_bytes_info: {
      size: number
      type: string
      available: boolean
    }
    pdf_path: any
    company: string
    document_content: string
    original_filename: string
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
    execution_id: string
    structured_output_str: string
    raw_text: string
    extracted_text: string
    nic: number
    customer_name: string
    customer_id: string
    contact_email: string
    contact_phone: string
    claim_category: string
    claim_summary: string
    claim_date: string
    claim_radicado_pqr: string
    historical_consumption_from_images: Array<any>
    detected_company: string
    detection_confidence: number
    detection_method: string
    detection_details: string
    extraction_data: {
      nic: number
      nombre_usuario: string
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
        category: string
        subcategory: string
        keywords_found: Array<string>
        auto_response: boolean
        template_name: any
        required_data: Array<any>
        reasoning: string
        priority: string
        strategy_used: string
        categoria_principal: string
        subcategoria: string
        pqrs_category: string
        strategy: string
      }
      execution_details: {
        mode: string
        strategy_used: string
        total_strategies: number
        successful_strategies: number
        failed_attempts: Array<any>
        best_confidence: number
        rds_refinement_attempted: boolean
        llm_determined_category: string
      }
      strategy_results: Array<{
        document_type: string
        confidence: number
        metadata: {
          strategy: string
          strategy_name?: string
          type_scores?: {
            PQR: number
            INVOICE: number
            RECEIPT: number
            CONTRACT: number
          }
          best_type?: string
          best_score?: number
          type_analyses?: {
            PQR: {
              score: number
              keyword_matches: Array<string>
              pattern_matches: Array<any>
              length_analysis: {
                score: number
                length: number
                min_threshold: number
                max_threshold: number
                in_range: boolean
              }
              keyword_score: number
              pattern_score: number
              length_score: number
              structure_score: number
            }
            INVOICE: {
              score: number
              keyword_matches: Array<string>
              pattern_matches: Array<any>
              length_analysis: {
                score: number
                length: number
                min_threshold: number
                max_threshold: number
                in_range: boolean
              }
              keyword_score: number
              pattern_score: number
              length_score: number
              structure_score: number
            }
            RECEIPT: {
              score: number
              keyword_matches: Array<any>
              pattern_matches: Array<any>
              length_analysis: {
                score: number
                length: number
                min_threshold: number
                max_threshold: number
                in_range: boolean
              }
              keyword_score: number
              pattern_score: number
              length_score: number
              structure_score: number
            }
            CONTRACT: {
              score: number
              keyword_matches: Array<any>
              pattern_matches: Array<any>
              length_analysis: {
                score: number
                length: number
                min_threshold: number
                max_threshold: number
                in_range: boolean
              }
              keyword_score: number
              pattern_score: number
              length_score: number
              structure_score: number
            }
          }
          confidence_level?: string
          explanation?: string
          text_length?: number
          word_count?: number
          language_analysis?: {
            detected_language: string
            confidence: number
            language_scores: {
              spanish: number
              english: number
            }
            word_count: number
          }
          heuristic_analysis?: {
            char_count: number
            digit_count: number
            upper_count: number
            punctuation_count: number
            word_count: number
            avg_word_length: number
            line_count: number
            avg_line_length: number
            has_headers: boolean
            has_numbers: boolean
            has_dates: boolean
            has_currency: boolean
            digit_ratio: number
            upper_ratio: number
            punctuation_ratio: number
          }
          fallback_classification?: boolean
          category?: string
          subcategory?: string
          keywords_found?: Array<string>
          auto_response?: boolean
          template_name: any
          required_data?: Array<any>
          reasoning?: string
          priority?: string
          strategy_used?: string
          categoria_principal?: string
          subcategoria?: string
          pqrs_category?: string
        }
        success: boolean
      }>
      claim_category: string
      claim_subcategory: string
      classification_confidence: number
      classification_strategy: string
      classifier_version: string
      classification_metadata: {
        category: string
        subcategory: string
        keywords_found: Array<string>
        auto_response: boolean
        template_name: any
        required_data: Array<any>
        reasoning: string
        priority: string
        strategy_used: string
        categoria_principal: string
        subcategoria: string
        pqrs_category: string
        strategy: string
      }
    }
    claim_subcategory: string
    classification_confidence: number
    classification_strategy: string
    classifier_version: string
    classification_metadata: {
      category: string
      subcategory: string
      keywords_found: Array<string>
      auto_response: boolean
      template_name: any
      required_data: Array<any>
      reasoning: string
      priority: string
      strategy_used: string
      categoria_principal: string
      subcategoria: string
      pqrs_category: string
      strategy: string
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
    response_result: {
      response_content: string
      response_format: string
      metadata: {
        template_used: string
        processing_time: number
        context_variables: number
        agent_name: string
        ai_enhancement: {
          ai_enhanced: boolean
          template_only: boolean
        }
      }
      validation: {
        is_valid: boolean
        score: number
        errors: Array<string>
        warnings: Array<string>
      }
      template_used: string
      agent_name: string
      processing_time: number
    }
    response_content_info: {
      length: number
      type: string
      preview: string
    }
    response_format: string
    template_used: string
    final_output_info: {
      length: number
      type: string
      preview: string
    }
    output_format: string
    status: string
    agent_trace: Array<{
      agent: string
      state: string
      output: {
        nic?: number
        customer_name?: string
        address: any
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
        template_used?: string
        output_formats?: Array<any>
        output_file: any
        keys?: Array<string>
      }
    }>
  }
  state: string
  checklist: Array<string>
  conversation_id: any
  user_prompts: any
  requires_user_input: boolean
  api_calls: number
  api_tokens: number
  errors: number
}
