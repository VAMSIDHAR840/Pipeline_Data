import { createReducer, on } from "@ngrx/store";
import { ITaskMetaData, ITaskMetaDataValues } from "../models/task-metadata.interface";
import * as chatActions from '../chat-data/chat.action'

export interface ChatState {
    chatMetaData: ITaskMetaData[],
    chatValues: ITaskMetaDataValues[]
}

export const intialState: ChatState = {
    chatMetaData: [],
    chatValues: []
}

export const chatReducer = createReducer(intialState,
    on(chatActions.allTasksData, (state, { taskData, metaData }) => {
        return {
            ...state,
            chatMetaData: taskData,
            chatValues: metaData
        }
    }),
    on(chatActions.clearTasksData, () => ({
        chatMetaData: [],
        chatValues: []
    }))
)