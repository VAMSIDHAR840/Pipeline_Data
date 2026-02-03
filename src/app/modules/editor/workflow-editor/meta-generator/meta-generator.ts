export interface IEsNode {
    host: string;
    port: string;
}
export interface IEsReader {
    esNode: Array<IEsNode>;
    host: string;
    port: string;
    esIndexId: string;
    esResourceType: string;
    query: string;
    isDateRichTrue: boolean;
    limit: string;
    esReaderUser?: string;
    esReaderPassword?: string;
    selectedCols: Array<any>;
}
export interface IAgent {
    role: string
    description: string
    outputs: string,
    outEvent: string,
    outputsConfiguration: Array<AgentConditons>,
    projectId?: number,
    enableTool: boolean
}

export interface PinotReader {
    pinot_query?: string
    pinot_table: string
    pinot_port: string
    pinot_host: string
    fetchSize: number
}

export interface PinotWriter {
    pinot_table: string
    pinot_port: string
    pinot_host: string
    pinot_schema?: string;
    pinot_schema_fileName?: string;
    pinot_saveMode: string;
}

export interface AgentConditons {
    outEvent: string;
    agentSchema?: string;
    agentSchemaFileName?: string;
}
export interface IMqttConsumer {
    host: string;
    port: string;
    userName?: string;
    password?: string;
    qos: string;
    authWithFile: boolean;
    mqtt_topic: string;
    privateKey?: string;
    fileName?: string;
}
export interface IOpcUaConsumer {
    url: string;
    securityPolicy?: string,
    messageSecurityMode?: string,
    certificate?: string,
    certificateFilename?: string,
    privateKey?: string,
    privateKeyFilename?: string,
    sourceNode: string,
    eventNode: string
}
export interface IEsWriter {
    esNode: Array<IEsNode>;
    host: string;
    port: string;
    esIndexId: string;
    esResourceType: string;
    saveMode: string;
    selectedCols: Array<any>;
    mappingId: string;
    esWriterSchema?: string;
    esWriterUser?: string;
    esWriterPassword?: string;
    esWriterSchemaFileName?: string;
}
export interface IScheduler {
    schedulerName: string;
    scheduleTime: string;
    runAtActivation: boolean;
    timeZone: string;
    timezoneString: string;
    payload: string;
}
export interface IJDBCReader {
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
    limit: string;
    selectedCols: Array<any>;
    createPartition: boolean;
    executeOnServer: boolean;
    enableSSL: boolean;
    certificateFolder?: string;
    partitionBy?: string;
    partitionColumn?: string;
    fetchSize: Number;
}
export interface StoredProcedureRunner {
    host: string;
    port: string;
    userName: string;
    password: string;
    databaseName: string;
    procedureName: string;
    driver: string;
    getData: boolean;
    inputParameter: Array<any>;
    outputParameter: Array<any>;
}
export interface IJDBCWriter {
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
    selectedCols: Array<any>;
    hasMultiInOut?: boolean;
    multiInOut?: Array<any>;
    compositeKey?: string;
    sortColumn?: string;
    jdbcWriterSchema?: string;
    jdbcWriterSchemaFileName?: string;
    jdbcWriterEnableSSL: boolean;
    jdbcWriterCertificateFolder?: string;
    ddlQuery?: string;
}
export interface ICassandraReader {
    host: string;
    keyspace: string;
    table: string;
    cluster: string;
    username: string;
    password: string;
    port: string;
    compressionMethod: string;
    consistency: string;
    maxFetchSize: string;
    query: string;
    selectedColumns: Array<string>;
}
export interface IFlattenJson {
    selectedColumns: Array<string>;
}
export interface ICassandraWriter {
    host: string;
    port: string;
    keyspace: string;
    table: string;
    cluster: string;
    username: string;
    password: string;
    compressionMethod: string;
    consistency: string;
    noOfRowsPerBatch: string;
    selectedCols: Array<string>;
    clusterColumns: Array<string>;
    partitionColumns: Array<string>;
    saveMode: string;
    uuidColumnName: string;
    clusterColumnsOrder: Object;
}
export interface ISftpReader {
    host: string;
    port: string;
    userName?: string;
    password?: string;
    readerPath: string;
    channel: string;
    dynamicHeader: boolean;
    selectedCols: Array<string>;
    authWithFile: boolean;
    privateKey?: string;
    pemFileName?: string;
}
export interface IVideoWriter {
    host: string;
    port?: string;
    userName?: string;
    password?: string;
    writerPath: string;
    channel: string;
    authWithFile: boolean;
    fileName: string;
    fps?: string;
    partitionTime?: string;
    privateKey?: string;
    pemFileName?: string;
}
export interface VideoStreamConsumer {
    host: string;
    port: string;
    userName?: string;
    password?: string;
    readerPath: string;
    channel: string;
    resolution: string;
    authWithFile: boolean;
    privateKey?: string;
    pemFileName?: string;
    fps?: string;
}
export interface ISftpStreamReader {
    host: string;
    port: string;
    userName?: string;
    password?: string;
    readerPath: string;
    fileMetadataTopic?: string;
    channel: string;
    addFileName: boolean;
    selectedCols: Array<string>;
    fileType: ISftpStreamReaderFileType;
    authWithFile: boolean;
    privateKey?: string;
    pemFileName?: string;
    separator?: string;
}
export interface ISftpStreamReaderFileType {
    fileTypeCSV?: string;
    dataTypeJson?: string;
    dataTypeAvro?: string;
    header?: boolean;
    multiline?: string;
    customHeader?: string;
    charset?: string;
    delimiter?: string;
    compressionCodec?: string;
    compressionLevel?: string;
    inferSchema?: boolean;
    path?: string;
    joinRowTags?: boolean;
    fileTypeXML?: string;
    rootTag?: string;
    rowTags?: string;
    compression?: string;
}
export interface ISftpMonitor {
    host: string;
    port: string;
    userName?: string;
    password?: string;
    directoryPath: string;
    copyDirectoryPath: string;
    channel: string;
    authWithFile: boolean;
    privateKey?: string;
    pemFileName?: string;
}
interface IReplaceColumnType {
    columnName: string;
    dataType: string;
    replacementData: string;
}
export interface IReplaceText {
    columns: Array<IReplaceColumnType>;
}
interface IHdfsFileFormat {
    fileTypeCSV: string;
    header: boolean;
    inferSchema: boolean;
    path: string;
    joinRowTags?: boolean;
    fileTypeXML?: string;
    rootTag?: string;
    multiline?: string;
    customHeader?: string;
    rowTags?: string;
    pushdown?: string;
    compression?: string;
    separator?: string;
}
interface IHdfsSelectedColumns {
    name: string;
    aliasName: string;
    colType: string;
}
export interface IHdfsReader {
    host: string;
    port: string;
    table: string;
    zone: string;
    selectedColumns: Array<IHdfsSelectedColumns>;
    partitionColumns: Array<{ name: string }>;
    fileFormat: IHdfsFileFormat;
    query: string;
    limit: string;
    separator?: string;
}
export interface IHdfsWriter {
    host: string;
    port: string;
    table: string;
    zone: string;
    selectedColumns: Array<string>;
    partitionColumns: Array<string>;
    saveMode: string;
    format: string;
    hdfsWriterSchema?: string;
    hdfsWriterSchemaFileName?: string;
}
interface IS3FileFormat {
    dataTypeJson: string;
    multiline: string;
    charset: string;
    path: string;
    inferSchema?: boolean;
    joinRowTags?: boolean;
    header?: boolean;
    customHeader?: string;
    fileTypeXML?: string;
    pushdown?: string;
    rootTag?: string;
    // separator?: string;
    rowTags?: string;
    compression?: string;
    delimiter?: string,
    sheetName?: string
}
export interface IS3Reader {
    s3BucketName?: string;
    s3AccessKey: string;
    s3SecretKey: string;
    table: string;
    zone?: string;
    selectedColumns: Array<string>;
    partitionColumns: Array<string>;
    fileFormat: IS3FileFormat;
    query: string;
    limit: string;
    snsTrigger: boolean;
}

