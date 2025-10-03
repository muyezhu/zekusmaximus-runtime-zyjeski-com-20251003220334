import { describe, it, expect, beforeEach } from 'vitest';
import { StateNormalizer } from '../../lib/engine/StateNormalizer.js';

// Mock the logger to prevent console output during tests
vi.mock('../../lib/logger.js', () => ({
  warn: () => {},
}));

describe('StateNormalizer', () => {
  let stateNormalizer;

  beforeEach(() => {
    stateNormalizer = new StateNormalizer();
  });

  it('should return a default structure for a null or undefined state', () => {
    const defaultStructure = {
      processes: [],
      system_errors: [],
      threads: [],
      consciousness: {
        memory: {
          capacity: { allocated: 0, available: 10000, reserved: 1000, total: 10000 },
          pools: { shortTerm: 0, longTerm: 0, traumatic: 0, suppressed: 0, procedural: 0 },
          totalMemories: 0,
          compressionRatio: 1,
          fragmentationLevel: 0,
          emotionalIndexes: 0,
          isInitialized: true,
          debuggableIssues: {
            memoryLeaks: [],
            corruptedMemories: [],
            fragmentedMemories: [],
            highPressureWarning: false
          }
        }
      }
    };

    expect(stateNormalizer.normalizeState(null)).toEqual(defaultStructure);
    expect(stateNormalizer.normalizeState(undefined)).toEqual(defaultStructure);
  });

  it('should preserve all data in a valid state', () => {
    const validState = {
      characterId: 'test-char',
      consciousness: {
        processes: [{ id: 'p1', name: 'test-process' }],
        resources: {
          threads: 5
        },
        memory: {
          capacity: { allocated: 500, available: 9500, reserved: 1000, total: 10000 },
          pools: { shortTerm: 10, longTerm: 5, traumatic: 1, suppressed: 0, procedural: 2 },
          totalMemories: 18,
          compressionRatio: 0.9,
          fragmentationLevel: 0.1,
          emotionalIndexes: 5,
          isInitialized: true,
          debuggableIssues: {
            memoryLeaks: ['leak1'],
            corruptedMemories: [],
            fragmentedMemories: [],
            highPressureWarning: false
          }
        }
      }
    };

    const normalized = stateNormalizer.normalizeState(validState);

    expect(normalized.characterId).toBe('test-char');
    expect(normalized.processes).toEqual([{ id: 'p1', name: 'test-process' }]);
    expect(normalized.threads).toEqual([5]);
    expect(normalized.consciousness.memory.totalMemories).toBe(18);
    expect(normalized.consciousness.memory.debuggableIssues.memoryLeaks).toEqual(['leak1']);
  });

  it('should fill in missing fields in a partial state', () => {
    const partialState = {
      characterId: 'partial-char',
      consciousness: {
        processes: [{ id: 'p1', name: 'partial-process' }]
        // memory and resources are missing
      }
    };

    const normalized = stateNormalizer.normalizeState(partialState);

    expect(normalized.characterId).toBe('partial-char');
    expect(normalized.processes).toEqual([{ id: 'p1', name: 'partial-process' }]);
    expect(normalized.threads).toEqual([]); // Default value
    expect(normalized.consciousness.memory).toBeDefined();
    expect(normalized.consciousness.memory.totalMemories).toBe(0); // Default value
    expect(normalized.consciousness.memory.capacity.total).toBe(10000); // Default value
  });

  it('should handle invalid data gracefully by spreading the value', () => {
    const invalidState = {
      consciousness: 'not-an-object'
    };

    const normalized = stateNormalizer.normalizeState(invalidState);

    // It should not throw an error. The original behavior spreads the string
    // into a character-indexed object and merges the default memory object.
    expect(normalized).toBeDefined();
    expect(normalized.processes).toEqual([]);
    expect(normalized.threads).toEqual([]);

    const expectedConsciousness = { ...'not-an-object' };
    expectedConsciousness.memory = {
      capacity: { allocated: 0, available: 10000, reserved: 1000, total: 10000 },
      pools: { shortTerm: 0, longTerm: 0, traumatic: 0, suppressed: 0, procedural: 0 },
      totalMemories: 0,
      compressionRatio: 1,
      fragmentationLevel: 0,
      emotionalIndexes: 0,
      isInitialized: true,
      debuggableIssues: {
        memoryLeaks: [],
        corruptedMemories: [],
        fragmentedMemories: [],
        highPressureWarning: false
      }
    };
    
    expect(normalized.consciousness).toEqual(expectedConsciousness);
  });
  
  it('should handle an empty object as rawState', () => {
    const emptyState = {};
    const normalized = stateNormalizer.normalizeState(emptyState);

    expect(normalized.processes).toEqual([]);
    expect(normalized.threads).toEqual([]);
    expect(normalized.consciousness).toBeDefined();
    expect(normalized.consciousness.memory).toBeDefined();
    expect(normalized.consciousness.memory.isInitialized).toBe(true);
  });
});