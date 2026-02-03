export interface IHdfsReader {
    host: string;
    port: string;
    table: string;
    zone: string;
    selectedColumns?: Array<string>;
    partitionColumns: Array<{ name: string }>;
    fileFormat: IHdfsFileFormat;
    query: string;
    separator?: string;
}
interface IHdfsFileFormat {
    fileTypeCSV: string;
    header: boolean;
    inferSchema: boolean;
    path: string;
    joinRowTags?: boolean;
    fileTypeXML?: string;
    rootTag?: string;
    rowTags?: string;
    multiline?: string;
    customHeader?: string;
    compression?: string;
    pushdown?: string;
}
export interface IAthenaReader {
    athenaAccessKey: string;
    athenaSecretKey: string;
    athenaTableName: string;
    athenaDatabaseName: string;
    zone: string;
    athenaQuery: string;
    queryLocation: string;
    dataSource: string;
    workGroup: string;
    limit: string;
}
export interface CustomTask {
    name: string,
    taskData: string
}
export interface IAzureBlobReader {
    accountName?: String,
    accountKey?: String,
    readUsing?: String,
    container?: String,
    blobName?: string,
    readDir?: Boolean,
    selectedColumns?: Array<string>
    fileFormat?: Object,
    query?: String,
    clientID?: string,
    tenantID?: string
    separator?: string
}
export interface IAzureWriter {
    accountName?: String;
    accountKey?: String;
    writeUsing: String;
    container: String;
    blobName: String;
    saveMode: String;
    format: String;
    clientID?: string;
    tenantID?: string;
    AzureWriteTaskSchema?: string;
    AzureWriteTaskSchemaFileName?: string;
    partitionColumns?: Array<{ name: string }>;
    selectedColumns?: Array<string>
}
interface IEsNode {
    host: string;
    port: string;
}
export interface IEsWriter {
    esNode: Array<IEsNode>;
    host: string;
    port: string;
    esIndexId: string;
    esResourceType: string;
    saveMode: string;
    selectedColumns?: Array<any>;
    mappingId: string;
    esWriterSchema?: string;
    esWriterUser?: string;
    esWriterPassword?: string;
    esWriterSchemaFileName?: string;
}
export interface IHdfsWriter {
    host: string;
    port: string;
    table: string;
    zone: string;
    partitionColumns: Array<string>;
    saveMode: string;
    format: string;
    hdfsWriterSchema?: string;
    hdfsWriterSchemaFileName?: string;
    selectedColumns?: Array<string>
}
export interface IMongoDBWriter {
    host: string;
    port?: string;
    userName: string;
    password: string;
    mongoWriterConnectionString?: string;
    databaseName: string;
    saveMode: string;
    collectionName: string;
    compositeKey?: string;
    params?: string;
    connectionType: string;
    mongodbWriterSchema?: string;
    mongodbWriterSchemaFileName?: string;
    selectedColumns?: Array<string>
}
export interface IrdbmsWriter {
    host: string;
    port: string;
    userName: string;
    password: string;
    databaseName: string;
    tableName: string;
    driver: string;
    snowflakeWareHouse?: string;
    snowflakeSchema?: string;
    snowflakeRole?: string;
    saveMode: string;
    compositeKey?: string;
    sortColumn?: string;
    jdbcWriterSchema?: string;
    ddlQuery?: string;
    jdbcWriterSchemaFileName?: string;
    selectedColumns?: Array<string>
}
export interface IS3Writer {
    s3WriterBucketName: string;
    writerS3AccessKey: string;
    writerS3SecretKey: string;
    writerTable: string;
    writerZone: string;
    writerFileType: string;
    writerSaveMode: string;
    partitionColumns: Array<string>;
    s3WriterSchema?: string;
    s3WriterSchemaFileName?: string;
    selectedColumns?: Array<string>
}

export interface GCSReader {
    query?: string
    readDir: boolean
    limit?: string
    fileFormat: GCSRederFormat
    gcsBucketName: string
    gcsPath?: string
    gcsFileName: string
    gcsPrivateFile: string
    partitionColumns?: Array<{ name: string }>;
    selectedColumns?: Array<string>
}
export interface BigQueryReader {
    uploadJson: string;
    uploadJsonName: string;
    project: string;
    dataset: string;
    tableName?: string;
    query?: string;
    limit?: Number;
    selectedColumns?: Array<string>;
}
export interface GCSWriter {
    gcsWriterSchema?: string
    gcsWriterSchemaFileName?: string
    gcsSaveMode: string
    gcsFileFormat: string
    gcsBucketName: string
    gcsPath?: string
    gcsFileName: string
    gcsPrivateFile: string
    partitionColumns?: Array<{ name: string }>;
    selectedColumns?: Array<string>
}

