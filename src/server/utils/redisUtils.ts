// Redis utility functions for data management and operations
import { RedisStorage } from '../models/RedisModels';

// TTL constants for different data types
export const TTL_CONSTANTS = {
  GAME_SESSION: 24 * 60 * 60, // 24 hours
  LOBBY: 2 * 60 * 60, // 2 hours
  PLAYER_SESSION: 60 * 60, // 1 hour
  PLAYER_STATS: 365 * 24 * 60 * 60, // 1 year
  LEADERBOARD: 24 * 60 * 60, // 24 hours
  TEMPORARY_DATA: 5 * 60, // 5 minutes
} as const;

// Redis connection and initialization utilities
export function createRedisStorage(redisClient: any): RedisStorage {
  return new RedisStorage(redisClient);
}

// Time and expiration utilities
export function setRedisExpiration(ttlSeconds: number): number {
  return Math.floor(Date.now() / 1000) + ttlSeconds;
}

export function isRedisKeyExpired(expirationTimestamp: number): boolean {
  return Date.now() / 1000 > expirationTimestamp;
}

export function calculateTTL(expirationDate: Date): number {
  const ttlMs = expirationDate.getTime() - Date.now();
  return Math.max(0, Math.floor(ttlMs / 1000));
}

export function addTimeToDate(date: Date, seconds: number): Date {
  return new Date(date.getTime() + (seconds * 1000));
}

// Redis key pattern utilities
export function generateGameId(): string {
  return `game_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function generateLobbyId(): string {
  return `lobby_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Validation utilities for Redis data
export function validateGameId(gameId: string): boolean {
  return /^game_\d+_[a-z0-9]{9}$/.test(gameId);
}

export function validateLobbyId(lobbyId: string): boolean {
  return /^lobby_\d+_[a-z0-9]{9}$/.test(lobbyId);
}

export function validateUsername(username: string): boolean {
  return /^[a-zA-Z0-9_-]{3,20}$/.test(username);
}

// Batch operation utilities
export interface BatchOperation {
  type: 'set' | 'del' | 'sadd' | 'srem' | 'expire';
  key: string;
  value?: any;
  ttl?: number;
}

export async function executeBatchOperations(
  redisClient: any, 
  operations: BatchOperation[]
): Promise<void> {
  const pipeline = redisClient.pipeline();
  
  for (const op of operations) {
    switch (op.type) {
      case 'set':
        if (op.ttl) {
          pipeline.set(op.key, op.value, 'EX', op.ttl);
        } else {
          pipeline.set(op.key, op.value);
        }
        break;
      case 'del':
        pipeline.del(op.key);
        break;
      case 'sadd':
        pipeline.sadd(op.key, op.value);
        break;
      case 'srem':
        pipeline.srem(op.key, op.value);
        break;
      case 'expire':
        pipeline.expire(op.key, op.ttl || 3600);
        break;
    }
  }
  
  await pipeline.exec();
}

// Error handling utilities for Redis operations
export class RedisError extends Error {
  constructor(
    message: string,
    public operation: string,
    public key?: string,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'RedisError';
  }
}

export function handleRedisError(error: any, operation: string, key?: string): never {
  if (error instanceof RedisError) {
    throw error;
  }
  
  const message = `Redis ${operation} failed${key ? ` for key: ${key}` : ''}`;
  throw new RedisError(message, operation, key, error);
}

// Monitoring and health check utilities
export async function checkRedisHealth(redisClient: any): Promise<boolean> {
  try {
    const result = await redisClient.ping();
    return result === 'PONG';
  } catch (error) {
    return false;
  }
}

export async function getRedisInfo(redisClient: any): Promise<Record<string, any>> {
  try {
    const info = await redisClient.info();
    const lines = info.split('\r\n');
    const result: Record<string, any> = {};
    
    for (const line of lines) {
      if (line.includes(':')) {
        const [key, value] = line.split(':');
        result[key] = value;
      }
    }
    
    return result;
  } catch (error) {
    throw new RedisError('Failed to get Redis info', 'info', undefined, error);
  }
}

// Memory and performance utilities
export async function getRedisMemoryUsage(redisClient: any): Promise<{
  used: number;
  peak: number;
  fragmentation: number;
}> {
  try {
    const info = await getRedisInfo(redisClient);
    return {
      used: parseInt(info.used_memory || '0'),
      peak: parseInt(info.used_memory_peak || '0'),
      fragmentation: parseFloat(info.mem_fragmentation_ratio || '1.0')
    };
  } catch (error) {
    throw new RedisError('Failed to get memory usage', 'memory_info', undefined, error);
  }
}

export async function optimizeRedisMemory(redisClient: any): Promise<void> {
  try {
    // Run memory optimization commands
    await redisClient.memory('purge');
  } catch (error) {
    // Memory optimization is best-effort, don't throw on failure
    console.warn('Redis memory optimization failed:', error);
  }
}
