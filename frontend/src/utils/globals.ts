/**
 * Global variables that should be accessible throughout the application
 */

// Define packageName in the global scope
if (typeof globalThis !== 'undefined' && !('packageName' in globalThis)) {
  (globalThis as any).packageName = 'Bug Bounty';
}

/**
 * Helper function to ensure packageName is defined
 * This can be used when a pure string reference to packageName is needed
 */
export function ensurePackageName() {
  // This ensures packageName exists in all contexts
  if (typeof globalThis !== 'undefined' && !('packageName' in globalThis)) {
    (globalThis as any).packageName = 'Bug Bounty';
  }
  return (globalThis as any).packageName || 'Bug Bounty';
}

// Export the package name as a constant as well
export const PACKAGE_NAME = 'Bug Bounty';

export default PACKAGE_NAME; 