export const pusherChannels = {
  app: () => 'presence-app',
  chat: (chatId: string) => `private-chat.${chatId}`,
  user: (userId: string) => `presence-user.${userId}`,
}
