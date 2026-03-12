const chatStore = new Map();

const MAX_MESSAGES = 50;

export const getOrCreateChat = (chatId) => {
  const id = chatId ?? globalThis.crypto.randomUUID();
  if (!chatStore.has(id)) {
    chatStore.set(id, []);
  }
  return { chatId: id, messages: chatStore.get(id) };
};

export const appendMessage = (chatId, role, content) => {
  const entry = { role, content, timestamp: Date.now() };
  const messages = chatStore.get(chatId) ?? [];
  messages.push(entry);
  if (messages.length > MAX_MESSAGES) {
    messages.splice(0, messages.length - MAX_MESSAGES);
  }
  chatStore.set(chatId, messages);
  return entry;
};

export const getHistory = (chatId) => {
  return chatStore.get(chatId) ?? [];
};
