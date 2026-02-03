import { IComponent } from './component.model';

export interface IPropertyFormData {
    isValid: boolean;
    data?: any;
    basicInfo?: any;
}

export interface IPropertyAdvancedFormData {
    isValid: boolean;
    data?: any;
    AdvancedInfo?: any;
}

export interface IFormData {
    basicInfo: any;
    metaInfo: any;
}
export interface IComponentProperty {
    component: IComponent;
    formData: IFormData;
}
