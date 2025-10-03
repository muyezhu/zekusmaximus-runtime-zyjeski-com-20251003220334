import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StateNormalizer } from '../../../lib/engine/StateNormalizer.js';

describe('StateNormalizer', () => {
  let normalizer;

  beforeEach(() => {
    normalizer = new StateNormalizer();
  });

  describe('normalizeState', () => {
    it('should return default structure for null/undefined input', () => {
      const result = normalizer.normalizeState(null);
      
      expect(result).toEqual({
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
      });
    });

    it('should preserve valid state data', () => {
      const validState = {
        id: 'test-character',
        consciousness: {
          processes: [
            { id: 'proc1', name: 'Test Process', status: 'running' }
          ],
          memory: {
            capacity: { allocated: 1000, available: 9000, reserved: 1000, total: 10000 },
            pools: { shortTerm: 100, longTerm: 200, traumatic: 0, suppressed: 0, procedural: 50 },
            totalMemories: 350,
            compressionRatio: 0.8,
            fragmentationLevel: 0.1,
            emotionalIndexes: 25,
            isInitialized: true,
            debuggableIssues: {
              memoryLeaks: [],
              corruptedMemories: [],
              fragmentedMemories: [],
              highPressureWarning: false
            }
          },
          resources: {
            threads: { active: 5, max: 10 }
          }
        },
        otherProperty: 'test-value'
      };

      const result = normalizer.normalizeState(validState);
      
      expect(result.id).toBe('test-character');
      expect(result.otherProperty).toBe('test-value');
      expect(result.processes).toEqual(validState.consciousness.processes);
      expect(result.consciousness.memory).toEqual(validState.consciousness.memory);
      expect(result.threads).toEqual([validState.consciousness.resources.threads]);
      expect(result.system_errors).toEqual([]);
    });

    it('should fill in missing fields with defaults', () => {
      const partialState = {
        consciousness: {
          processes: [{ id: 'proc1', name: 'Test Process' }]
          // Missing memory and resources
        }
      };

      const result = normalizer.normalizeState(partialState);
      
      expect(result.processes).toEqual(partialState.consciousness.processes);
      expect(result.system_errors).toEqual([]);
      expect(result.threads).toEqual([]);
      expect(result.consciousness.memory).toEqual(normalizer.getDefaultMemoryStructure());
    });

    it('should handle empty consciousness object', () => {
      const emptyState = {
        consciousness: {}
      };

      const result = normalizer.normalizeState(emptyState);
      
      expect(result.processes).toEqual([]);
      expect(result.system_errors).toEqual([]);
      expect(result.threads).toEqual([]);
      expect(result.consciousness.memory).toEqual(normalizer.getDefaultMemoryStructure());
    });

    it('should handle state without consciousness property', () => {
      const stateWithoutConsciousness = {
        id: 'test-character',
        someOtherProperty: 'value'
      };

      const result = normalizer.normalizeState(stateWithoutConsciousness);
      
      expect(result.id).toBe('test-character');
      expect(result.someOtherProperty).toBe('value');
      expect(result.processes).toEqual([]);
      expect(result.system_errors).toEqual([]);
      expect(result.threads).toEqual([]);
      expect(result.consciousness.memory).toEqual(normalizer.getDefaultMemoryStructure());
    });

    it('should handle invalid data gracefully', () => {
      const invalidState = {
        consciousness: {
          processes: 'not-an-array',
          memory: null,
          resources: {
            threads: 'not-an-object'
          }
        }
      };

      const result = normalizer.normalizeState(invalidState);
      
      expect(result.processes).toEqual([]);
      expect(result.threads).toEqual([]);
      expect(result.consciousness.memory).toEqual(normalizer.getDefaultMemoryStructure());
    });

    it('should preserve existing system_errors if present', () => {
      const stateWithErrors = {
        system_errors: [
          { type: 'test-error', message: 'Test error message' }
        ],
        consciousness: {
          processes: []
        }
      };

      const result = normalizer.normalizeState(stateWithErrors);
      
      expect(result.system_errors).toEqual([]); // Should be reset to empty array
    });

    it('should handle threads array correctly', () => {
      const stateWithThreads = {
        consciousness: {
          resources: {
            threads: { active: 3, max: 8 }
          }
        }
      };

      const result = normalizer.normalizeState(stateWithThreads);
      
      expect(result.threads).toEqual([{ active: 3, max: 8 }]);
    });
  });

  describe('getDefaultMemoryStructure', () => {
    it('should return consistent default memory structure', () => {
      const defaultMemory = normalizer.getDefaultMemoryStructure();
      
      expect(defaultMemory).toEqual({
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
      });
    });
  });

  describe('getDefaultState', () => {
    it('should return consistent default state structure', () => {
      const defaultState = normalizer.getDefaultState();
      
      expect(defaultState).toEqual({
        processes: [],
        system_errors: [],
        threads: [],
        consciousness: {
          memory: normalizer.getDefaultMemoryStructure()
        }
      });
    });
  });

  describe('edge cases', () => {
    it('should handle deeply nested invalid data', () => {
      const deeplyNestedState = {
        consciousness: {
          processes: [{ id: 'proc1' }],
          memory: {
            capacity: { allocated: 'invalid', available: null },
            pools: 'not-an-object'
          },
          resources: {
            threads: { active: 'invalid', max: undefined }
          }
        }
      };

      const result = normalizer.normalizeState(deeplyNestedState);
      
      expect(result.processes).toEqual([{ id: 'proc1' }]);
      expect(result.threads).toEqual([{ active: 'invalid', max: undefined }]);
      expect(result.consciousness.memory).toEqual(normalizer.getDefaultMemoryStructure());
    });

    it('should handle circular references gracefully', () => {
      const circularState = {
        consciousness: {
          processes: []
        }
      };
      
      // Create a circular reference
      circularState.consciousness.self = circularState.consciousness;

      const result = normalizer.normalizeState(circularState);
      
      expect(result.processes).toEqual([]);
      expect(result.consciousness.memory).toEqual(normalizer.getDefaultMemoryStructure());
    });
  });
});