export interface IDeltaReader {
    readLocationType: string;
    enableReadDeletionVector: boolean;
    readFromTimestamp?: string;
    readFromChangeVersion?: string;
    readTypeDatabricks?: IDReaderDataBricks;
    readTypeS3?: IDReaderS3;
    readTypeAzure?: IDReaderAzure;
    selectedColumns: Array<string>;
    partitionColumns: Array<string>;
}

interface IDReaderAzure {
    query?: string;
    accountName: string;
    accountKey: string;
    readUsing: string;
    container: string;
    blobName?: string;
    clientID?: string;
    tenantID?: string;
    limit?: string;
}
interface IDReaderS3 {
    query?: string;
    s3BucketName?: string;
    s3AccessKey: string;
    s3SecretKey: string;
    table?: string;
    zone?: string;
    limit?: string;
}
interface IDReaderDataBricks {
    query?: string;
    bearerToken: string;
    endPoint: string;
    expirationTime: string;
    endUrl: string;
    profileName: string;
    limit?: string;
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

export interface IMongoDBReader {
    host: string;
    port?: string;
    mongoReaderConnectionString?: string;
    userName: string;
    password: string;
    databaseName: string;
    collectionName: string;
    query: string;
    limit?: string;
    selectedCols?: Array<string>;
    connectionType: string;
    params?: string;
    mongodbReaderSchema?: string;
    mongodbReaderSchemaFileName?: string;
    mongodbReaderPartitionColumn?: string;
    mongoReaderEnableSSL: boolean;
    mongoReaderCertificateFolder?: string;
    isClusterSharded?: boolean;
}

export interface IPyMongoDBReader {
    py_connectionType: string;
    py_host?: string;
    py_port?: string;
    py_userName?: string;
    py_password?: string;
    py_databaseName: string;
    py_collectionName: string;
    py_fetch_size: number;
    py_query: string;
    py_connectionString?: string;
    py_params?: string;
    py_enableSSL: boolean;
    py_certificate_folder?: string;
}

export interface ClickhouseWriter {
    clickhousewriter_host?: string;
    clickhousewriter_port?: string;
    clickhousewriter_userName?: string;
    clickhousewritere_password?: string;
    clickhousewriter_databaseName: string;
    clickhousewriter_tableName: string;
    clickhousewriter_settings: string;
    clickhousewriter_query: string;
    clickhousewriter_enableSSL: boolean;
    clickhousewriter_certificate_folder?: string;
    save_mode?: string;
    compositeKey?: string;
    sortColumn?: string;
    selectedColumns?: Array<string>;
}

export interface ClickhouseProducer {
    clickhouse_host?: string;
    clickhouse_port?: string;
    clickhouse_userName?: string;
    clickhouse_password?: string;
    clickhouse_databaseName: string;
    clickhouse_tableName: string;
    clickhouse_settings: string;
    clickhouse_enableSSL?: boolean;
    clickhouse_certificate_folder?: string;
    clickhouse_query?: string;
}

export interface IMongoChangeStream {
    changestream_connectionType: string;
    changestream_host?: string;
    changestream_port?: string;
    changestream_userName?: string;
    changestream_password?: string;
    changestream_databaseName: string;
    changestream_collectionName: string;
    changestream_operationtype?: Array<string>;
    changestream_params?: string;
    changestream_connectionString?: string;
    changestream_enableSSL: boolean;
    changestream_certificate_folder?: string;
    updateLookup?: boolean;
}

export interface IMongoAggregation {
    aggregate_connectionType: string;
    aggregate_connectionString?: string;
    aggregate_host?: string;
    aggregate_userName?: string;
    aggregate_port?: string;
    aggregate_password?: string;
    aggregate_databaseName: string;
    aggregate_params?: Array<string>;
    aggregate_script?: string;
    aggregate_enableSSL: boolean;
    aggregate_certificate_folder?: string;
}

export interface IPyMongoDBWriter {
    pyw_connectionType: string;
    pyw_host?: string;
    pyw_port?: string;
    pyw_userName?: string;
    pyw_password?: string;
    pyw_databaseName: string;
    pyw_collectionName: string;
    pyw_saveMode: string;
    pyw_connectionString?: string;
    pyw_params?: string;
    pyw_compositeKey?: string;
    pyw_enableSSL: boolean;
    pyw_certificate_folder?: string;
    pyw_selectedCols?: Array<string>;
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
    selectedCols: Array<string>;
    compositeKey?: string;
    params?: string;
    connectionType: string;
    mongodbWriterSchema?: string;
    mongodbWriterSchemaFileName?: string;
    mongoWriterEnableSSL: boolean;
    mongoCertificateFolder?: string;
}

export interface EnrichmentComponent {
    host: string;
    port?: string;
    userName: string;
    password: string;
    databaseName: string;
    tableName: string;
    masterTableQuery: string;
    refreshRate: Number;
    query: string;
    driver: string;
    additionalParams?: string;
    connectionType?: string;
    conditions?: string;
    lookup_enableSSL: boolean;
    lookup_certificateFolder?: string;
    selectedCols: Array<string>;
}


export interface IS3Writer {
    s3WriterBucketName: string;
    writerS3AccessKey: string;
    writerS3SecretKey: string;
    writerTable: string;
    writerZone: string;
    writerSelectedCols: Array<string>;
    writerFileType: string;
    writerSaveMode: string;
    writerPartitionKey: Array<string>;
    s3WriterSchema?: string;
    s3WriterSchemaFileName?: string;
}

export interface lakeWriter{
    schema: String,
    writerFileType: String,
    writerSaveMode?: String,
    writerPartitionKey?: Array<string>,
    writerSelectedCols?: Array<string>,
    lakeWriterSchema?: string,
    lakeWriterSchemaFileName?: string,
    table: string,
    dbName: string,
    hudiWriteOperation?: string,
    hudiRecordKey: string,
    hudiPreCombineKey: string,
    hudiTableWriteType?: string
}
interface ISplitData {
    regEx: string;
    columnName: string;
    newColumns: Array<string>;
    defaultValue: string;
}
export interface ISplitComponent {
    splitData: Array<ISplitData>;
    keepOriginalColumn: boolean;
}
interface IAggregationData {
    columnType: String;
    columns: Array<string>;
    resultantColumn: string;
}
export interface IAggregation {
    aggregations: Array<IAggregationData>;
}
interface IQueryColumn {
    name: string;
    aliasName: string;
    colType: string;
}
export interface IQuery {
    query: string;
    tableName: string;
    queryType: string;
    schemaFileName: string;
    schema: string;
    selectedColumns: Array<IQueryColumn>;
}
export interface ISchemaValidation {
    validation_fileName: string;
    validation_schema: string,
    mode: string,
    badRecordsEvent: string
}
export interface PandasQuery {
    pd_query: string;
    tableName: string;
}
export interface IAwsSnsMonitor {
    accessKey: string;
    secretKey: string;
    sqsUrl: string;
    region: string;
}
export interface IAwsKinesis {
    accessKey: string;
    secretKey: string;
    streamName: string;
    region: string;
}
export interface IGCSMonitor {
    bucketName: string;
    directoryPath: string;
    copyDirectoryPath: string;
    copyBucketName: string;
    privateKey: string;
    pemFileName: string;
}
export interface IGCSReader {
    bucketName: string;
    directoryPath: string;
    privateKey: string;
    pemFileName: string;
}
export interface IEmailComponent {
    enableTLS: string;
    emailUserName: string;
    encryptnType: string;
    emailPassword: string;
    enableSSL: string,
    emailHost: string;
    emailFrom: string;
    emailPort: string;
    disableEmailSending: string;
    emailReceivers: Array<string>;
    emailSubject: string;
    emailMessage: string;
    attachment: string;
    attachmentName: string;
}
export interface IApiServerIngestion {
    ingestionId: string;
    ingestionSecret: string;
    message?: string;
}
export interface IApiDataIngestion {
    ingestionId: string;
    ingestionSecret: string;
    ingestionType: string;
    message?: string;
}
export interface RabbitMQConsumer {
    RBMQConsumer_host: string;
    RBMQConsumer_port: Number;
    RBMQConsumer_userName: string;
    RBMQConsumer_password: string;
    RBMQConsumer_queue: string;
    RBMQConsumer_vhost?: string;
}
export interface DataGenerator {
    dg_schema: string;
    dgSchemaFile: string;
    dgSchemaFileName: string;
    iterations: Number;
    delay: Number;
    batchSize: Number;
}

export interface RabbitMQProducer {
    rbmq_producer_host: string;
    rbmq_producer_port: Number;
    rbmq_producer_userName: string;
    rbmq_producer_password: string;
    rbmq_producer_queue: string;
    rbmq_producer_exchange: string;
    rbmq_producer_queue_type: string;
    rbmq_producer_exchange_type: string;
    rbmq_producer_x_match?: string;
    rbmq_producer_binding_header?: string;
    rbmq_producer_publishing_header?: string;
    rbmq_producer_bind_key?: string;
    rbmq_producer_publish_key?: string;
    rbmq_producer_vhost?: string;
}
export interface IWebhookListener {
    webhook_ingestionId: string;
    webhook_ingestionSecret: string;
}
export interface IWebsocketProducer {
    baseUrl: string;
    port: string;
    routePath: string;
    ws_ingestionSecret: string;
    ws_ingestionId: string;
    kafkaOffsetConfig: string;
}
export interface IWebsocketListener {
    baseUrl: string;
    port: string;
    sslRequired: boolean;
    routePath: string;
}
export interface ITCPListener {
    tcpHost: string;
    tcpPort: string;
    tcpUsername: boolean;
    tcpPassword: string;
}
interface DateFormatterData {
    columnName: string;
    inputFormat: string;
    outputFormat: string;
    outputColumnName: string;
}
export interface DateFormatter {
    dateColumns: Array<DateFormatterData>;
    selectedColumns: Array<string>;
    limit: string;
    query: string;
}

export interface Rmodel {
    rmodelId: string;
    rmodelName: string;
    url: string;
}

interface IJoinColumns {
    columnNameFirst: string;
    columnNameSecond: string;
    condition: string;
}
interface IRuleSplitterColumns {
    conditions: Array<IRuleSplitterConditions>;
    outEvent: string;
}
interface IRuleSplitterConditions {
    columnName: string;
    condition: string;
    value: string;
    ruleCondition: string;
    ptype: string;
}
export interface IJoin {
    sourceDataFirst: any;
    sourceDataSecond: any;
    nullSafe: string;
    joinType: string;
    joinColumns: Array<IJoinColumns>;
}
export interface IRuleSplitter {
    conditionOutevent: Array<IRuleSplitterColumns>;
}
export interface IAlert {
    webhookurl: string;
    threshold: number;
    time_interval: number;
    channel: string;
    messageType?: string;
    themeColor?: string;
    sections?: Array<IAlertSession>;
    attachments?: Array<IAlertAttachments>;
}
interface IAlertAttachments {
    fields: Array<IAlertFieldsFacts>;
    color: string;
    footer: string;
    title: string;
    text: string;
    footer_icon: string;
    ts: string;
}
interface IAlertSession {
    facts: Array<IAlertFieldsFacts>;
    activitySubtitle: string;
    activityTitle: string;
    text: string;
}
interface IAlertFieldsFacts {
    name?: string;
    title?: string;
    short?: string;
    value: string;
}
export interface IFileSplitter {
    splitType: string;
    conditionOutevent: any;
}
interface IApiConnectorMetadata {
    snUrl?: string;
    userName?: string;
    password?: string;
    reportOutEvent?: Array<string>;
    id?: string;
    datasetId?: string;
    query?: string;
    columns?: string;
    startDate?: string;
    endDate?: string;
    metrics?: string;
    dimentions?: string;
    domain?: string;
    serviceId?: string;
}
export interface ApiConnectors {
    connectorType: string;
    apiConnectorMetadata: IApiConnectorMetadata;
}
export interface DataPrepRunner {
    script: string,
    scriptId: string,
    scriptName: string
}

export interface DataPreparation {
    data_center_type: string,
    dataset_id?: string,
    sandbox_id?: string,
    prep_ids: string
}
export interface CustomComponent {
    componentName: string,
    componentData: string
}
export interface Sqoop {
    username: string;
    password?: string;
    port: string;
    host: string;
    command: string;
    authWithFile: boolean;
    privateKey?: string;
    pemFileName?: string;
}
export interface CustomScript {
    username: string;
    password?: string;
    port: string;
    host: string;
    fileName: string;
    filePath: string;
    scriptType: string;
    authWithFile: boolean;
    privateKey?: string;
    eventFileLocation: string;
    inputArgument: Array<string>;
    pemFileName?: string;
}
export interface SparkModel {
    sparkmodelName: string;
    sparkmodelId: string;
}

export interface PythonModel {
    pythonmodelId: string,
    pythonmodelName: string,
    modelType: string;
}
export interface CustomPythonModel {
    pythonmodelId: string,
    pythonmodelName: string,
}
export interface PythonVideoModel {
    pythonmodelId: string,
    pythonmodelName: string,
}

interface bigQuerySelectedColumns {
    name: string;
    aliasName: string;
    colType: string;
}
export interface BigQueryReader {
    connectionType: string;
    // token?: string;
    uploadJson?: string;
    uploadJsonName?: string;
    datasetId: string;
    tableId: string;
    query: string;
    limit: Number;
    location: string;
    selectedColumns: Array<bigQuerySelectedColumns>;
}

export interface BigSparkQueryReader {
    uploadJson?: string;
    uploadJsonName?: string;
    project: string;
    dataset: string;
    tableName: string;
    query: string;
    limit: Number;
    selectedColumns: Array<bigQuerySelectedColumns>;
}
export interface ICustomPythonScript {
    componentName: string;
    script: string;
    startFunName: string;
    inputData: Object;
    libraryList: Array<any>;
    funInputType: string;
    scriptExecutionType?: string;
    pythonProjectId?: string;
    pythonScriptId?: string;
}
export interface ICustomScalaScript {
    sourceScriptType?: string;
    script: string;
    fileName?: string;
    externalLibrary?: Array<any>;
}
export interface ITwitterScrapper {
    consumerApiKey: String;
    consumerApiSecretKey: String;
    accessToken?: String;
    accessTokenSecret?: String;
    filterText: String;
    twitterDataType: String;
}
export interface StreamerComponent {
    inputFields: Array<any>;
    window: IWindow;
    allowedLateness: String;
    aggregation: IAggregationStreamerComponent
}
export interface NotificationPublisher {
    notificationType: String;
    notificationMetadata: INotificationMetaData;
}
export interface NotificationSubscriber {
    notificationSType: String;
    notificationSMetadata: INotificationSMetaData;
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
    sandboxWriterSelectedCols?: Array<any>;
    sandboxWriterSchema?: String;
    sandboxWriterSchemaFileName?: String;
    sandboxWriterDisplayName?: String;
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
export interface ISandboxReader {
    sandboxReaderStorageType?: String;
    sandboxReaderS3BucketName?: String;
    sandboxReaderZone?: String;
    sandboxReaderId: String;
    sandboxReaderTable: String;
    sandboxReaderFileFormat?: IS3FileFormat;
    sandboxReaderS3AccessKey?: String;
    sandboxReaderS3SecretKey?: String;
    sandboxReaderSelectedCols?: Array<any>;
    sandboxReaderPartitionColumns?: Array<string>;
    sandboxReaderQuery?: string;
    sandboxReaderLimit?: string;
    sandboxReaderSeparator?: string;
    sandboxReaderNetworkPath?: string;
}
export interface DSLabRunner {
    dsLabExecutionType: String;
    dsLabProjectId: String;
    dsLabModelId?: String;
    dsLabScriptId?: String;
    dsLabScript?: String;
    dsLabFunInputType?: String;
    dsLabExternalLibrary?: String;
    dsLabFunctionName?: String;
    dsLabInputData?: String;
}
export interface AutoMLRunner {
    autoMLProjectId?: String;
    autoMLModelId: String;
}
export interface JobTrigger {
    job_id: String;
    triggerType:string
}
export interface DLPComponent {
    columnName: String;
    ruleType: String;
    type?: String;
    startIndex?: String;
    maskingCharacter?: String;
    charactersToIgnore?: String;
    length?: String;
    reverseOrder?: String;
}
interface IWindow {
    windowField: String;
    windowTime: String;
}
interface IAggregationStreamerComponent {
    aggregationField: String;
    operations: Array<any>;
}
interface INotificationMetaData {
    snsAccessKey?: String;
    snsSecretKey?: String;
    snsTopicArn?: String;
    snsRegion?: String;
    authFileName?: String;
    pubsubTopicName?: String;
    authFile?: String;
}
interface INotificationSMetaData {
    sProjectId?: String;
    sSubscriptionName?: String;
    authFile?: String;
    authFileName?: String;
    sAccessKey?: String;
    sSecretKey?: String;
    sSqsUrl?: String;
    sRegion?: String;
}
interface IAzureFileFormat {
    fileTypeCSV: string;
    header: boolean;
    inferSchema: boolean;
    path: string;
    joinRowTags?: boolean;
    fileTypeXML?: string;
    // separator?: string;
    rootTag?: string;
    customHeader?: string;
    multiline?: string;
    rowTags?: string;
    compression?: string;
}
interface IAzureSelectedColumns {
    name: string;
    aliasName: string;
    colType: string;
}
export interface IAzureReader {
    readUsing: string;
    accountName?: string;
    accountKey?: string;
    sasToken?: string;
    container: string;
    blobName?: string;
    readDir: boolean;
    selectedColumns: Array<IAzureSelectedColumns>;
    fileFormat: IAzureFileFormat;
    query: string;
    limit: string;
    clientID?: string;
    tenantID?: string;
    separator?: string;
}
export interface IgcsSparkReader {
    gcsFileName: String,
    gcsPrivateFile: String,
    gcsPath: String,
    gcsBucketName: String,
    readDir: boolean;
    selectedColumns: Array<IAzureSelectedColumns>;
    fileFormat: IAzureFileFormat;
    query: string;
    limit: string;
}

export interface IpySparkReader {
    gcsFileName: String,
    gcsPrivateFile: String,
    gcsPath: String,
    gcsBucketName: String,
    readDir: boolean;
    selectedColumns: Array<IAzureSelectedColumns>;
    fileFormat: IAzureFileFormat;
    query: string;
    limit: string;
}
export interface IAzureDockerReader {
    readUsingDocker: string;
    accountNameDocker?: string;
    accountKeyDocker?: string;
    sasTokenDocker?: string;
    containerDocker: string;
    blobNameDocker?: string;
    readDirDocker: boolean;
    selectedColumns: Array<IAzureSelectedColumns>;
    fileFormatDocker: IAzureFileFormat;
    clientIDDocker?: string;
    tenantIDDocker?: string;
    separator?: string;
}
export interface IAzureMetadataReader {
    readUsing: string;
    accountName: string;
    accountKey: string;
    container: string;
    pathData?: string;
    path?: string;
    clientID?: string;
    tenantID?: string;
}
export interface IKafkaConsumer {
    config?: string;
    topicName: string;
    recordType: string;
    separator?: string;
    isExternal: boolean;
    bootstrapServers?: string;
    headers?: string;
    registry?: string;
    subject?: string;
    schema?: string;
    securityType?: string;
    trustStoreLocation?: string;
    trustStorePassword?: string;
    keyStoreLocation?: string;
    keyStorePassword?: string;
    sslKeyPassword?: string;
    hostAliases?: Array<any>;
    startFrom?: string;
    startTime?: string;
    endTime?: string;
}
export interface IKafkaProducer {
    producerConfig?: string;
    producerTopicName: string;
    producerRecordType: string;
    producerSeparator?: string;
    producerIsExternal: boolean;
    producerBootstrapServers?: string;
    producerHeaders?: string;
    producerRegistry?: string;
    producerSubject?: string;
    producerSchema?: string;
    producerSecurityType: string;
    producerTrustStoreLocation?: string;
    producerTrustStorePassword?: string;
    producerKeyStoreLocation?: string;
    producerKeyStorePassword?: string;
    producerSSLKeyPassword?: string;
    hostAliases?: Array<any>;

}
export interface IAzureWriter {
    accountName?: String;
    accountKey?: String;
    connectionString?: String;
    writeUsing: String;
    container: String;
    blobName: String;
    selectedColumns: Array<IAzureSelectedColumns>;
    azurePartitionKey: Array<{ name: string }>;
    saveMode: String;
    format: String;
    clientID?: string;
    tenantID?: string;
    azureWriterSchema?: string;
    azureWriterSchemaFileName?: string;
}
export interface IgcsSparkWriter {
    gcsPrivateFile: String;
    gcsFileName: String;
    gcsPath: String;
    gcsBucketName: String;
    gcsSelectedColumns: Array<IAzureSelectedColumns>;
    gcsPartitionKey: Array<{ name: string }>;
    format: String;
    gcsSaveMode: string;
    gcsFileFormat: string;
    gcsWriterSchema: string;
    gcsWriterSchemaFileName: string;
}

export interface gcsSparkWriter {
    gcsPrivateFile: String;
    gcsFileName: String;
    gcsPath: String;
    gcsBucketName: String;
    gcsSelectedColumns?: Array<IAzureSelectedColumns>;
    gcsPartitionKey: Array<{ name: string }>;
    format: String;
    gcsSaveMode: string;
    gcsFileFormat: string;
    gcsWriterSchema: string;
    gcsWriterSchemaFileName: string;
}
export interface IAzureCosmosdbReader {
    endpoint: String;
    masterKey: String;
    databaseName: String;
    containerName: String;
    query: String;
    limit: String;
    selectedColumns: Array<IAzureSelectedColumns>;
}
export interface IAzureCosmosdbWriter {
    endpoint: String;
    masterKey: String;
    databaseName: String;
    containerName: String;
    partitionKey: String;
    saveMode: String;
    selectedColumns: Array<IAzureSelectedColumns>;
}

export interface IRestAPIComponent {
    source_name: String;
    url: String;
    request_type: String;
    params?: Array<any>;
    header?: Array<any>;
    basic_auth?: String;
    username?: String;
    password?: String;
    body?: String;
    auth_key?: String;
    auth_value?: String;
    addedto?: String;
    token?: String;
    rawType?: String;
    raw_body?: String;
    url_body?: String;
    frequency?: number;
    delay?: number;
}
export interface IEventhubSubscriber {
    readUsing: String;
    connectionString?: String;
    consumerGroup: String;
    eventHubName: String;
    checkpointLocation: String;
    storageConnectionString: number;
    clientID?: String;
    tenantID?: String;
    nameSpace?: String;
    enqueuedTime?: String;
    enqueuedTimeStamp?: string;
    clientSecret?:string
}
export interface IEventhubPublisher {
    readUsing: String;
    publisherConnectionString: String;
    publisherConsumerGroup: String;
    publisherEventHubName: String;
    publisherCheckpointLocation: String;
    clientID?: String;
    tenantID?: String;
    publisherNameSpace?: String;
}
export interface IEventGridProducer {
    endpoint: String;
    key: String;
}