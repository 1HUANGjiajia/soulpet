// 兼容旧引用：常量与 Prompt 构建器已拆分到 schema.js / prompts/*。
export { ALLOWED_MOODS } from './schema.js'
export { COMPANION_SYSTEM_PROMPT, buildCompanionMessages } from './prompts/reply.js'
export { EMOTION_SYSTEM_PROMPT, buildAnalysisMessages } from './prompts/analysis.js'
export { MEMORY_SYSTEM_PROMPT, buildMemoryMessages } from './prompts/memory.js'
export { CHAT_SYSTEM_PROMPT, buildChatMessages } from './prompts/chat.js'
