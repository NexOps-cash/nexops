import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { BYOKSettings } from '../types';
import type {
  SessionState,
  AppPhase,
  GenerationMode,
  MCPResponse,
  GenerateSuccessData,
  SpecTurnData,
} from '../types/mcp';
import { createSessionId } from '../types/mcp';
import {
  mcpClient,
  routeMCPResponse,
  type MCPDispatchAction,
} from '../services/mcpClient';
import { websocketService } from '../services/websocketService';

const initialSession = (): SessionState => ({
  sessionId: createSessionId(),
  mode: 'fast',
  phase: 'idle',
  generateInFlight: false,
});

function sessionReducer(state: SessionState, action: MCPDispatchAction): SessionState {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.phase };
    case 'SET_SESSION_ID':
      return { ...state, sessionId: action.sessionId };
    case 'SET_SPECIFICATION':
      return { ...state, specification: action.specification };
    case 'SET_COMPOSITION':
      return { ...state, compositionSupport: action.compositionSupport };
    case 'SET_SPEC_TURN':
      return {
        ...state,
        specTurnData: action.data,
        specification: action.data.specification,
      };
    case 'SET_SPEC_REVIEW':
      return {
        ...state,
        specReviewData: action.data,
        specification: action.data.specification,
        compositionSupport: action.data.composition_support ?? state.compositionSupport,
      };
    case 'SET_NEEDS_INPUT':
      return {
        ...state,
        needsInputData: action.data,
        specification: action.data.specification ?? state.specification,
      };
    case 'SET_PROGRESS':
      return { ...state, progressUpdate: action.update };
    case 'SET_SUCCESS':
      return { ...state, successData: action.data, phase: 'complete' };
    case 'SET_ERROR':
      return { ...state, lastError: action.error, generateInFlight: false };
    case 'SET_EXPERIMENTAL':
      return {
        ...state,
        experimentalMessage: action.message,
        compositionSupport: action.compositionSupport,
      };
    case 'SET_UNSUPPORTED':
      return {
        ...state,
        compositionSupport: action.compositionSupport,
        specification: action.specification ?? state.specification,
      };
    case 'SET_GENERATE_IN_FLIGHT':
      return {
        ...state,
        generateInFlight: action.inFlight,
        pendingGenerateRequestId: action.requestId ?? state.pendingGenerateRequestId,
        progressUpdate: action.inFlight ? state.progressUpdate : undefined,
      };
    case 'RESET_SESSION':
      return { ...initialSession(), mode: action.mode ?? state.mode };
    default:
      return state;
  }
}

export interface UseGenerationSessionOptions {
  byokSettings?: BYOKSettings;
  onSuccess?: (data: GenerateSuccessData) => void;
  onError?: (code: string, message: string) => void;
  onPhaseChange?: (phase: AppPhase) => void;
  onSpecTurn?: (data: SpecTurnData) => void;
}

