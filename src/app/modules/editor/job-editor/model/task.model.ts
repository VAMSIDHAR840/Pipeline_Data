import { ITaskUIMetaData } from './task-ui-meta-data.model';
export interface ITask {
    taskId: string;
    name: string;
    group: string;
    taskUIMetaData: ITaskUIMetaData;
    isActive?: boolean;
}

export interface IJobTask {
    taskId: string;
    taskName: string;
    taskDesc: string;
    action: string;
    group: string;
    nextTasks: Array<string>;
    prevTasks: Array<string>;
    taskMetaData: any;
    UiId: string;
    taskInstanceId?: string;
    // dockerConfig?:{}
}


