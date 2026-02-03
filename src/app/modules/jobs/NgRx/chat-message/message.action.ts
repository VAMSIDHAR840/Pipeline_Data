import { createAction, props } from "@ngrx/store";

export const originalMessage = createAction("[Message Component] Added", props<{ message: string }>())

export const ClearingMessage = createAction("Message Compoent] Removed")