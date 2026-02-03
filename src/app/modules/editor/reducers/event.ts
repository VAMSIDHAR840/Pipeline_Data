import * as eventActions from '../actions/event';

const initialState = {
  success: false,
  data: [],
  sharedEvents: [],
  message: '',
  isCloseDialog: false,
  isDeleted: false
};

export function EventReducer(state = initialState, action: eventActions.EventActions) {
  switch (action.type) {
    case eventActions.LOAD_SUCCESS: {
      state = { ...state, ...action.payload };
      state.isCloseDialog = false;
      return state;
    }
    case eventActions.ADD_EVENT_SUCCESS: {
      if (action.payload && action.payload.success) {
        if (state && state.hasOwnProperty('data')) {
          state['data'].push(action.payload.data);
        } else {
          action.payload.data = [action.payload.data];
          state = { ...state, ...action.payload };
        }
        state = { ...state, message: '' };
        state.isCloseDialog = true;
      } else {
        state = { ...state, message: action.payload.message };
        state.isCloseDialog = false;
      }
      return state;
    }
    case eventActions.UPDATE_EVENT_SUCCESS: {
      if (action.payload && action.payload.success) {
        if (state && state.hasOwnProperty('data')) {
          const idx = state.data.findIndex(i => i.eventName === action.payload.data.eventName);
          state.data[idx].displayName = action.payload.data.displayName;
          state.data[idx].isShared = action.payload.data.isShared || false;
          state.data[idx].pipelineList = action.payload.data.pipelineList || [];
          state.data[idx].maxOutput = action.payload.data.maxOutput;
        }
        state = { ...state, message: '' };
        state.isCloseDialog = true;
      } else {
        state = { ...state, message: action.payload.message };
        state.isCloseDialog = false;
      }
      return state;
    }
    case eventActions.REMOVE_EVENT_SUCCESS: {
      if (action.payload && action.payload['success']) {
        if (action.payload['data'].hasOwnProperty('deletedFrom')) {
          if (action.payload['data']['deletedFrom'] == 'Child') {
            const idx = state.sharedEvents.findIndex(i => i.eventName === action.payload['data'].eventName.eventName);
            if (idx !== -1) {
              state.sharedEvents.splice(idx, 1);
            }
            state = { ...state, message: action.payload['data'].message, isDeleted: true };
          } else {
            const idx = state.data.findIndex(i => i.eventName === action.payload['data'].eventName.eventName);
            if (idx !== -1) {
              state.data.splice(idx, 1);
            }
            state = { ...state, message: action.payload['data'].message, isDeleted: true };
          }
        } else {
          const idx = state.data.findIndex(i => i.eventName === action.payload['data'].eventName);
          if (idx !== -1) {
            state.data.splice(idx, 1);
          }
          state = { ...state, message: action.payload['data'].message, isDeleted: true };
        }
      }
      return state;
    }
    case eventActions.FLUSH_EVENT_SUCCESS: {
      state = { ...state, message: action.payload['data']['message'] };
      return state;
    }
    case eventActions.REMOVE_EVENT_FAIL: {
      state = { ...state, message: action.payload['error'].message, isDeleted: true };
      return state;
    }
    case eventActions.FLUSH_EVENT_FAIL: {
      state = { ...state, message: action.payload['error'].message };
      return state;
    }
    case eventActions.RESET_UPDATE_EVENT: {
      state = { ...state, isDeleted: false, message: '', isCloseDialog: false };
      return state;
    }
    case eventActions.RESET_EVENT: {
      state = initialState;
      return state;
    }
    case eventActions.ADD_EVENT_FAIL: {
      let _response = '';
      if (action.payload.name === 'HttpErrorResponse') {
        _response = action.payload.error.message || 'Error: Please check your internet!';
      }
      state = { ...state, message: _response, isCloseDialog: false };
      return state;
    }
    // case eventActions.GET_SHARED_EVENT_SUCCESS: {
    //   if (action.payload && action.payload.success) {
    //     state['sharedEvents'] = action.payload.data;
    //   }
    //   return state;
    // }
    default: {
      return state;
    }
  }
}
