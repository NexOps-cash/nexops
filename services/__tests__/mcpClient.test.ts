import { describe, it, expect } from 'vitest';
import { routeMCPResponse } from '../mcpClient';
import type { SessionState } from '../../types/mcp';
import specTurnFixture from '../../__tests__/fixtures/mcp/spec_turn_incomplete.json';
import needsInputFixture from '../../__tests__/fixtures/mcp/needs_input.json';
import updateFixture from '../../__tests__/fixtures/mcp/update_no_request_id.json';
import unsupportedFixture from '../../__tests__/fixtures/mcp/unsupported_composition.json';

const baseSession = (): SessionState => ({
  sessionId: 'test-session-1',
  mode: 'fast',
  phase: 'idle',
  generateInFlight: false,
});

describe('routeMCPResponse', () => {
  it('routes spec_turn incomplete to clarifying', () => {
    const actions = routeMCPResponse(specTurnFixture as any, baseSession());
    expect(actions.some((a) => a.type === 'SET_PHASE' && a.phase === 'clarifying')).toBe(true);
    expect(actions.some((a) => a.type === 'SET_SPEC_TURN')).toBe(true);
  });

  it('routes needs_input separately from spec_turn', () => {
    const actions = routeMCPResponse(needsInputFixture as any, baseSession());
    expect(actions.some((a) => a.type === 'SET_NEEDS_INPUT')).toBe(true);
    expect(actions.some((a) => a.type === 'SET_SPEC_TURN')).toBe(false);
  });

  it('ignores update when generate not in flight', () => {
    const actions = routeMCPResponse(updateFixture as any, baseSession());
    expect(actions.length).toBe(0);
  });

  it('routes update when generate in flight', () => {
    const actions = routeMCPResponse(updateFixture as any, {
      ...baseSession(),
      generateInFlight: true,
    });
    expect(actions.some((a) => a.type === 'SET_PROGRESS')).toBe(true);
  });

  it('routes unsupported_composition to unsupported phase', () => {
    const actions = routeMCPResponse(unsupportedFixture as any, baseSession());
    expect(actions.some((a) => a.type === 'SET_PHASE' && a.phase === 'unsupported')).toBe(true);
  });

  it('calls spec_review when spec_turn is_complete', () => {
    const complete = {
      ...specTurnFixture,
      data: { ...specTurnFixture.data, is_complete: true },
    };
    const actions = routeMCPResponse(complete as any, baseSession());
    expect(actions.some((a) => a.type === 'CALL_SPEC_REVIEW')).toBe(true);
  });
});
