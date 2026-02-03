interface IJobDefinition {
    desc: string;
    name: string;
}
interface ITriggerJob {
    triggeredByJobOnSuccess: string;
    triggeredByJobOnFailure: string;
}
interface IsparkConfig {
    confType: string,
    driverCpu: string,
    driverMemory: string,
    executorCpu: number,
    executorMemory: string,
    numExecutors: number
}
interface IdockerConfig {
    confType: string,
    cpuLimit: string,
    cpuRequest: string,
    instances: number,
    memoryLimit: string,
    memoryRequest: number
}
export interface WorkerConfig {
    cpu: number | string;
    memory: number | string;
    limitCpu: number | string;
    limitMemory: number | string;
    replicas: number;
    minReplicas: number;
    maxReplicas: number;
    executionDetails?: object;
}

export interface HeadConfig {
    cpu: number | string;
    memory: number | string;
    limitCpu: number | string;
    limitMemory: number | string;
    executionDetails?: object;
}


export interface RayConfig {
    head: HeadConfig;
    worker: WorkerConfig[];
}


export interface IJob {
    jobId: string;
    // parentJobId?: string;
    jobsBaseInfoId: string,
    isScheduled: boolean,
    jobDefinition: IJobDefinition;
    triggerMetaData?: ITriggerJob;
    isRunning?: boolean;
    isPreviewModeEnabled?: boolean;
    isActive?: boolean;
    isShared?: boolean;
    tasks: any[];
    // multiTaskJobs?: any[];
    sparkConfig?: IsparkConfig;
    dockerConfig?: IdockerConfig;
    rayConfig?: RayConfig;
    containerImageName: string;
    containerImageVersion: string,
    mainApplicationFile: string,
    spaceKey: string;
    createdBy: string;
    updatedBy: string;
    triggerCron?: string;
    timeZoneString?: string;
    timeZone?: string;
    concurrencyPolicy?: string;
    alertMetadata: Object;
    // isMultipleTaskEnable:boolean
    // isMultipleTask?:boolean
}
