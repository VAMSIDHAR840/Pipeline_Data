import { createReducer, createSelector } from "@ngrx/store";
import { AppState } from "../app.state";
import { JobState } from "./message.reducer";


export const currentMessage = (state: AppState) => state.message

export const selectStoreMessage = createSelector(currentMessage, (state: JobState) => state.message)