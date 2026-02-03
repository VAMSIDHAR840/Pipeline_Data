export interface ComponentData {
    componentId?: any;
    name: string;
    imageName: string;
    version: string;
    deploymentType?: string;
    componentType: string;
    componentGroup: string;
    isExposed: boolean;
    ports?: any;
    sparkComponentInfo?: SparkInfo;
    componentUIMetaData?: Object;
}
export interface Port {
    portName: string;
    portNumber: number;
}
export interface SparkInfo {
    mainClass: string;
    mainApplicationFile: string;
    runTimeEnvType: string;
    mode: string;
}
