import { warn } from '../logger.js';

/**
 * StateNormalizer - Handles normalization and validation of consciousness state data
 * 
 * This class is responsible for ensuring that raw consciousness state data
 * is properly formatted and contains all required properties with appropriate defaults.
 */
export class StateNormalizer {
  constructor() {
    // No initialization needed for this pure function class
  }

  /**
   * Normalize raw consciousness state data
   * 
   * Ensures all required properties are present and properly formatted.
   * Provides default values for missing or invalid data.
   * 
   * @param {Object} rawState - The raw state data from consciousness instance
   * @returns {Object} Normalized state with all required properties
   */
  normalizeState(rawState) {
    if (!rawState) {
      warn('StateNormalizer: Received null/undefined rawState, returning default structure');
      return this.getDefaultState();
    }

    // Ensure all required properties are properly formatted
    const normalizedState = {
      ...rawState,
      // Ensure processes is available at the top level and is an array
      processes: Array.isArray(rawState.consciousness?.processes) ? rawState.consciousness.processes : [],
      system_errors: [],
      // Ensure threads is properly formatted
      threads: this.normalizeThreads(rawState.consciousness?.resources?.threads),
      // Preserve the nested consciousness structure
      consciousness: {
        ...rawState.consciousness,
        memory: this.normalizeMemory(rawState.consciousness?.memory)
      }
    };
    
    return normalizedState;
  }

  /**
   * Get default memory structure when memory data is missing
   * 
   * @returns {Object} Default memory structure
   */
  getDefaultMemoryStructure() {
    return {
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
  }

  /**
   * Normalize threads data
   * 
   * @param {*} threads - Threads data to normalize
   * @returns {Array} Normalized threads array
   */
  normalizeThreads(threads) {
    if (threads && typeof threads === 'object' && !Array.isArray(threads)) {
      return [threads];
    }
    return [];
  }

  /**
   * Normalize memory data
   * 
   * @param {*} memory - Memory data to normalize
   * @returns {Object} Normalized memory structure
   */
  normalizeMemory(memory) {
    if (!memory || typeof memory !== 'object' || Array.isArray(memory)) {
      return this.getDefaultMemoryStructure();
    }

    // Validate memory structure and provide defaults for invalid fields
    return {
      capacity: this.normalizeMemoryCapacity(memory.capacity),
      pools: this.normalizeMemoryPools(memory.pools),
      totalMemories: typeof memory.totalMemories === 'number' ? memory.totalMemories : 0,
      compressionRatio: typeof memory.compressionRatio === 'number' ? memory.compressionRatio : 1,
      fragmentationLevel: typeof memory.fragmentationLevel === 'number' ? memory.fragmentationLevel : 0,
      emotionalIndexes: typeof memory.emotionalIndexes === 'number' ? memory.emotionalIndexes : 0,
      isInitialized: typeof memory.isInitialized === 'boolean' ? memory.isInitialized : true,
      debuggableIssues: this.normalizeDebuggableIssues(memory.debuggableIssues)
    };
  }

  /**
   * Normalize memory capacity data
   * 
   * @param {*} capacity - Capacity data to normalize
   * @returns {Object} Normalized capacity structure
   */
  normalizeMemoryCapacity(capacity) {
    if (!capacity || typeof capacity !== 'object' || Array.isArray(capacity)) {
      return { allocated: 0, available: 10000, reserved: 1000, total: 10000 };
    }

    return {
      allocated: typeof capacity.allocated === 'number' ? capacity.allocated : 0,
      available: typeof capacity.available === 'number' ? capacity.available : 10000,
      reserved: typeof capacity.reserved === 'number' ? capacity.reserved : 1000,
      total: typeof capacity.total === 'number' ? capacity.total : 10000
    };
  }

  /**
   * Normalize memory pools data
   * 
   * @param {*} pools - Pools data to normalize
   * @returns {Object} Normalized pools structure
   */
  normalizeMemoryPools(pools) {
    if (!pools || typeof pools !== 'object' || Array.isArray(pools)) {
      return { shortTerm: 0, longTerm: 0, traumatic: 0, suppressed: 0, procedural: 0 };
    }

    return {
      shortTerm: typeof pools.shortTerm === 'number' ? pools.shortTerm : 0,
      longTerm: typeof pools.longTerm === 'number' ? pools.longTerm : 0,
      traumatic: typeof pools.traumatic === 'number' ? pools.traumatic : 0,
      suppressed: typeof pools.suppressed === 'number' ? pools.suppressed : 0,
      procedural: typeof pools.procedural === 'number' ? pools.procedural : 0
    };
  }

  /**
   * Normalize debuggable issues data
   * 
   * @param {*} issues - Issues data to normalize
   * @returns {Object} Normalized issues structure
   */
  normalizeDebuggableIssues(issues) {
    if (!issues || typeof issues !== 'object' || Array.isArray(issues)) {
      return {
        memoryLeaks: [],
        corruptedMemories: [],
        fragmentedMemories: [],
        highPressureWarning: false
      };
    }

    return {
      memoryLeaks: Array.isArray(issues.memoryLeaks) ? issues.memoryLeaks : [],
      corruptedMemories: Array.isArray(issues.corruptedMemories) ? issues.corruptedMemories : [],
      fragmentedMemories: Array.isArray(issues.fragmentedMemories) ? issues.fragmentedMemories : [],
      highPressureWarning: typeof issues.highPressureWarning === 'boolean' ? issues.highPressureWarning : false
    };
  }

  /**
   * Get default state structure when no state data is provided
   * 
   * @returns {Object} Default state structure
   */
  getDefaultState() {
    return {
      processes: [],
      system_errors: [],
      threads: [],
      consciousness: {
        memory: this.getDefaultMemoryStructure()
      }
    };
  }
}

export default StateNormalizer;