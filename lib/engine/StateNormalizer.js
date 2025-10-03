import { warn } from '../logger.js';

export class StateNormalizer {
  /**
   * Validates and normalizes the consciousness state data.
   * Ensures a consistent data structure is returned.
   * @param {object} rawState - The raw state object from a consciousness instance.
   * @returns {object} The normalized state.
   */
  normalizeState(rawState) {
    if (!rawState) {
      warn('StateNormalizer', 'Received a null or undefined rawState. Returning default structure.');
      rawState = {};
    }

    const normalizedState = {
      ...rawState,
      // Ensure processes is available at the top level
      processes: rawState.consciousness?.processes || [],
      system_errors: [],
      threads: rawState.consciousness?.resources?.threads ? [rawState.consciousness.resources.threads] : [],
      // Preserve the nested consciousness structure
      consciousness: {
        ...(rawState.consciousness || {}),
        memory: rawState.consciousness?.memory || {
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

    return normalizedState;
  }
}

export default StateNormalizer;