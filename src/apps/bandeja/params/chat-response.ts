export interface IChatResponse {
  response: string
  intention: string
  confidence: number
  agents_executed: string[]
  processing_data: ProcessingData
  session_id: string
  processing_time: number
  status: string
}

export interface ProcessingData {
  pdf_path: string
  pdf_bytes_info: PdfBytesInfo
  company: string
  document_content: string
  original_filename: string
  pdf_name: string
  metadata: Metadata
  session_id: string
  run_id: string
  execution_id: string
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
  historical_consumption_from_images: any[]
  detected_company: string
  detection_confidence: number
  detection_method: string
  detection_details: string
  extraction_data: ExtractionData
  pqr_data_str: string
  classification_result: ClassificationResult
  claim_subcategory: string
  classification_confidence: number
  classification_strategy: string
  classifier_version: string
  classification_metadata: ClassificationMetadata2
  decision_result: DecisionResult
  decision: string
  decision_justification: string
  contract_citations: any[]
  contract_company: string
  contract_query_terms: string[]
  validation_result_str: string
  validation_status: boolean
  validation_errors: any[]
  validation_warnings: any[]
  validation_summary: string
  validation_report: ValidationReport
  validation_metrics: ValidationMetrics
  response_result: ResponseResult
  response_content_info: ResponseContentInfo
  response_format: string
  template_used: string
  final_output_info: FinalOutputInfo
  output_format: string
  status: string
  agent_trace: AgentTrace[]
  user_prompts: any[]
}

export interface PdfBytesInfo {
  size: number
  type: string
  available: boolean
}

export interface Metadata {
  input_type: string
  has_pdf: boolean
  original_filename: string
  timestamp: string
  detected_company: string
  detection_confidence: number
  extracted_text: string
  nic: number
  customer_name: string
  claim_date: string
}

export interface ExtractionData {
  nic: string
  nombre_usuario: string
  direccion: string
  email: string
  fecha_reclamo: string
  consumo_historico: any[]
}

export interface ClassificationResult {
  document_type: string
  confidence: number
  classification_successful: boolean
  metadata: Metadata2
  execution_details: ExecutionDetails
  strategy_results: StrategyResult[]
  claim_category: string
  claim_subcategory: string
  classification_confidence: number
  classification_strategy: string
  classifier_version: string
  classification_metadata: ClassificationMetadata
}

export interface Metadata2 {
  category: string
  subcategory: string
  keywords_found: string[]
  auto_response: boolean
  template_name: any
  required_data: any[]
  reasoning: string
  priority: string
  strategy_used: string
  categoria_principal: string
  subcategoria: string
  pqrs_category: string
  strategy: string
}

export interface ExecutionDetails {
  mode: string
  strategy_used: string
  total_strategies: number
  successful_strategies: number
  confidence_threshold: number
}

export interface StrategyResult {
  document_type: string
  confidence: number
  metadata: Metadata3
  success: boolean
}

export interface Metadata3 {
  strategy: string
  strategy_name?: string
  type_scores?: TypeScores
  best_type?: string
  best_score?: number
  type_analyses?: TypeAnalyses
  confidence_level?: string
  explanation?: string
  text_length?: number
  word_count?: number
  language_analysis?: LanguageAnalysis
  heuristic_analysis?: HeuristicAnalysis
  fallback_classification?: boolean
  category?: string
  subcategory?: string
  keywords_found?: string[]
  auto_response?: boolean
  template_name: any
  required_data?: any[]
  reasoning?: string
  priority?: string
  strategy_used?: string
  categoria_principal?: string
  subcategoria?: string
  pqrs_category?: string
}

export interface TypeScores {
  PQR: number
  INVOICE: number
  RECEIPT: number
  CONTRACT: number
}

export interface TypeAnalyses {
  PQR: Pqr
  INVOICE: Invoice
  RECEIPT: Receipt
  CONTRACT: Contract
}

export interface Pqr {
  score: number
  keyword_matches: string[]
  pattern_matches: PatternMatch[]
  length_analysis: LengthAnalysis
  keyword_score: number
  pattern_score: number
  length_score: number
  structure_score: number
}

