import { ServiceId } from './types.js';

export enum CircuitState {
  Closed,   // Normal operation
  Open,     // Failing, stop requests
  HalfOpen  // Testing for recovery
}

export interface CircuitBreakerConfig {
  failureThreshold: number;    // Number of failures before opening
  recoveryTimeout: number;     // Time to wait before half-opening (ms)
  successThreshold: number;    // Number of successes before closing
}

export class CircuitBreaker {
  private state: CircuitState = CircuitState.Closed;
  private failures = 0;
  private successes = 0;
  private lastFailureTime = 0;

  constructor(private serviceId: ServiceId, private config: CircuitBreakerConfig) {}

  public async execute<T>(action: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.Open) {
      if (Date.now() - this.lastFailureTime > this.config.recoveryTimeout) {
        this.state = CircuitState.HalfOpen;
      } else {
        throw new Error(`Circuit breaker open for service ${this.serviceId}`);
      }
    }

    try {
      const result = await action();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess() {
    if (this.state === CircuitState.HalfOpen) {
      this.successes++;
      if (this.successes >= this.config.successThreshold) {
        this.state = CircuitState.Closed;
        this.failures = 0;
      }
    } else {
      this.failures = 0;
    }
  }

  private onFailure() {
    this.failures++;
    this.lastFailureTime = Date.now();

    if (this.state === CircuitState.HalfOpen || this.failures >= this.config.failureThreshold) {
      this.state = CircuitState.Open;
    }
  }

  public getState(): CircuitState {
    return this.state;
  }
}