export interface IMongoDBReader {
    host: string;
    port?: string;
    mongoReaderConnectionString?: string;
    userName: string;
    password: string;
    databaseName: string;
    collectionName: string;
    query: string;
    connectionType: string;
    params?: string;
    mongodbReaderSchema?: string;
    mongodbReaderSchemaFileName?: string;
    mongodbReaderPartitionColumn?: string;
    isClusterSharded?: boolean;
    selectedColumns?: Array<string>
}
export interface RDBMSReader {
    host: string;
    port: string;
    userName: string;
    password: string;
    databaseName: string;
    tableName: string;
    query: string;
    driver: string;
    snowflakeWareHouse?: string;
    snowflakeSchema?: string;
    snowflakeRole?: string;
    createPartition: boolean;
    executeOnServer: boolean;
    partitionBy?: string;
    partitionColumn?: string;
    fetchSize: Number;
    selectedColumns?: Array<string>
}
interface IS3FileFormat {
    dataTypeJson: string;
    multiline: string;
    charset: string;
    path: string;
    inferSchema?: boolean;
    joinRowTags?: boolean;
    fileTypeXML?: string;
    rootTag?: string;
    rowTags?: string;
    compression?: string;
    pushdown?: string;
    delimiter?: string;
    customHeader?: string;
}
interface GCSRederFormat {
    dataTypeJson: string;
    multiline: string;
    charset: string;
    path: string;
    inferSchema?: boolean;
    joinRowTags?: boolean;
    fileTypeXML?: string;
    rootTag?: string;
    rowTags?: string;
    compression?: string;
    pushdown?: string;
    delimiter?: string;
    customHeader?: string;
}
export interface IS3Reader {
    s3BucketName?: string;
    s3AccessKey: string;
    s3SecretKey: string;
    table: string;
    zone?: string;
    selectedColumns?: Array<string>;
    partitionColumns: Array<string>;
    fileFormat: IS3FileFormat;
    query: string;
    snsTrigger: boolean;
}
export interface IEsReader {
    esNode: Array<IEsNode>;
    host: string;
    port: string;
    esIndexId: string;
    esResourceType: string;
    query: string;
    isDateRichTrue: boolean;
    esReaderUser?: string;
    esReaderPassword?: string;
    selectedColumns?:Array<string>
}
interface IQueryColumn {
    name: string;
    aliasName: string;
    colType: string;
}
export interface IAlterColumns {
    alterColumns: Array<IQueryColumn>;
}
export interface ISelectedColumns {
    selectedColumns: Array<IQueryColumn>;
}
interface DateFormatterData {
    columnName: string;
    inputFormat: string;
    outputFormat: string;
    outputColumnName: string;
}
export interface DateFormatter {
    dateColumns: Array<DateFormatterData>;
}
export interface IQuery {
    query: string;
    tableName: string;
    schemaFileName: string;
    schema: string;
}
interface FilterData {
    fieldName: string,
    condition: string,
    compareValue: string,
    dataType: string,
    logicalCondition: string
}
export interface IFilter {
    filters: Array<FilterData>;
}
export interface IJoin {
    leftColumns: Array<string>,
    rightColumns: Array<string>,
    joinType: string,
}
interface AggregationData {
    fieldName: string,
    operation: string,
    compareValue?: string,
    dataType?: string,
    alias: string
}
export interface IAggregation {
    groupByColumns: Array<string>,
    aggregation: Array<AggregationData>,
}
export interface IFormula {
    fieldName: String;
    formulaType: String;
    operation?: String;
    outputFieldName?: String;
    secondArgs?: String;
    thirdArgs?: String;
}
export interface ISortColumns {
    colsToSortWithOrder: Object;
}
export interface IKafkaProducer {
    config?: string;
    topicName: string;
    isExternal: boolean;
    bootstrapServers?: string;
    securityType: string;
    trustStoreLocation?: string;
    trustStorePassword?: string;
    keyStoreLocation?: string;
    keyStorePassword?: string;
    sslKeyPassword?: string;
    hostAliases?: Array<any>;
}
export interface SandboxWriter {
    sandboxStorageType?: String;
    sandboxS3WriterBucketName?: String;
    sandboxWriterZone?: String;
    sandboxWriterTable: String;
    sandboxWriterFileType?: String;
    sandboxWriterSaveMode?: String;
    sandboxwriterS3AccessKey?: String;
    sandboxWriterS3SecretKey?: String;
    sandboxWriterSchema?: String;
    sandboxWriterSchemaFileName?: String;
    sandboxWriterDisplayName?: String;
    selectedColumns?: Array<string>
}
export interface SandboxReader {
    sandboxReaderStorageType?: String;
    sandboxReader3BucketName?: String;
    sandboxReaderZone?: String;
    sandboxReadTaskId: String;
    sandboxReaderTable: String;
    fileFormat?: Object;
    sandboxReaderS3AccessKey?: String;
    sandboxReaderS3SecretKey?: String;
    sandboxReaderQuery?: String;
    selectedColumns?: Array<any>;
    sandboxReaderSeparator?: string;
    sandboxReaderNetworkPath?: string
}
export interface DSLabRunner {
    pySparkProjectId: String;
    pySparkScriptId?: String;
    pySparkScript?: String;
    pySparkExternalLibrary?: String;
    pySparkFunctionName?: String;
    pySparkInputData?: String;
}
export interface ScriptExcecutor {
    git_conf: String;
    script_type: String;
    start_script: String;
    start_function: String;
    repository: String;
    git_url?: String;
    userName?: String;
    token?: String;
    branch?: String;
    argumemnts?: String;
}

export interface lakeHouseReader {
    table: string
    hudiQueryType?: string
    schema: string
    query?: string
    limit?: string
    selectedColumns?: Array<any>
    partitionColumns?: Array<string>
    enableHiveSync?: boolean
    startCommitTime: string
    endCommitTime?: string
    enableTimeTravel?: boolean
    timeTravelInstant: string
    hudiTableWriteType: string
    dbName: string
}

export interface lakeWriter{
    schema: String,
    writerFileType: String,
    writerSaveMode?: String,
    partitionColumns?: Array<string>,
    selectedColumns?: Array<string>,
    lakeWriterSchema?: string,
    lakeWriterSchemaFileName?: string,
    table: string,
    dbName: string,
    hudiWriteOperation?: string,
    hudiRecordKey: string,
    hudiPreCombineKey: string,
    hudiTableWriteType?: string
}