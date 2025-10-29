// Service factory for dependency injection and service instantiation
import { GameManagerService } from './GameManagerService';
import { LobbyManagerService } from './LobbyManagerService';
import { NotificationManagerService } from './NotificationManagerService';
import { StatisticsManagerService } from './StatisticsManagerService';
import { GameEngineAdapterService } from './GameEngineAdapterService';
import { CleanupManagerService } from './CleanupManagerService';
import {
  GameManager,
  LobbyManager,
  NotificationManager,
  StatisticsManager,
  GameEngineAdapter,
  CleanupManager
} from './interfaces';

export class ServiceFactory {
  private gameManager?: GameManager;
  private lobbyManager?: LobbyManager;
  private notificationManager?: NotificationManager;
  private statisticsManager?: StatisticsManager;
  private gameEngineAdapter?: GameEngineAdapter;
  private cleanupManager?: CleanupManager;

  constructor(
    private redis: any,
    private reddit: any
  ) {}

  getGameManager(): GameManager {
    if (!this.gameManager) {
      this.gameManager = new GameManagerService(
        this.redis, 
        this.getNotificationManager(),
        this.getCleanupManager(),
        this.getGameEngineAdapter()
      );
    }
    return this.gameManager;
  }

  getLobbyManager(): LobbyManager {
    if (!this.lobbyManager) {
      this.lobbyManager = new LobbyManagerService(this.redis);
    }
    return this.lobbyManager;
  }

  getNotificationManager(): NotificationManager {
    if (!this.notificationManager) {
      this.notificationManager = new NotificationManagerService(this.reddit);
    }
    return this.notificationManager;
  }

  getStatisticsManager(): StatisticsManager {
    if (!this.statisticsManager) {
      this.statisticsManager = new StatisticsManagerService(this.redis);
    }
    return this.statisticsManager;
  }

  getGameEngineAdapter(): GameEngineAdapter {
    if (!this.gameEngineAdapter) {
      this.gameEngineAdapter = new GameEngineAdapterService();
    }
    return this.gameEngineAdapter;
  }

  getCleanupManager(): CleanupManager {
    if (!this.cleanupManager) {
      this.cleanupManager = new CleanupManagerService(this.redis);
    }
    return this.cleanupManager;
  }

  // Method to create all services at once for testing
  createAllServices() {
    return {
      gameManager: this.getGameManager(),
      lobbyManager: this.getLobbyManager(),
      notificationManager: this.getNotificationManager(),
      statisticsManager: this.getStatisticsManager(),
      gameEngineAdapter: this.getGameEngineAdapter(),
      cleanupManager: this.getCleanupManager()
    };
  }
}
