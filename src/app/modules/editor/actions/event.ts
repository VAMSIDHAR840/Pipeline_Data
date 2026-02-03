
import { IEvent } from '../model/event.model';

export const ADD_EVENT = 'ADD_EVENT';
export const ADD_EVENT_SUCCESS = 'ADD_EVENT_SUCCESS';
export const ADD_EVENT_FAIL = 'ADD_EVENT_FAIL';
export const UPDATE_EVENT = 'UPDATE_EVENT';
export const UPDATE_EVENT_SUCCESS = 'UPDATE_EVENT_SUCCESS';
export const UPDATE_EVENT_FAIL = 'UPDATE_EVENT_FAIL';
export const RESET_UPDATE_EVENT = 'RESET_UPDATE_EVENT';
export const REMOVE_EVENT = 'REMOVE_EVENT';
export const FLUSH_EVENT = 'FLUSH_EVENT';
export const REMOVE_EVENT_SUCCESS = 'REMOVE_EVENT_SUCCESS';
export const FLUSH_EVENT_SUCCESS = 'FLUSH_EVENT_SUCCESS';
export const REMOVE_EVENT_FAIL = 'REMOVE_EVENT_FAIL';
export const FLUSH_EVENT_FAIL = 'FLUSH_EVENT_FAIL';
export const LOAD = 'LOAD';
export const LOAD_SUCCESS = 'LOAD_SUCCESS';
export const LOAD_FAIL = 'LOAD_FAIL';
export const RESET_EVENT = 'RESET_EVENT';
export const GET_SHARED_EVENT = 'GET_SHARED_EVENT';
export const GET_SHARED_EVENT_SUCCESS = 'GET_SHARED_EVENT_SUCCESS';


/**
 * Add Event Actions
 */
export class AddEvent {
  readonly type = ADD_EVENT;
  constructor(public payload: IEvent) { }
}

export class AddEventSuccess {
  readonly type = ADD_EVENT_SUCCESS;
  constructor(public payload: any) { }
}

export class AddEventFail {
  readonly type = ADD_EVENT_FAIL;
  constructor(public payload: any) { }
}

export class UpdateEvent {
  readonly type = UPDATE_EVENT;
  constructor(public payload: IEvent) { }
}

export class UpdateEventSuccess {
  readonly type = UPDATE_EVENT_SUCCESS;
  constructor(public payload: any) { }
}

export class UpdateEventFail {
  readonly type = UPDATE_EVENT_FAIL;
  constructor(public payload: any) { }
}

/**
 * Reset Update Event
 */
export class ResetUpdateEvent {
  readonly type = RESET_UPDATE_EVENT;
  constructor() { }
}

export class FlushEvent {
  readonly type = FLUSH_EVENT;
  constructor(public payload: any) { }
}

/**
 * Remove Event Actions
 */
export class RemoveEvent {
  readonly type = REMOVE_EVENT;
  constructor(public payload: any) { }
}

export class RemoveEventSuccess {
  readonly type = REMOVE_EVENT_SUCCESS;
  constructor(public payload: IEvent) { }
}

export class FlushEventSuccess {
  readonly type = FLUSH_EVENT_SUCCESS;
  constructor(public payload: IEvent) { }
}

export class RemoveEventFail {
  readonly type = REMOVE_EVENT_FAIL;
  constructor(public payload: IEvent) { }
}

export class FlushEventFail {
  readonly type = FLUSH_EVENT_FAIL;
  constructor(public payload: IEvent) { }
}

/**
 * Load Event Actions
 */
export class Load {
  readonly type = LOAD;
  constructor(public payload: string) { }
}

export class LoadSuccess {
  readonly type = LOAD_SUCCESS;
  constructor(public payload: any) { }
}

export class LoadFail {
  readonly type = LOAD_FAIL;
  constructor(public payload: any) { }
}

export class ResetEvent {
  readonly type = RESET_EVENT;
  constructor() { }
}

// export class GetSharedEventSuccess {
//   readonly type = GET_SHARED_EVENT_SUCCESS;
//   constructor(public payload: any) { }
// }

// export class GetSharedEvent {
//   readonly type = GET_SHARED_EVENT;
//   constructor(public payload: any) { }
// }

export type EventActions =
  | AddEvent
  | AddEventSuccess
  | AddEventFail
  | UpdateEvent
  | UpdateEventSuccess
  | UpdateEventFail
  | ResetUpdateEvent
  | RemoveEvent
  | RemoveEventSuccess
  | FlushEventSuccess
  | RemoveEventFail
  | FlushEventFail
  | Load
  | LoadSuccess
  | LoadFail
  | FlushEvent
  | ResetEvent;
  // | GetSharedEvent
  // | GetSharedEventSuccess;