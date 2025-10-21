export interface ProcessVerbalPqrResponse {
  message: string
  rad_open: string
  session_id: string
  processing_data: {
    canal: string
    rad_open: string
    raw_text: string
    descripcion: string
    claim_summary: string
    company: string
    detected_company: string
    claim_category: string
    nic: number
    customer_name: string
    address: string
    contact_phone: string
    contact_email: any
    claim_radicado_pqr: string
    claim_date: string
    metadata: {
      input_type: string
      canal: string
      rad_open: string
      timestamp: string
      ciudad_departamento: string
      detected_company: string
      detection_confidence: number
      claim_category: string
      nic: number
      customer_name: string
      claim_date: string
      extracted_text: string
      text_confidence: number
      text_format: string
    }
    session_id: string
    run_id: string
    execution_id: string
    structured_output: {
      raw_text: string
      historical_consumption_from_images: Array<any>
      nic: number
      customer_name: string
      customer_id: any
      address: string
      claim_date: string
      contact_email: any
      contact_phone: string
      claim_radicado_pqr: string
      claim_category: string
      claim_summary: string
      company_consecutive_id: any
      company_claim_id: any
      is_claim_valid: boolean
      invalidation_reason: any
      decision: any
      decision_justification: any
      generated_response_text: any
      is_compliant: boolean
      compliance_details: any
    }
    historical_consumption_from_images: Array<any>
    extraction_data: {
      nic: number
      nombre_usuario: string
      direccion: string
      fecha_reclamo: string
      numero_reclamo: string
      consumo_historico: Array<any>
    }
    pqr_data: {
      raw_text: string
      historical_consumption_from_images: Array<any>
      nic: number
      customer_name: string
      address: string
      claim_date: string
      contact_phone: string
      claim_radicado_pqr: string
      claim_category: string
      claim_summary: string
      is_claim_valid: boolean
      is_compliant: boolean
      consumption_data: {
        current_consumption: number
        previous_consumption: number
        historical_consumption: Array<number>
        period_labels: Array<string>
        reading_previous_series: Array<number>
        reading_current_series: Array<number>
        consumption_difference: number
        retrieved_at: string
        raw: {
          datosConsumoMedido: Array<{
            fechaConsumo: string
            mesConsumo: string
            lecturaAnterior: number
            lecturaActual: number
            consumoActiva: number
            consumoReactiva: number
            consumoActivaPico: number
            consumoFueraPico: number
            csmoReactivaPico: number
            csmoReactivaFueraPico: number
            potContratada: number
            tipoLectura: string
          }>
          codigoRespuesta: string
          detalleRespuesta: string
        }
      }
      has_mock_data: boolean
      consumption_source: string
      consumption_query: {
        endpoint: string
        nic: string
        fechaConsulta: string
        url: string
      }
      basic_data: {
        numeroServicio: number
        direccion: string
        estrato: string
        estadoContrato: string
        nombreCliente: any
        potencia: number
        fechaInicioServicio: string
        nombreCircuito: string
        medidores: Array<string>
        serviciosNoEnergeticos: Array<{
          servicioTercero: number
          tipoServicio: string
        }>
        datosCorrespondencia: {
          nombre: string
          direccion: string
          departamento: string
          municipio: string
          corregimiento: string
        }
      }
      basic_data_source: string
      basic_data_query: {
        endpoint: string
        nic: string
        url: string
      }
      debt_data: {
        deudaVencida: number
        deudaNoVencida: number
        totalDeuda: number
      }
      debt_data_source: string
      tiene_deuda: boolean
      tiene_deuda_vencida: boolean
      debt_data_query: {
        endpoint: string
        nic: string
        url: string
      }
      consumption_validation: {
        is_valid: boolean
        claim_justified: boolean
        analysis: string
        details: {}
      }
    }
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
        claim_category: string
        estado: string
        agent_name: string
        processed_at: string
        rad_open: string
      }
      execution_details: {
        mode: string
        strategy_used: string
        confidence_threshold: number
        rds_match_confidence: number
        gemini_calls_saved: number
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
          claim_category: string
          estado: string
          agent_name: string
          processed_at: string
          rad_open: string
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
        claim_category: string
        estado: string
        agent_name: string
        processed_at: string
        rad_open: string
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
      claim_category: string
      estado: string
      agent_name: string
      processed_at: string
      rad_open: string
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
    validation_result: {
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
      validation_status: boolean
      validation_errors: Array<any>
      validation_warnings: Array<any>
      validation_summary: string
      validation_metrics: {
        total_rules: number
        passed_rules: number
        failed_rules: number
        warnings: number
        errors: number
        execution_time: number
      }
      pqr_data: {
        raw_text: string
        historical_consumption_from_images: Array<any>
        nic: number
        customer_name: string
        address: string
        claim_date: string
        contact_phone: string
        claim_radicado_pqr: string
        claim_category: string
        claim_summary: string
        is_claim_valid: boolean
        is_compliant: boolean
        consumption_data: {
          current_consumption: number
          previous_consumption: number
          historical_consumption: Array<number>
          period_labels: Array<string>
          reading_previous_series: Array<number>
          reading_current_series: Array<number>
          consumption_difference: number
          retrieved_at: string
          raw: {
            datosConsumoMedido: Array<{
              fechaConsumo: string
              mesConsumo: string
              lecturaAnterior: number
              lecturaActual: number
              consumoActiva: number
              consumoReactiva: number
              consumoActivaPico: number
              consumoFueraPico: number
              csmoReactivaPico: number
              csmoReactivaFueraPico: number
              potContratada: number
              tipoLectura: string
            }>
            codigoRespuesta: string
            detalleRespuesta: string
          }
        }
        has_mock_data: boolean
        consumption_source: string
        consumption_query: {
          endpoint: string
          nic: string
          fechaConsulta: string
          url: string
        }
        basic_data: {
          numeroServicio: number
          direccion: string
          estrato: string
          estadoContrato: string
          nombreCliente: any
          potencia: number
          fechaInicioServicio: string
          nombreCircuito: string
          medidores: Array<string>
          serviciosNoEnergeticos: Array<{
            servicioTercero: number
            tipoServicio: string
          }>
          datosCorrespondencia: {
            nombre: string
            direccion: string
            departamento: string
            municipio: string
            corregimiento: string
          }
        }
        basic_data_source: string
        basic_data_query: {
          endpoint: string
          nic: string
          url: string
        }
        debt_data: {
          deudaVencida: number
          deudaNoVencida: number
          totalDeuda: number
        }
        debt_data_source: string
        tiene_deuda: boolean
        tiene_deuda_vencida: boolean
        debt_data_query: {
          endpoint: string
          nic: string
          url: string
        }
        consumption_validation: {
          is_valid: boolean
          claim_justified: boolean
          analysis: string
          details: {}
        }
      }
    }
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
    historical_consumption: {
      current_consumption: number
      previous_consumption: number
      historical_consumption: Array<number>
      period_labels: Array<string>
      reading_previous_series: Array<number>
      reading_current_series: Array<number>
      consumption_difference: number
      retrieved_at: string
      raw: {
        datosConsumoMedido: Array<{
          fechaConsumo: string
          mesConsumo: string
          lecturaAnterior: number
          lecturaActual: number
          consumoActiva: number
          consumoReactiva: number
          consumoActivaPico: number
          consumoFueraPico: number
          csmoReactivaPico: number
          csmoReactivaFueraPico: number
          potContratada: number
          tipoLectura: string
        }>
        codigoRespuesta: string
        detalleRespuesta: string
      }
    }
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
        output_file: any
        keys?: Array<string>
      }
    }>
    checklist: Array<{
      item: string
      details: string
      status: string
    }>
  }
  status: string
  processing_time: number
  chat_enabled: boolean
}
