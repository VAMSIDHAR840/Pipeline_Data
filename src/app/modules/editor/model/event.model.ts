export interface IEvent {
    displayName: string;
    pipelineId: string;
    isShared?: boolean;
    isFailover?: boolean;
    pipelineList?: Array<string>;
    eventName?: string;
    componentUIMetaData?: any;
    usedOutput?: any;
    partitions?: number;
    maxOutput?: any;
    isMapped?: boolean;
    eventDuration?: string;
    spaceKey:string;
}


