import { ChatState } from "./chat-data/chat.reducer";
import { JobState } from "./chat-message/message.reducer";

export interface AppState {
    chat: ChatState
    message: JobState
}