export function useGenerationSession(options: UseGenerationSessionOptions = {}) {
  const { byokSettings, onSuccess, onError, onPhaseChange, onSpecTurn } = options;
  const [session, dispatch] = useReducer(sessionReducer, undefined, initialSession);
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const saveSpecOnlyRef = useRef(false);
  const lastIntentRef = useRef<string>('');

  const mcpContext = useCallback(
    () => mcpClient.buildByokContext(byokSettings),
    [byokSettings],
  );

  const applyActions = useCallback((actions: MCPDispatchAction[]) => {
    for (const a of actions) {
      if (a.type === 'CALL_SPEC_REVIEW') {
        mcpClient.specReview(sessionRef.current.sessionId);
        continue;
      }
      dispatch(a);
    }
  }, []);

  useEffect(() => {
    const handler = (res: MCPResponse) => {
      const actions = routeMCPResponse(res, sessionRef.current);
      applyActions(actions);

      if (res.type === 'success') {
        onSuccess?.(res.data);
      }
      if (res.type === 'error') {
        onError?.(res.error.code, res.error.message);
      }
      if (res.type === 'spec_turn') {
        onSpecTurn?.(res.data);
      }
      if (res.type === 'spec_confirm') {
        if (saveSpecOnlyRef.current) {
          saveSpecOnlyRef.current = false;
          dispatch({ type: 'SET_PHASE', phase: 'idle' });
        } else {
          const intent =
            lastIntentRef.current || sessionRef.current.specification?.intent || '';
          const requestId = mcpClient.guidedGenerate(
            intent,
            sessionRef.current.sessionId,
            mcpContext(),
          );
          if (requestId) {
            dispatch({ type: 'SET_GENERATE_IN_FLIGHT', inFlight: true, requestId });
            dispatch({ type: 'SET_PHASE', phase: 'generating' });
          }
        }
      }
    };

    websocketService.on('message', handler);
    return () => {
      websocketService.off('message', handler);
    };
  }, [applyActions, onSuccess, onError, onSpecTurn, mcpContext]);

  useEffect(() => {
    onPhaseChange?.(session.phase);
  }, [session.phase, onPhaseChange]);

  const setMode = useCallback((mode: GenerationMode) => {
    dispatch({ type: 'RESET_SESSION', mode });
  }, []);

  const startFastGenerate = useCallback(
    (userRequest: string) => {
      lastIntentRef.current = userRequest;
      const requestId = mcpClient.fastGenerate(
        userRequest,
        sessionRef.current.sessionId,
        mcpContext(),
      );
      if (requestId) {
        dispatch({ type: 'SET_GENERATE_IN_FLIGHT', inFlight: true, requestId });
        dispatch({ type: 'SET_PHASE', phase: 'generating' });
      }
      return !!requestId;
    },
    [mcpContext],
  );

  const startGuided = useCallback(
    (userRequest: string) => {
      lastIntentRef.current = userRequest;
      const sid = sessionRef.current.sessionId;
      const ok = mcpClient.specTurn(
        {
          user_request: userRequest,
          message: userRequest,
          session_id: sid,
        },
        mcpContext(),
      );
      if (ok) {
        dispatch({ type: 'SET_PHASE', phase: 'clarifying' });
      }
      return !!ok;
    },
    [mcpContext],
  );

  const submitSpecTurnAnswers = useCallback(
    (answers: Record<string, unknown>) => {
      mcpClient.specTurn(
        {
          session_id: sessionRef.current.sessionId,
          answers,
        },
        mcpContext(),
      );
    },
    [mcpContext],
  );

  const submitSpecTurnMessage = useCallback(
    (message: string) => {
      mcpClient.specTurn(
        {
          session_id: sessionRef.current.sessionId,
          message,
        },
        mcpContext(),
      );
    },
    [mcpContext],
  );

  const callSpecReview = useCallback(() => {
    mcpClient.specReview(sessionRef.current.sessionId);
  }, []);

  const confirmSpec = useCallback((saveOnly = false) => {
    saveSpecOnlyRef.current = saveOnly;
    mcpClient.specConfirm(sessionRef.current.sessionId);
  }, []);

  const modifySpec = useCallback(() => {
    mcpClient.specModify(sessionRef.current.sessionId);
  }, []);

  const runGuidedGenerate = useCallback(() => {
    const intent = lastIntentRef.current || sessionRef.current.specification?.intent || '';
    const requestId = mcpClient.guidedGenerate(
      intent,
      sessionRef.current.sessionId,
      mcpContext(),
    );
    if (requestId) {
      dispatch({ type: 'SET_GENERATE_IN_FLIGHT', inFlight: true, requestId });
      dispatch({ type: 'SET_PHASE', phase: 'generating' });
    }
    return !!requestId;
  }, [mcpContext]);

  const pickSuggestion = useCallback(
    (promptExample: string) => {
      dispatch({ type: 'RESET_SESSION' });
      const newSession = initialSession();
      sessionRef.current = { ...newSession, mode: 'fast' };
      dispatch({ type: 'SET_SESSION_ID', sessionId: newSession.sessionId });
      startFastGenerate(promptExample);
    },
    [startFastGenerate],
  );

  const confirmExperimental = useCallback(() => {
    const intent = lastIntentRef.current || sessionRef.current.specification?.intent || '';
    const requestId = mcpClient.retryExperimental(
      intent,
      sessionRef.current.sessionId,
      mcpContext(),
    );
    if (requestId) {
      dispatch({ type: 'SET_GENERATE_IN_FLIGHT', inFlight: true, requestId });
      dispatch({ type: 'SET_PHASE', phase: 'generating' });
    }
  }, [mcpContext]);

  const resetSession = useCallback(() => {
    dispatch({ type: 'RESET_SESSION' });
  }, []);

  const submitNeedsInput = useCallback(
    (answers: Record<string, unknown>) => {
      mcpClient.specTurn(
        {
          session_id: sessionRef.current.sessionId,
          answers,
        },
        mcpContext(),
      );
    },
    [mcpContext],
  );

  return {
    session,
    setMode,
    startFastGenerate,
    startGuided,
    submitSpecTurnAnswers,
    submitSpecTurnMessage,
    submitNeedsInput,
    callSpecReview,
    confirmSpec,
    modifySpec,
    runGuidedGenerate,
    pickSuggestion,
    confirmExperimental,
    resetSession,
    saveSpecOnlyRef,
    lastIntentRef,
  };
}
