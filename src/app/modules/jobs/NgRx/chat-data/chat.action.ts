import { createAction, props } from "@ngrx/store";
import { ITaskMetaData, ITaskMetaDataValues } from '../models/task-metadata.interface';


export const allTasksData = createAction('[Chat Component] Created', props<{ taskData: ITaskMetaData[], metaData: ITaskMetaDataValues[] }>())

export const clearTasksData = createAction('[Chat Component] Removed')