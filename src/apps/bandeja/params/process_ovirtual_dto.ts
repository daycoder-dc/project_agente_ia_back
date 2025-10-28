export interface ProcessOvirtualDto {
  session_id: string
  rad_open: string
  canal: string
  has_attachment: boolean
  attachment_type: any
  processing_data: {
    nic: number
    customer_name: string
    customer_id: string
    address: string
    contact_email: string
    contact_phone: string
    claim_summary: string
    claim_radicado_pqr: string
    company_claim_id: string
    claim_date: string
    raw_text: string
    canal: string
    data_source: string
    ciudad_departamento: string
    documento_identidad: string
    extraction_method: string
    requires_pdf_processing: boolean
    has_attachment: boolean
    company: string
    detected_company: string
    claim_category: string
    attachment_type: any
    rad_open: string
    metadata: {
      input_type: string
      canal: string
      rad_open: string
      data_source: string
      has_attachment: boolean
      attachment_type: any
      timestamp: number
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
    structured_output: {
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
      company_claim_id: string
      is_claim_valid: boolean
      invalidation_reason: any
      decision: any
      decision_justification: any
      generated_response_text: any
      is_compliant: boolean
      compliance_details: any
      extraction_metadata: {}
      extracted_text: string
      rad_open: string
      detected_company: string
      detection_confidence: number
      detection_method: string
      detection_details: string
    }
    extracted_text: string
    historical_consumption_from_images: Array<any>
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
    pqr_data: {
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
      company_claim_id: string
      is_claim_valid: boolean
      is_compliant: boolean
      extraction_metadata: {}
      extracted_text: string
      rad_open: string
      detected_company: string
      detection_confidence: number
      detection_method: string
      detection_details: string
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
        customer_id: string
        address: string
        claim_date: string
        contact_email: string
        contact_phone: string
        claim_radicado_pqr: string
        claim_category: string
        claim_summary: string
        company_claim_id: string
        is_claim_valid: boolean
        is_compliant: boolean
        extraction_metadata: {}
        extracted_text: string
        rad_open: string
        detected_company: string
        detection_confidence: number
        detection_method: string
        detection_details: string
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
