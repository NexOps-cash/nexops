import type {
  MCPContext,
  MCPResponse,
  SessionState,
  AppPhase,
  GenerationMode,
  ContractSpecification,
  CompositionSupportAssessment,
  SpecReviewData,
  SpecTurnData,
  NeedsInputData,
  GenerateSuccessData,
  MCPErrorResponse,
} from '../types/mcp';
import { adoptSessionId } from '../types/mcp';
import { websocketService } from './websocketService';

export type MCPDispatchAction =
  | { type: 'SET_PHASE'; phase: AppPhase }
  | { type: 'SET_SESSION_ID'; sessionId: string }
  | { type: 'SET_SPECIFICATION'; specification?: ContractSpecification }
  | { type: 'SET_COMPOSITION'; compositionSupport?: CompositionSupportAssessment }
  | { type: 'SET_SPEC_TURN'; data: SpecTurnData }
  | { type: 'SET_SPEC_REVIEW'; data: SpecReviewData }
  | { type: 'SET_NEEDS_INPUT'; data: NeedsInputData }
  | { type: 'SET_PROGRESS'; update: MCPResponse & { type: 'update' } }
  | { type: 'SET_SUCCESS'; data: GenerateSuccessData }
  | { type: 'SET_ERROR'; error: MCPErrorResponse }
  | { type: 'SET_EXPERIMENTAL'; message?: string; compositionSupport: CompositionSupportAssessment }
  | { type: 'SET_UNSUPPORTED'; compositionSupport: CompositionSupportAssessment; specification?: ContractSpecification }
  | { type: 'SET_GENERATE_IN_FLIGHT'; inFlight: boolean; requestId?: string }
  | { type: 'CALL_SPEC_REVIEW' }
  | { type: 'RESET_SESSION'; mode?: GenerationMode };

export function buildByokContext(byok?: {
  provider?: string;
  apiKey?: string;
}): MCPContext {
  if (!byok?.apiKey) return {};
  if (byok.provider === 'openrouter') {
    return { openrouter_key: byok.apiKey, provider: 'openrouter' };
  }
  return { groq_key: byok.apiKey, api_key: byok.apiKey, provider: byok.provider };
}

export function fastGenerate(
  userRequest: string,
  sessionId?: string,
  context?: MCPContext,
): string | false {
  const requestId = websocketService.sendMCP({
    action: 'generate',
    payload: {
      user_request: userRequest,
      ...(sessionId ? { session_id: sessionId } : {}),
    },
    context: {
      interactive: false,
      resolution_mode: 'non_interactive',
      security_level: 'high',
      ...context,
    },
  });
  return requestId;
}

export function guidedGenerate(
  userRequest: string,
  sessionId: string,
  context?: MCPContext,
): string | false {
  return websocketService.sendMCP({
    action: 'generate',
    payload: { user_request: userRequest, session_id: sessionId },
    context: {
      interactive: true,
      resolution_mode: 'interactive',
      security_level: 'high',
      ...context,
    },
  });
}

export function specTurn(
  payload: {
    user_request?: string;
    message?: string;
    session_id: string;
    answers?: Record<string, unknown>;
  },
  context?: MCPContext,
): string | false {
  return websocketService.sendMCP({
    action: 'spec_turn',
    payload,
    context,
  });
}

export function specReview(sessionId: string): string | false {
  return websocketService.sendMCP({
    action: 'spec_review',
    payload: { session_id: sessionId },
  });
}

export function specConfirm(sessionId: string): string | false {
  return websocketService.sendMCP({
    action: 'spec_confirm',
    payload: { session_id: sessionId },
  });
}

export function specModify(sessionId: string): string | false {
  return websocketService.sendMCP({
    action: 'spec_modify',
    payload: { session_id: sessionId },
  });
}

export function retryExperimental(
  userRequest: string,
  sessionId: string,
  context?: MCPContext,
): string | false {
  return websocketService.sendMCP({
    action: 'generate',
    payload: { user_request: userRequest, session_id: sessionId },
    context: {
      interactive: false,
      resolution_mode: 'non_interactive',
      allow_experimental: true,
      security_level: 'high',
      ...context,
    },
  });
}

