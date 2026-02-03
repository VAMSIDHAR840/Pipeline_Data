
interface IEndpoint {
    in: number;
    out: number;
}

interface IConnector {
    endpoint: IEndpoint;
}
export interface IComponentUIMetaData {
    connector: IConnector;
     operatorId: string;
}

