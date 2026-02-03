export interface ITaskMetaData {
    taskUIMetaData: TaskUimetaData
    success: boolean
    name: string
    isActive: boolean
    taskId: string
    group: string
}

export interface TaskUimetaData {
    connector: any
    icon: string
    properties: any[]
}

export interface ITaskMetaDataValues {
    id: string
    name: string
    task_id: string
    values: any[]
}