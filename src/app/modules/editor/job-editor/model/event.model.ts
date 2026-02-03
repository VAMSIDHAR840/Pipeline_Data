import { ITaskUIMetaData } from './task-ui-meta-data.model';

export interface IEvent {
    eventName?: number;
    name: string;
    type: string;
    taskUIMetaData: ITaskUIMetaData;
}

export interface IEventProperty {
    name: string;
    type?: string;
    inputCount: number;
    outputCount: number;
}

export interface IEventResponse {
    displayName: string;
    eventName: string;
    pipelineId: string;
    createdOn?: string;
    createdBy?: string;
    deletedOn?: string;
    isActive: boolean;
    isShared?: boolean;
    pipelineList?: Array<string>;
    _id?: number;
    eventType?: string;
    taskUIMetaData?: ITaskUIMetaData;
}

export interface ISyncResponse {
    displayName: string;
    eventName: string;
    pipelineId: string;
    createdOn?: string;
    createdBy?: string;
    deletedOn?: string;
    isActive: boolean;
    isShared?: boolean;
    pipelineList?: Array<string>;
    _id?: number;
    eventType?: string;
    dbSyncMetadata?: Object;
}
