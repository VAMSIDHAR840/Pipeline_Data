import { createReducer, on } from "@ngrx/store"
import * as MessageAction from '../chat-message/message.action'

export interface JobState {
    message: string | null
}

export const initialValue: JobState = {
    message: null
}

export const messageReducer = createReducer(initialValue,
    on(MessageAction.originalMessage, (state, { message }) => ({
        ...state, message
    })),
    on(MessageAction.originalMessage, (state) => ({
        ...state,
        message: null
    }))
)