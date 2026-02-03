
interface IEndpoint {
    in: number;
    out: number;
}

interface IConnector {
    endpoint: IEndpoint;
}
export interface ITaskUIMetaData {
    connector: IConnector;
     operatorId: string;
}

