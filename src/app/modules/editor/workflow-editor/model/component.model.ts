import { IComponentUIMetaData } from './component-ui-meta-data.model';
export interface IComponent {
    UiId?: string;
    componentInstanceId?: string;
    componentId: string;
    name: string;
    componentGroup: string;
    componentType: string;
    componentUIMetaData: IComponentUIMetaData;
    createdBy?: string;
    createdDate?: string;
    deploymentType?: string;
    imageName?: string;
    isActive?: boolean;
    isExposed?: boolean;
    updatedBy?: string;
    updatedDate?: string;
    version?: string;
    isDeploy?: boolean;
}

export interface IPipelineComponent {
    componentId: string;
    displayName: string;
    deploymentType: string;
    containerImageName: string;
    containerImageVersion: string;
    invocationMethodType: string;
    preConditionCheck: string;
    isScheduled: boolean;
    cronExpression: string;
    componentDesc: string;
    imagePullSecretRefs: Array<string>;
    action: string;
    inEvent: string;
    onSuccess: string;
    alertAction: string;
    onFailure: string;
    batchWindow: string;
    outEvent: Array<string>;
    componentMetaData: any;
    isDeploy?: boolean;
    UiId: string;
    componentType: string;
    componentInstanceId?: string;
    isDynamicAllocationEnabled?: boolean;
    isComponentScheduled:false,
    componentScheduledDetails:{}
}


