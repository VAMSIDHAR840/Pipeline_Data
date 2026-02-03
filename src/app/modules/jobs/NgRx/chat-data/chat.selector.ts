import {  createSelectorFactory, defaultMemoize } from "@ngrx/store";
import { AppState } from "../app.state";
import { ChatState } from "./chat.reducer";
import { isEqual } from "lodash";


export const selectChatValues = (state: AppState) => state.chat

export const selectMetadataandValues = createSelectorFactory(
    (proj) => defaultMemoize(proj, isEqual))(selectChatValues,
        (state: ChatState) => ({ chatMetaData: state.chatMetaData, chatValues: state.chatValues })
    );