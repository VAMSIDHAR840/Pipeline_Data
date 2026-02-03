interface IPipelineDefinition {
    name: string;
    desc: string;
}

export interface IPipeline {
    pipelineId: string;
    apiVersion?: string;
    metaDataVersion?: string;
    enableLogs?: boolean;
    logDestinationType?: string;
    logType?: string;
    pipelineDefinition: IPipelineDefinition;
    resourceLimit?: string;
    components: any;
    isRunning?: boolean;
    createdBy?: string;
    updatedBy?: string;
    createdOn?: string;
    updatedOn?: string;
    isActive?: boolean;
    isShared?: boolean;
    ignoredComponents?: any[];
    failedComponents?: any[];
    createdFrom: number;
    spaceKey: string;
    isBatchPipeline:boolean,
    scheduleAsBatch:{}
}
