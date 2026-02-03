import { IComponentUIMetaData } from './component-ui-meta-data.model';

export interface IEvent {
    eventName?: number;
    name: string;
    type: string;
    componentUIMetaData: IComponentUIMetaData;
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
    maxOutput: number;
    isShared?: boolean;
    isFailover?: boolean;
    pipelineList?: Array<string>;
    _id?: number;
    eventType?: string;
    componentUIMetaData?: IComponentUIMetaData;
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