export interface PatternMatch {
  pattern_index: number
  pattern: string
  matches: string[]
  count: number
}

export interface LengthAnalysis {
  score: number
  length: number
  min_threshold: number
  max_threshold: number
  in_range: boolean
}

export interface Invoice {
  score: number
  keyword_matches: string[]
  pattern_matches: any[]
  length_analysis: LengthAnalysis2
  keyword_score: number
  pattern_score: number
  length_score: number
  structure_score: number
}

export interface LengthAnalysis2 {
  score: number
  length: number
  min_threshold: number
  max_threshold: number
  in_range: boolean
}

export interface Receipt {
  score: number
  keyword_matches: string[]
  pattern_matches: any[]
  length_analysis: LengthAnalysis3
  keyword_score: number
  pattern_score: number
  length_score: number
  structure_score: number
}

export interface LengthAnalysis3 {
  score: number
  length: number
  min_threshold: number
  max_threshold: number
  in_range: boolean
}

export interface Contract {
  score: number
  keyword_matches: string[]
  pattern_matches: any[]
  length_analysis: LengthAnalysis4
  keyword_score: number
  pattern_score: number
  length_score: number
  structure_score: number
}

export interface LengthAnalysis4 {
  score: number
  length: number
  min_threshold: number
  max_threshold: number
  in_range: boolean
}

export interface LanguageAnalysis {
  detected_language: string
  confidence: number
  language_scores: LanguageScores
  word_count: number
}

export interface LanguageScores {
  spanish: number
  english: number
}

export interface HeuristicAnalysis {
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

export interface ClassificationMetadata {
  category: string
  subcategory: string
  keywords_found: string[]
  auto_response: boolean
  template_name: any
  required_data: any[]
  reasoning: string
  priority: string
  strategy_used: string
  categoria_principal: string
  subcategoria: string
  pqrs_category: string
  strategy: string
}

export interface ClassificationMetadata2 {
  category: string
  subcategory: string
  keywords_found: string[]
  auto_response: boolean
  template_name: any
  required_data: any[]
  reasoning: string
  priority: string
  strategy_used: string
  categoria_principal: string
  subcategoria: string
  pqrs_category: string
  strategy: string
}

export interface DecisionResult {
  decision: string
  decision_justification: string
  rule_engine_used: boolean
  confidence: number
  rules_evaluated: number
  execution_time: number
  contract_citations: any[]
  contract_company: string
  contract_query_terms: string[]
}

export interface ValidationReport {
  validation_id: string
  overall_status: boolean
  total_rules: number
  passed_rules: number
  failed_rules: number
  warnings: number
  errors: number
  summary: Summary
  execution_time: number
  results: any[]
}

export interface Summary {
  message: string
}

export interface ValidationMetrics {
  total_rules: number
  passed_rules: number
  failed_rules: number
  warnings: number
  errors: number
  execution_time: number
}

export interface ResponseResult {
  response_content: string
  response_format: string
  metadata: Metadata4
  validation: Validation
  template_used: string
  agent_name: string
  processing_time: number
}

export interface Metadata4 {
  template_used: string
  processing_time: number
  context_variables: number
  agent_name: string
  ai_enhancement: AiEnhancement
}

export interface AiEnhancement {
  ai_enhanced: boolean
  template_only: boolean
}

export interface Validation {
  is_valid: boolean
  score: number
  errors: string[]
  warnings: string[]
}

export interface ResponseContentInfo {
  length: number
  type: string
  preview: string
}

export interface FinalOutputInfo {
  length: number
  type: string
  preview: string
}

export interface AgentTrace {
  agent: string
  state: string
  output: Output
}

export interface Output {
  nic?: number
  customer_name?: string
  address?: string
  claim_date?: string
  claim_radicado_pqr: any
  claim_category?: string
  claim_subcategory?: string
  classification_confidence?: number
  decision?: string
  decision_justification?: string
  is_claim_valid: any
  invalidation_reason: any
  contract_citations?: any[]
  validation_status?: boolean
  validation_errors?: any[]
  validation_warnings?: any[]
  response_generated?: boolean
  response_preview: any
  template_used?: string
  output_formats?: any[]
  output_file?: string
  keys?: string[]
}
