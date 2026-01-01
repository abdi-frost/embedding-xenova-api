/**
 * Embedding Service Client
 * 
 * A utility for interacting with the embedding microservice.
 * Use this in your main Comic Compass application.
 */

interface EmbedResponse {
  embedding: number[];
  dimension: number;
  text: string;
}

interface BatchEmbedResponse {
  embeddings: number[][];
  count: number;
  dimension: number;
}

interface HealthResponse {
  status: string;
  timestamp: string;
  modelLoaded: boolean;
}

class EmbeddingServiceClient {
  private baseUrl: string;
  private timeout: number;

  constructor(baseUrl?: string, timeout = 30000) {
    this.baseUrl = baseUrl || process.env.EMBEDDING_SERVICE_URL || 'http://localhost:3001';
    this.timeout = timeout;
  }

  /**
   * Generate embedding for a single text
   */
  async embed(text: string): Promise<number[]> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseUrl}/embed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data: EmbedResponse = await response.json();
      return data.embedding;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Embedding request timeout');
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Generate embeddings for multiple texts
   */
  async embedBatch(texts: string[]): Promise<number[][]> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseUrl}/embed/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texts }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data: BatchEmbedResponse = await response.json();
      return data.embeddings;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Batch embedding request timeout');
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Check service health
   */
  async health(): Promise<HealthResponse> {
    const response = await fetch(`${this.baseUrl}/health`);
    
    if (!response.ok) {
      throw new Error(`Health check failed: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Check if service is ready
   */
  async isReady(): Promise<boolean> {
    try {
      const health = await this.health();
      return health.status === 'ok' && health.modelLoaded;
    } catch {
      return false;
    }
  }
}

// Export singleton instance
export const embeddingService = new EmbeddingServiceClient();

// Export class for custom instances
export { EmbeddingServiceClient };

// Export types
export type { EmbedResponse, BatchEmbedResponse, HealthResponse };