/** Route MCP response to dispatch actions — pure, testable. */
export function routeMCPResponse(
  res: MCPResponse,
  session: SessionState,
): MCPDispatchAction[] {
  const actions: MCPDispatchAction[] = [];

  const sid = (data: { session_id?: string } | undefined) =>
    data?.session_id ? adoptSessionId(session.sessionId, data.session_id) : session.sessionId;

  switch (res.type) {
    case 'update':
      if (session.generateInFlight) {
        actions.push({ type: 'SET_PROGRESS', update: res });
      }
      break;

    case 'success': {
      const sessionId = sid(res.data);
      actions.push({ type: 'SET_SESSION_ID', sessionId });
      actions.push({ type: 'SET_GENERATE_IN_FLIGHT', inFlight: false });
      actions.push({ type: 'SET_SUCCESS', data: res.data });
      actions.push({ type: 'SET_PHASE', phase: 'complete' });
      if (res.data.intent_model) {
        actions.push({
          type: 'SET_SPECIFICATION',
          specification: session.specification,
        });
      }
      break;
    }

    case 'error':
      actions.push({ type: 'SET_GENERATE_IN_FLIGHT', inFlight: false });
      actions.push({ type: 'SET_ERROR', error: res });
      actions.push({ type: 'SET_PHASE', phase: 'idle' });
      break;

    case 'needs_input':
      actions.push({ type: 'SET_SESSION_ID', sessionId: sid(res.data) });
      actions.push({ type: 'SET_NEEDS_INPUT', data: res.data });
      actions.push({ type: 'SET_PHASE', phase: 'clarifying' });
      break;

    case 'review':
      actions.push({ type: 'SET_SESSION_ID', sessionId: sid(res.data) });
      actions.push({ type: 'SET_SPEC_REVIEW', data: res.data });
      if (res.data.composition_support) {
        actions.push({ type: 'SET_COMPOSITION', compositionSupport: res.data.composition_support });
      }
      actions.push({ type: 'SET_PHASE', phase: 'reviewing' });
      break;

    case 'spec_turn': {
      const sessionId = sid(res.data);
      actions.push({ type: 'SET_SESSION_ID', sessionId });
      actions.push({ type: 'SET_SPEC_TURN', data: res.data });
      if (res.data.is_complete) {
        actions.push({ type: 'CALL_SPEC_REVIEW' });
      } else {
        actions.push({ type: 'SET_PHASE', phase: 'clarifying' });
      }
      break;
    }

    case 'spec_review':
      actions.push({ type: 'SET_SESSION_ID', sessionId: sid(res.data) });
      actions.push({ type: 'SET_SPEC_REVIEW', data: res.data });
      if (res.data.composition_support) {
        actions.push({ type: 'SET_COMPOSITION', compositionSupport: res.data.composition_support });
      }
      if (res.data.specification) {
        actions.push({ type: 'SET_SPECIFICATION', specification: res.data.specification });
      }
      actions.push({ type: 'SET_PHASE', phase: 'reviewing' });
      break;

    case 'spec_confirm':
      if (res.data.specification) {
        actions.push({ type: 'SET_SPECIFICATION', specification: res.data.specification });
      }
      actions.push({ type: 'SET_SESSION_ID', sessionId: sid(res.data) });
      break;

    case 'spec_modify':
      if (res.data.specification) {
        actions.push({ type: 'SET_SPECIFICATION', specification: res.data.specification });
      }
      actions.push({ type: 'SET_PHASE', phase: 'clarifying' });
      break;

    case 'unsupported_composition':
      actions.push({ type: 'SET_SESSION_ID', sessionId: sid(res.data) });
      actions.push({
        type: 'SET_UNSUPPORTED',
        compositionSupport: res.data.composition_support,
        specification: res.data.specification,
      });
      actions.push({ type: 'SET_GENERATE_IN_FLIGHT', inFlight: false });
      actions.push({ type: 'SET_PHASE', phase: 'unsupported' });
      break;

    case 'experimental_composition':
      actions.push({ type: 'SET_SESSION_ID', sessionId: sid(res.data) });
      actions.push({
        type: 'SET_EXPERIMENTAL',
        message: res.message,
        compositionSupport: res.data.composition_support,
      });
      actions.push({ type: 'SET_GENERATE_IN_FLIGHT', inFlight: false });
      actions.push({ type: 'SET_PHASE', phase: 'experimental_gate' });
      break;

    default:
      break;
  }

  return actions;
}

export const mcpClient = {
  fastGenerate,
  guidedGenerate,
  specTurn,
  specReview,
  specConfirm,
  specModify,
  retryExperimental,
  routeMCPResponse,
  buildByokContext,
};
