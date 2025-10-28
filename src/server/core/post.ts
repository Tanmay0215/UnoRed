import { context, reddit } from '@devvit/web/server';
import { UnoGameState } from '../../shared/types/api';

export interface UnoPostData {
  gameState: 'lobby' | 'active' | 'completed';
  gameId?: string;
  playerCount: number;
  winner?: string;
  completedAt?: string;
  hostUsername?: string;
  [key: string]: any; // Index signature for JsonObject compatibility
}

export const createUnoGamePost = async (hostUsername?: string): Promise<any> => {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('subredditName is required');
  }

  const postData: UnoPostData = {
    gameState: 'lobby',
    playerCount: 0,
    ...(hostUsername && { hostUsername }),
  };

  return await reddit.submitCustomPost({
    splash: {
      // UNO Game Splash Screen Configuration
      appDisplayName: 'UNO Game',
      backgroundUri: 'default-splash.png',
      buttonLabel: 'Join UNO Game',
      description: 'Play the classic UNO card game with other Reddit users!',
      heading: 'UNO - The Classic Card Game',
      appIconUri: 'default-icon.png',
    },
    postData: postData as any,
    subredditName: subredditName,
    title: hostUsername ? `UNO Game hosted by u/${hostUsername}` : 'UNO Game - Join Now!',
  });
};

export const updateGamePost = async (postId: string, gameState: UnoGameState): Promise<void> => {
  try {
    // Note: updateCustomPost may not be available in current Devvit version
    // This function serves as a placeholder for future implementation
    console.log('Game state updated:', {
      postId,
      gamePhase: gameState.gamePhase,
      playerCount: gameState.players.length,
      winner: gameState.winner
    });

    // Add a comment to the post for major game events
    if (gameState.gamePhase === 'finished' && gameState.winner) {
      const winnerPlayer = gameState.players.find(p => p.id === gameState.winner);
      if (winnerPlayer) {
        await reddit.submitComment({
          id: postId as `t3_${string}`,
          text: `🎉 Game completed! Congratulations to u/${winnerPlayer.username} for winning this UNO game!`,
        });
      }
    }
  } catch (error) {
    console.error('Failed to update game post:', error);
    // Don't throw error to avoid breaking game flow
  }
};

export const createGameCompletionComment = async (
  postId: string, 
  winner: string, 
  players: string[],
  gameDuration?: number
): Promise<void> => {
  try {
    const durationText = gameDuration 
      ? ` The game lasted ${Math.round(gameDuration / 60000)} minutes.`
      : '';
    
    const playersText = players.length > 2 
      ? `Players: ${players.map(p => `u/${p}`).join(', ')}`
      : '';

    const commentText = `🎮 **UNO Game Results** 🎮\n\n` +
      `🏆 Winner: u/${winner}\n\n` +
      (playersText ? `${playersText}\n\n` : '') +
      `${durationText}\n\n` +
      `Thanks for playing UNO on Reddit! 🃏`;

    await reddit.submitComment({
      id: postId as `t3_${string}`,
      text: commentText,
    });
  } catch (error) {
    console.error('Failed to create game completion comment:', error);
  }
};

// Legacy function for backward compatibility
export const createPost = async () => {
  const username = await reddit.getCurrentUsername();
  return createUnoGamePost(username || undefined);
};
