/**
 * Development logging utilities
 */

export const devLog = (tag: string, ...args: any[]) => {
  if (__DEV__) {
    console.log(`[TryOn:${tag}]`, ...args);
  }
};

export const devLogError = (tag: string, ...args: any[]) => {
  if (__DEV__) {
    console.error(`[TryOn:${tag}]`, ...args);
  }
};
