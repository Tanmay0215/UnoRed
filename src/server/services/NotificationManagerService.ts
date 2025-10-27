// Notification management service implementation
import { NotificationManager } from './interfaces';
import { UnoGameState } from '../../shared/types/api';
import { GameEvent } from '../../shared/types/game';
import { updateGamePost, createGameCompletionComment } from '../core/post';
import { context } from '@devvit/web/server';

export class NotificationManagerService implements NotificationManager {
  constructor(private reddit: any) {}

  async updateGamePost(gameId: string, gameState: UnoGameState): Promise<void> {
    try {
      const { postId } = context;
      if (!postId) {
        console.warn('No postId available in context for game post update');
        return;
      }

      // Update the post data with current game state
      await updateGamePost(postId, gameState);

      // If game is completed, create a completion comment
      if (gameState.gamePhase === 'finished' && gameState.winner) {
        const winnerPlayer = gameState.players.find(p => p.id === gameState.winner);
        if (winnerPlayer) {
          const playerUsernames = gameState.players.map(p => p.username);
          await createGameCompletionComment(
            postId,
            winnerPlayer.username,
            playerUsernames
          );
        }
      }
    } catch (error) {
      console.error('Failed to update game post:', error);
      // Don't throw error - post updates are not critical for game functionality
    }
  }

  async sendRedditMessage(username: string, message: string): Promise<void> {
    try {
      if (!this.reddit) {
        console.warn('Reddit instance not available for sending messages');
        return;
      }

      // Send a private message to the user
      await this.reddit.sendPrivateMessage({
        to: username,
        subject: 'UNO Game Notification',
        text: message,
      });
    } catch (error) {
      console.error('Failed to send Reddit message:', error);
      // Don't throw error - messages are not critical for game functionality
    }
  }

  async createGameComment(gameId: string, event: GameEvent): Promise<void> {
    try {
      const { postId } = context;
      if (!postId || !this.reddit) {
        console.warn('PostId or Reddit instance not available for creating comments');
        return;
      }

      let commentText = '';

      switch (event.type) {
        case 'player_joined':
          commentText = `🎮 u/${event.playerId} joined the UNO game!`;
          break;
        case 'player_left':
          commentText = `👋 u/${event.playerId} left the UNO game.`;
          break;
        case 'game_started':
          commentText = `🚀 UNO game has started! Let the cards fly! 🃏`;
          break;
        case 'uno_called':
          commentText = `🔥 u/${event.playerId} called UNO! Only one card left!`;
          break;
        case 'game_ended':
          if (event.data?.winner) {
            commentText = `🏆 Game over! Congratulations to u/${event.data.winner}!`;
          } else {
            commentText = `🎮 Game ended.`;
          }
          break;
        default:
          return; // Don't create comments for other event types
      }

      if (commentText) {
        await this.reddit.submitComment({
          id: postId,
          text: commentText,
        });
      }
    } catch (error) {
      console.error('Failed to create game comment:', error);
      // Don't throw error - comments are not critical for game functionality
    }
  }

  async notifyPlayerTurn(gameId: string, playerId: string): Promise<void> {
    try {
      // For turn notifications, we'll create a subtle comment rather than a private message
      // to avoid spamming users' inboxes
      const { postId } = context;
      if (!postId || !this.reddit) {
        console.warn('PostId or Reddit instance not available for turn notification');
        return;
      }

      // Create a turn notification comment
      const commentText = `⏰ It's u/${playerId}'s turn! 🎯`;
      
      await this.reddit.submitComment({
        id: postId,
        text: commentText,
      });
    } catch (error) {
      console.error('Failed to notify player turn:', error);
      // Don't throw error - notifications are not critical for game functionality
    }
  }
}
