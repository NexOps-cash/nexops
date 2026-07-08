/** NexOps MCP API types — extends FRONTEND_INTEGRATION.md until backend doc catches up. */

export type MCPAction =
  | 'generate'
  | 'spec_turn'
  | 'spec_review'
  | 'spec_confirm'
  | 'spec_modify';

export type MCPResponseType =
  | 'success'
  | 'error'
  | 'update'
  | 'needs_input'
  | 'review'
  | 'spec_turn'
  | 'spec_review'
  | 'spec_confirm'
  | 'spec_modify'
  | 'unsupported_composition'
  | 'experimental_composition';

export type CompositionStatus = 'supported' | 'experimental' | 'unsupported';

export type AppPhase =
  | 'idle'
  | 'generating'
  | 'clarifying'
  | 'reviewing'
  | 'unsupported'
  | 'experimental_gate'
  | 'complete';

export type GenerationMode = 'fast' | 'guided';

export interface MCPContext {
  security_level?: 'low' | 'medium' | 'high';
  interactive?: boolean;
  resolution_mode?: 'non_interactive' | 'interactive';
  use_golden?: boolean;
  allow_fallback?: boolean;
  allow_experimental?: boolean;
  force_generate?: boolean;
  skip_composition_check?: boolean;
  groq_key?: string;
  openrouter_key?: string;
  api_key?: string;
  provider?: string;
  use_rag?: boolean;
}

export interface MCPRequest {
  request_id?: string;
  action: MCPAction;
  payload: Record<string, unknown>;
  context?: MCPContext;
}

export interface SuggestedAlternative {
  id: string;
  label: string;
  description: string;
  prompt_example: string;
  capabilities: string[];
}

export interface CompositionSupportAssessment {
  status: CompositionStatus;
  reason: string;
  detail: string;
  guidance?: string;
  detected_capabilities: string[];
  selected_modules: string[];
  effective_mode: string;
  suppressed_modules: string[];
  supported_subset: string[];
  suggestions: SuggestedAlternative[];
  can_save_spec: boolean;
  can_proceed: boolean;
  capability_conflicts: string[];
}

export interface ContractCapability {
  name: string;
  parameters: Record<string, unknown>;
}

export interface ContractSpecification {
  intent: string;
  capabilities: ContractCapability[];
  parameters: Record<string, unknown>;
  status: 'draft' | 'needs_input' | 'in_review' | 'confirmed';
  confirmed_fields?: string[];
  pending_parameters?: Record<string, unknown>;
}

export interface PlanningReport {
  detected_capabilities?: string[];
  selected_modules?: string[];
  effective_mode?: string;
}

export interface IntentModel {
  contract_type?: string;
  features?: string[];
  signers?: string[];
  threshold?: number;
}

export interface SynthesisResult {
  compile_pass?: boolean;
  converged?: boolean;
  fallback_used?: boolean;
}

export interface TollGate {
  passed: boolean;
  structural_score?: number;
  violations?: string[];
}

export interface GenerateSuccessData {
  stage?: string;
  code: string;
  contract_name: string;
  session_id?: string;
  toll_gate?: TollGate;
  sanity_check?: Record<string, unknown>;
  intent_model?: IntentModel;
  synthesis?: SynthesisResult;
  fallback_used?: boolean;
  metadata?: {
    lint_soft_fail?: boolean;
    soft_fail_count?: number;
  };
}

export interface SpecTurnData {
  message: string;
  specification: ContractSpecification;
  still_missing?: string[];
  is_complete: boolean;
  session_id?: string;
  progress?: string;
  suggested_default?: Record<string, unknown>;
}

export interface SpecReviewSections {
  [section: string]: string[];
}

export interface UtxoArchitecture {
  contracts?: { id: string; type: string }[];
  transactions?: unknown[];
  state_objects?: unknown[];
}

export interface SpecReviewData {
  review: {
    sections: SpecReviewSections;
    utxo_architecture?: UtxoArchitecture;
  };
  specification: ContractSpecification;
  composition_support?: CompositionSupportAssessment;
  planning_report?: PlanningReport;
  session_id?: string;
}

export interface ClarificationQuestion {
  id?: string;
  field?: string;
  label?: string;
  type?: string;
  options?: string[];
}

export interface ClarificationPlan {
  questions?: ClarificationQuestion[];
}

export interface NeedsInputData {
  clarification_plan?: ClarificationPlan;
  specification?: ContractSpecification;
  session_id?: string;
  missing_fields?: string[];
}

export interface MCPError {
  code: string;
  message: string;
  details?: string;
}

export interface MCPUpdateMessage {
  type: 'update';
  stage?: string;
  status?: string;
  message?: string;
  attempt?: number;
}

export interface MCPSuccessResponse {
  request_id?: string;
  type: 'success';
  data: GenerateSuccessData;
}

export interface MCPErrorResponse {
  request_id?: string;
  type: 'error';
  error: MCPError;
  synthesis?: SynthesisResult;
}

export interface MCPNeedsInputResponse {
  request_id?: string;
  type: 'needs_input';
  data: NeedsInputData;
}

export interface MCPReviewResponse {
  request_id?: string;
  type: 'review';
  data: SpecReviewData;
}

export interface MCPSpecTurnResponse {
  request_id?: string;
  type: 'spec_turn';
  data: SpecTurnData;
}

export interface MCPSpecReviewResponse {
  request_id?: string;
  type: 'spec_review';
  data: SpecReviewData;
}

export interface MCPSpecConfirmResponse {
  request_id?: string;
  type: 'spec_confirm';
  data: { specification?: ContractSpecification; session_id?: string };
}

export interface MCPSpecModifyResponse {
  request_id?: string;
  type: 'spec_modify';
  data: { specification?: ContractSpecification; session_id?: string };
}

export interface MCPUnsupportedCompositionResponse {
  request_id?: string;
  type: 'unsupported_composition';
  data: {
    composition_support: CompositionSupportAssessment;
    specification?: ContractSpecification;
    planning_report?: PlanningReport;
    intent_model?: IntentModel;
    session_id?: string;
  };
}

export interface MCPExperimentalCompositionResponse {
  request_id?: string;
  type: 'experimental_composition';
  message?: string;
  data: {
    composition_support: CompositionSupportAssessment;
    specification?: ContractSpecification;
    planning_report?: PlanningReport;
    intent_model?: IntentModel;
    session_id?: string;
  };
}

export type MCPResponse =
  | MCPUpdateMessage
  | MCPSuccessResponse
  | MCPErrorResponse
  | MCPNeedsInputResponse
  | MCPReviewResponse
  | MCPSpecTurnResponse
  | MCPSpecReviewResponse
  | MCPSpecConfirmResponse
  | MCPSpecModifyResponse
  | MCPUnsupportedCompositionResponse
  | MCPExperimentalCompositionResponse;

export interface SessionState {
  sessionId: string;
  mode: GenerationMode;
  phase: AppPhase;
  specification?: ContractSpecification;
  compositionSupport?: CompositionSupportAssessment;
  lastIntent?: string;
  pendingGenerateRequestId?: string;
  generateInFlight: boolean;
  specTurnData?: SpecTurnData;
  specReviewData?: SpecReviewData;
  needsInputData?: NeedsInputData;
  progressUpdate?: MCPUpdateMessage;
  successData?: GenerateSuccessData;
  lastError?: MCPErrorResponse;
  experimentalMessage?: string;
  saveSpecOnly?: boolean;
}

export function createSessionId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function adoptSessionId(current: string, fromResponse?: string): string {
  return fromResponse?.trim() || current;
}
