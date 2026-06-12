export interface ISandbox {
  execute<T>(fn: () => T): T;
  wrap<T>(fn: () => T): () => T;
}

export class SimpleSandbox implements ISandbox {
  execute<T>(fn: () => T): T {
    try {
      return fn();
    } catch (error) {
      console.error(`[Sandbox] Execution error: ${error}`);
      throw error;
    }
  }

  wrap<T>(fn: () => T): () => T {
    return () => this.execute(fn);
  }
}
