import { describe, it, expect } from 'vitest';
import {
  parseSpecFieldValue,
  buildAnswersFromForm,
  buildAllSuggestedAnswers,
  architectMessageForChat,
} from '../../utils/specFieldParsing';

describe('parseSpecFieldValue', () => {
  it('parses comma-separated signers as lowercase array', () => {
    expect(parseSpecFieldValue('signers', 'Alice, Bob, Carol')).toEqual([
      'alice',
      'bob',
      'carol',
    ]);
  });

  it('parses threshold as number', () => {
    expect(parseSpecFieldValue('threshold', '2')).toBe(2);
  });

  it('parses JSON-like array strings', () => {
    expect(parseSpecFieldValue('signers', "['alice', 'bob']")).toEqual(['alice', 'bob']);
  });
});

describe('buildAnswersFromForm', () => {
  it('merges parsed form values with suggested defaults', () => {
    const answers = buildAnswersFromForm(
      ['signers', 'threshold'],
      { signers: 'alice, bob' },
      { threshold: 2 },
    );
    expect(answers.signers).toEqual(['alice', 'bob']);
    expect(answers.threshold).toBe(2);
  });
});

describe('buildAllSuggestedAnswers', () => {
  it('collects all missing keys from suggested_default', () => {
    const answers = buildAllSuggestedAnswers(['signers', 'threshold'], {
      signers: ['alice', 'bob', 'carol'],
      threshold: 2,
    });
    expect(answers).toEqual({
      signers: ['alice', 'bob', 'carol'],
      threshold: 2,
    });
  });
});

describe('architectMessageForChat', () => {
  it('strips duplicate progress line from message', () => {
    const progress = 'Progress: 0/2 details — next: signers';
    const message = `${progress}\nWho are the signers?`;
    expect(architectMessageForChat(message, progress)).toBe('Who are the signers?');
  });
});
