// Lobby and game session types
export type LobbyStatus = 'open' | 'full' | 'started' | 'cancelled';

export interface LobbySettings {
  maxPlayers: number;
  isPrivate: boolean;
  allowSpectators: boolean;
  turnTimeLimit: number; // seconds
  customRules?: CustomRules;
}

export interface CustomRules {
  stackingDraw2: boolean;
  stackingDraw4: boolean;
  jumpInRule: boolean;
  sevenZeroRule: boolean;
  forcePlay: boolean;
}

export interface Lobby {
  id: string;
  subredditName: string;
  creatorUsername: string;
  players: string[];
  maxPlayers: number;
  settings: LobbySettings;
  status: LobbyStatus;
  createdAt: Date;
  expiresAt: Date;
}

import { GameEvent } from './game';

export interface GameSession {
  id: string;
  subredditName: string;
  players: string[];
  currentPlayer: string;
  gameEngineState: any; // Game engine specific state
  status: 'waiting' | 'active' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
  settings: LobbySettings;
  events: GameEvent[]; // Game events log
}
