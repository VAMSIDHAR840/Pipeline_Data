import { Injectable } from '@angular/core';
import {
    IEsReader,
    IEsWriter,
    IJDBCReader,
    IJDBCWriter,
    ICassandraWriter,
    ICassandraReader,
    ISftpReader,
    ISftpStreamReader,
    ISftpStreamReaderFileType,
    IMqttConsumer,
    ISftpMonitor,
    IVideoWriter,
    IReplaceText,
    IHdfsReader,
    IFlattenJson,
    IHdfsWriter,
    IS3Reader,
    VideoStreamConsumer,
    IScheduler,
    IMongoDBReader,
    IMongoChangeStream,
    IMongoAggregation,
    IMongoDBWriter,
    IS3Writer,
    ISplitComponent,
    IAggregation,
    StreamerComponent,
    IQuery,
    PandasQuery,
    IApiServerIngestion,
    IApiDataIngestion,
    RabbitMQConsumer,
    RabbitMQProducer,
    IWebhookListener,
    IAwsSnsMonitor,
    IAwsKinesis,
    IGCSMonitor,
    IGCSReader,
    IEmailComponent,
    IWebsocketProducer,
    IWebsocketListener,
    ITCPListener,
    DateFormatter,
    Rmodel,
    IJoin,
    IFileSplitter,
    ApiConnectors,
    IRuleSplitter,
    IOpcUaConsumer,
    ICustomPythonScript,
    ICustomScalaScript,
    DataPrepRunner,
    DataPreparation,
    Sqoop,
    CustomScript,
    SparkModel,
    PythonModel,
    PythonVideoModel,
    CustomPythonModel,
    StoredProcedureRunner,
    CustomComponent,
    ITwitterScrapper,
    NotificationPublisher,
    NotificationSubscriber,
    SandboxWriter,
    DSLabRunner,
    AutoMLRunner,
    DLPComponent,
    IAzureMetadataReader,
    IKafkaConsumer,
    IKafkaProducer,
    IAzureReader,
    IAzureDockerReader,
    IAzureWriter,
    IAzureCosmosdbReader,
    IAzureCosmosdbWriter,
    IRestAPIComponent,
    IEventhubSubscriber,
    IEventhubPublisher,
    IEventGridProducer,
    IPyMongoDBReader,
    ClickhouseProducer,
    ClickhouseWriter,
    IPyMongoDBWriter,
    EnrichmentComponent,
    ISchemaValidation,
    ISandboxReader,
    DataGenerator,
    IAlert,
    JobTrigger,
    IAthenaReader,
    IgcsSparkReader,
    IgcsSparkWriter,
    IpySparkReader,
    BigQueryReader,
    BigSparkQueryReader,
    IAgent,
    PinotReader,
    PinotWriter,
    gcsSparkWriter,
    lakeWriter,
    lakeHouseReader,
    IDeltaReader,


} from './meta-generator';
import { HelperService } from '../../../../core/helper/helper.service';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { TimezoneData } from '../../../../shared/Json/timezone'
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Injectable()
export class MetaGeneratorService {

    constructor(private helperService: HelperService,
        private snackbar: SnackBarService,
        private TranslatePipeService: TranslatePipeService) { }

    private getCSV(obj, removeSep?) {
        const returnObj = {
            'fileTypeCSV': 'CSV',
            'header': obj.header || false,
            'inferSchema': obj.inferSchema || false,
        }
        if (obj.path) {
            returnObj['path'] = obj.path;
        }
        if (obj.multiline) {
            returnObj['multiline'] = (obj.multiline ? 'true' : 'false');
        }
        if (obj.separator && !removeSep) {
            returnObj['separator'] = obj.separator
        }
        return returnObj;
    }

    private getS3(obj) {
        const returnObj = {
            'query': obj.query || '',
            's3BucketName': obj.s3BucketName || '',
            's3AccessKey': obj.s3AccessKey || '',
            's3SecretKey': obj.s3SecretKey || '',
            'table': obj.table || '',
            'zone': obj.zone || '',
            'limit': obj.limit || '',
        }
        return returnObj;
    }

    private getAzure(obj) {
        const returnObj = {
            'query': obj.query || '',
            'accountName': obj.accountName || '',
            'accountKey': obj.accountKey || '',
            'readUsing': obj.readUsing || '',
            'container': obj.container || '',
            'blobName': obj.blobName || '',
            'limit': obj.limit || '',
            'clientID': obj.clientID || '',
            'tenantID': obj.tenantID || '',
        }
        return returnObj;
    }

    private getDatabricks(obj) {
        const returnObj = {
            'query': obj.query || '',
            'bearerToken': obj.bearerToken || '',
            'profileName': obj.profileName || '',
            'endPoint': obj.endPoint || '',
            'expirationTime': obj.expirationTime || '',
            'endUrl': obj.endUrl || '',
            'limit': obj.limit || '',
        }
        return returnObj;
    }

    private getJSON(obj) {
        return {
            'dataTypeJson': 'JSON',
            'multiline': (obj.multiline ? 'true' : 'false'),
            'charset': obj.charset || '',
            'path': obj.path
        };
    }

    private getParquet(obj) {
        return {
            'fileTypeParquet': 'PARQUET',
            'path': obj.path
        };
    }

    private getAvro(obj) {
        const avroObject = {
            'dataTypeAvro': 'AVRO',
            'compressionCodec': obj.compressionCodec,
            'compressionLevel': obj.compressionLevel,
            'path': obj.path
        };

        if (obj.compressionCodec && obj.compressionCodec === 'Snappy') {
            delete avroObject.compressionLevel;
        }

        return avroObject;
    }

    private getXML(obj) {
        return {
            'fileTypeXML': 'XML',
            'inferSchema': obj.inferSchema || false,
            'joinRowTags': obj.joinRowTags || false,
            'compression': obj.compression,
            'path': obj.path,
            'rootTag': obj.rootTag,
            'rowTags': obj.rowTags
        };
    }

    private getORC(obj) {
        const returnObj = {
            'fileTypeORC': 'ORC',
            'pushdown': obj.pushdown,
        }
        if (obj.path) {
            returnObj['path'] = obj.path;
        };
        return returnObj
    }

    private getExcel(obj) {
        return {
            'fileTypeExcel': 'EXCEL',
            'header': obj.header || false,
            'inferSchema': obj.inferSchema || false,
            'path': obj.path,
            'multiline': (obj.multiline ? 'true' : 'false'),
        };
    }

    private schemaValidation(obj): ISchemaValidation {
        return {
            'mode': obj.mode,
            'validation_fileName': obj.validation_fileName,
            'validation_schema': obj.validation_schema,
            'badRecordsEvent': obj.badRecordsEvent
        };
    }

    private esReader(obj): IEsReader {
        // const selectedCols = this.helperService.filterItems(obj.selectedCols, ['name']);
        const selectedCols = this.helperService.filterIterable(obj.selectedCols, ['name', 'aliasName', 'colType']);
        if (selectedCols[0] !== 'false') {
            return {
                'esNode': [{
                    host: '', port: ''
                }],
                'host': obj.host,
                'port': obj.port,
                'esIndexId': obj.esIndexId,
                'esResourceType': obj.esResourceType,
                'query': obj.query,
                'isDateRichTrue': obj.isDateRichTrue || false,
                'limit': obj.limit,
                'esReaderPassword': obj.esReaderPassword,
                'esReaderUser': obj.esReaderUser,
                'selectedCols': selectedCols
            };
        } else {
            return;
        }
    }

    private esWriter(obj): IEsWriter {
        // const selectedColumns = this.helperService.filterItems(obj.selectedCols, ['name']);
        const selectedColumns = this.helperService.filterIterable(obj.selectedCols, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            return {
                'esNode': [{
                    host: '', port: ''
                }],
                'host': obj.host,
                'port': obj.port,
                'esIndexId': obj.esIndexId,
                'esResourceType': obj.esResourceType,
                'saveMode': obj.saveMode,
                'selectedCols': selectedColumns,
                'mappingId': obj.mappingId,
                'esWriterUser': obj.esWriterUser,
                'esWriterPassword': obj.esWriterPassword,
                'esWriterSchema': obj.esWriterSchema,
                'esWriterSchemaFileName': obj.esWriterSchemaFileName
            };
        } else {
            return;
        }
    }

    private jdbcReader(obj): IJDBCReader {
        const selectedColumns = this.helperService.filterIterable(obj.selectedCols, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            const requestObj = {
                'host': obj.host,
                'port': obj.port,
                'userName': obj.userName,
                'password': obj.password,
                'databaseName': obj.databaseName,
                'tableName': obj.tableName,
                'query': obj.query,
                'driver': obj.driver,
                'snowflakeWareHouse': obj.snowflakeWareHouse,
                'snowflakeSchema': obj.snowflakeSchema,
                'snowflakeRole': obj.snowflakeRole,
                'limit': obj.limit || '',
                'selectedCols': selectedColumns,
                'createPartition': obj.createPartition,
                'enableSSL': obj.enableSSL,
                'executeOnServer': obj.executeOnServer,
                'fetchSize': obj.fetchSize === '' ? undefined : parseInt(obj.fetchSize)
            }
            if (obj.createPartition) {
                requestObj['partitionColumn'] = obj.partitionColumn;
                requestObj['partitionBy'] = obj.partitionBy;
            }
            if (obj.enableSSL) {
                requestObj['certificateFolder'] = obj.certificateFolder;
            }
            return requestObj;
        } else {
            return;
        }
    }

    private storedProcedureRunner(obj): StoredProcedureRunner {
        // const selectedColumns = this.helperService.filterItems(obj.selectedCols, ['name']);
        const inputParameter = this.helperService.filterItems(obj.inputParameter, ['parameterName']);
        const outputParameter = this.helperService.filterItems(obj.outputParameter, ['parameterName']);
        return {
            'host': obj.host,
            'port': obj.port,
            'userName': obj.userName,
            'password': obj.password,
            'driver': obj.driver,
            'databaseName': obj.databaseName,
            'procedureName': obj.procedureName,
            'getData': obj.getData ? obj.getData : false,
            'inputParameter': inputParameter,
            'outputParameter': outputParameter,
        };
    }

    private jdbcWriter(obj): IJDBCWriter {
        // const selectedColumns = this.helperService.filterItems(obj.selectedCols, ['name']);
        const selectedColumns = this.helperService.filterIterable(obj.selectedCols, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            const reqObj: IJDBCWriter = {
                'host': obj.host,
                'port': obj.port,
                'userName': obj.userName,
                'password': obj.password,
                'databaseName': obj.databaseName,
                'tableName': obj.tableName,
                'driver': obj.driver,
                'snowflakeWareHouse': obj.snowflakeWareHouse,
                'snowflakeSchema': obj.snowflakeSchema,
                'snowflakeRole': obj.snowflakeRole,
                'saveMode': obj.saveMode || '',
                'selectedCols': selectedColumns,
                'jdbcWriterSchema': obj.jdbcWriterSchema,
                'jdbcWriterSchemaFileName': obj.jdbcWriterSchemaFileName,
                'jdbcWriterEnableSSL': obj.jdbcWriterEnableSSL,
                'compositeKey': obj.compositeKey,
                'sortColumn': obj.sortColumn,
                'ddlQuery': obj.ddlQuery
            }
            if (obj.hasMultiInOut) {
                reqObj['hasMultiInOut'] = obj.hasMultiInOut;
                reqObj['multiInOut'] = obj.multiInOut;
            }
            if (obj.jdbcWriterEnableSSL) {
                reqObj['jdbcWriterCertificateFolder'] = obj.jdbcWriterCertificateFolder;
            }
            return reqObj;
        } else {
            return;
        }
    }

    private cassandraReader(obj): ICassandraReader {
        // const selectedColumns = this.helperService.filterItems(obj.selectedColumns, ['name']);
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            return {
                'host': obj.host,
                'keyspace': obj.keyspace,
                'table': obj.table,
                'cluster': obj.cluster,
                'username': obj.username,
                'password': obj.password,
                'port': obj.port,
                'compressionMethod': obj.compressionMethod,
                'consistency': obj.consistency,
                'maxFetchSize': obj.maxFetchSize,
                'query': obj.query,
                'selectedColumns': selectedColumns,
            };
        } else {
            return;
        }
    }

    private cassandraWriter(obj): ICassandraWriter {
        // const selectedCols = this.helperService.filterItems(obj.selectedCols, ['name']);
        const partitionColumns = this.helperService.filterItems(obj.partitionColumns, ['name']);
        const partitionCols = [];
        partitionColumns.forEach(pc => { partitionCols.push(pc['name']); });
        const selectedCols = this.helperService.filterIterable(obj.selectedCols, ['name', 'aliasName', 'colType']);
        if (selectedCols[0] !== 'false') {
            return {
                'host': obj.host,
                'port': obj.port,
                'keyspace': obj.keyspace,
                'table': obj.table,
                'cluster': obj.cluster,
                'username': obj.username,
                'password': obj.password,
                'compressionMethod': obj.compressionMethod,
                'consistency': obj.consistency,
                'noOfRowsPerBatch': obj.noOfRowsPerBatch,
                'selectedCols': selectedCols,
                'clusterColumns': obj.clusterColumns || [],
                'partitionColumns': partitionCols,
                'saveMode': obj.saveMode,
                'uuidColumnName': obj.uuidColumnName,
                'clusterColumnsOrder': obj.clusterColumnsOrder || {}
            };
        } else {
            return;
        }
    }

    private sftpReader(obj): ISftpReader {
        // const selectedCols = this.helperService.filterItems(obj.selectedCols, ['name']);
        const selectedCols = this.helperService.filterIterable(obj.selectedCols, ['name', 'aliasName', 'colType']);
        if (selectedCols[0] !== 'false') {
            const authWithFile = obj.authentication === 'authWithFile' ? true : false;
            const requestObject = {
                'host': obj.host,
                'port': obj.port,
                'dynamicHeader': obj.dynamicHeader || false,
                'readerPath': obj.readerPath,
                'channel': obj.channel,
                'selectedCols': selectedCols,
                'authWithFile': authWithFile,
                'userName': obj.userName
            };

            if (authWithFile) {
                requestObject['privateKey'] = obj.privateKey;
                requestObject['pemFileName'] = obj.pemFileName;
            } else {
                requestObject['password'] = obj.password || '';
            }
            return requestObject;
        } else {
            return;
        }
    }

    private videoWriter(obj): IVideoWriter {
        const authWithFile = obj.authentication === 'authWithFile' ? true : false;
        const requestObject = {
            'host': obj.host,
            'userName': obj.userName,
            'port': obj.port,
            'authWithFile': authWithFile,
            'channel': obj.channel,
            'writerPath': obj.writerPath,
            'fileName': obj.fileName,
            'fps': obj.fps
        };
        if (obj.channel === 'live') {
            requestObject['partitionTime'] = obj.partitionTime;
        }
        if (authWithFile) {
            requestObject['privateKey'] = obj.privateKey;
            requestObject['pemFileName'] = obj.pemFileName;
        } else {
            requestObject['password'] = obj.password || '';
        }
        return requestObject;
    }

    private videoStreamConsumer(obj): VideoStreamConsumer {
        // const selectedCols = this.helperService.filterItems(obj.selectedCols, ['name']);
        const authWithFile = obj.authentication === 'authWithFile' ? true : false;
        const requestObject = {
            'host': obj.host,
            'port': obj.port,
            'resolution': obj.resolution || false,
            'readerPath': obj.readerPath,
            'channel': obj.channel,
            'authWithFile': authWithFile,
            'userName': obj.userName,
            'fps': obj.fps
        }
        if (authWithFile) {
            requestObject['privateKey'] = obj.privateKey;
            requestObject['pemFileName'] = obj.pemFileName;
        } else {
            requestObject['password'] = obj.password || '';
        }
        return requestObject;
    }

    private sftpStreamReader(obj): ISftpStreamReader {
        // const selectedCols = this.helperService.filterItems(obj.selectedCols, ['name']);
        const authWithFile = obj.authentication_sftp === 'authWithFile' ? true : false;
        const selectedCols = this.helperService.filterIterable(obj.selectedCols, ['name', 'aliasName', 'colType']);
        let fileType: ISftpStreamReaderFileType = {};
        switch (obj.fileType) {
            case 'fileTypeCSV': fileType = {
                'fileTypeCSV': 'CSV',
                'header': (obj.header ? true : false),
                'inferSchema': (obj.inferSchema ? true : false),
                'multiline': (obj.multiline ? 'true' : 'false'),
                'delimiter': (obj.delimiter ? obj.delimiter : '')
            }
                if (!obj.header) {
                    fileType.customHeader = obj.customHeader || ''
                }
                break;
            case 'dataTypeJson': fileType = {
                'dataTypeJson': 'JSON',
                'multiline': (obj.multiline ? 'true' : 'false'),
                'charset': obj.charset
            }
                break;
            case 'fileTypeXML': fileType = this.getXML(obj);
                break;
            case 'dataTypeAvro': fileType = this.getAvro(obj);
                break;
        }
        if (selectedCols[0] !== 'false') {
            const requestObject: ISftpStreamReader = {
                'host': obj.host,
                'port': obj.port,
                'addFileName': obj.addFileName || false,
                'readerPath': obj.readerPath,
                'fileMetadataTopic': obj.fileMetadataTopic,
                'channel': obj.channel,
                'authWithFile': authWithFile,
                'selectedCols': selectedCols,
                'userName': obj.userName,
                'password': obj.password,
                'separator': obj.separator,
                'fileType': fileType
            };
            if (fileType.fileTypeCSV) {
                requestObject.separator = obj.separator;
            }
            if (authWithFile) {
                requestObject['privateKey'] = obj.privateKey;
                requestObject['pemFileName'] = obj.pemFileName;
            } else {
                requestObject['password'] = obj.password || '';
            }
            return requestObject;
        } else {
            return;
        }
    }

    private opcUaConsumer(obj): IOpcUaConsumer {
        return {
            'url': obj.url,
            'securityPolicy': obj.securityPolicy,
            'messageSecurityMode': obj.messageSecurityMode,
            'certificate': obj.certificate,
            'certificateFilename': obj.certificateFilename,
            'privateKey': obj.privateKey,
            'privateKeyFilename': obj.privateKeyFilename,
            'sourceNode': obj.sourceNode,
            'eventNode': obj.eventNode
        };
    }
    private mqttConsumer(obj): IMqttConsumer {
        const authWithFile = obj.authentication === 'authWithFile' ? true : false;
        const requestObject = {
            'host': obj.host,
            'port': obj.port,
            'qos': obj.qos,
            'mqtt_topic': obj.mqtt_topic,
            'authWithFile': authWithFile,
            'userName': obj.userName
        };

        if (authWithFile) {
            requestObject['privateKey'] = obj.privateKey;
            requestObject['fileName'] = obj.fileName;
        } else {
            requestObject['password'] = obj.password || '';
        }
        return requestObject;
    }

    private sftpMonitor(obj): ISftpMonitor {
        const authWithFile = obj.authentication === 'authWithFile' ? true : false;
        const requestObject = {
            'host': obj.host,
            'port': obj.port,
            'directoryPath': obj.directoryPath,
            'copyDirectoryPath': obj.copyDirectoryPath,
            'channel': obj.channel,
            'authWithFile': authWithFile,
            'userName': obj.userName
        };

        if (authWithFile) {
            requestObject['privateKey'] = obj.privateKey;
            requestObject['pemFileName'] = obj.pemFileName;
        } else {
            requestObject['password'] = obj.password || '';
        }

        return requestObject;
    }

    private replaceText(obj): IReplaceText {
        return {
            'columns': obj.columns
        };
    }

    private hdfsReader(obj): IHdfsReader {
        const objectMapper = {
            'fileTypeCSV': () => this.getCSV(obj, true),
            'dataTypeJson': () => this.getJSON(obj),
            'fileTypeParquet': () => this.getParquet(obj),
            'dataTypeAvro': () => this.getAvro(obj),
            'fileTypeXML': () => this.getXML(obj),
            'fileTypeORC': () => this.getORC(obj),
        };
        const object = { ...obj }
        const returnObj: IHdfsReader = obj
        const selectedColumns = this.helperService.filterIterable(object.selectedColumns, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            const partitionColumns = this.helperService.filterItems(object.partitionColumns, ['name']);
            let partitionColArray = [];
            partitionColumns.forEach(pc => partitionColArray.push(pc.name));
            returnObj.selectedColumns = selectedColumns
            returnObj.partitionColumns = partitionColArray
            returnObj.fileFormat = objectMapper[obj.fileFormat]()
            if (object.fileFormat === 'fileTypeCSV') {
                returnObj.separator = object.separator;
                returnObj.fileFormat.multiline = object.multiline ? 'true' : 'false';
                if (!obj.header) {
                    returnObj.fileFormat.customHeader = object.customHeader;
                }
            }
            return returnObj;
        } else {
            return;
        }
    }

    private hdfsWriter(obj): IHdfsWriter {
        // const selectedColumns = this.helperService.filterItems(obj.selectedColumns, ['name']);
        const partitionColumns = this.helperService.filterItems(obj.partitionColumns, ['name']);
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        let partitionColArray = [];
        partitionColumns.forEach(pc => partitionColArray.push(pc.name));
        if (selectedColumns[0] !== 'false') {
            return {
                'host': obj.host,
                'port': obj.port,
                'table': obj.table,
                'zone': obj.zone,
                'selectedColumns': selectedColumns,
                'partitionColumns': partitionColArray,
                'saveMode': obj.saveMode,
                'hdfsWriterSchema': obj.hdfsWriterSchema,
                'hdfsWriterSchemaFileName': obj.hdfsWriterSchemaFileName,
                'format': obj.format
            };
        } else {
            return;
        }
    }

    private deltaReader(obj): IDeltaReader {
        const partitionColumns = this.helperService.filterItems(obj.partitionColumns, ['name']);
        let partitionColArray = [];
        partitionColumns.forEach(pc => partitionColArray.push(pc.name));
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        const objectMapper = {
            'azure': () => this.getAzure(obj),
            's3': () => this.getS3(obj),
            'databricks': () => this.getDatabricks(obj)
        };
        const returnData: IDeltaReader = {
            readLocationType: obj.readLocationType,
            enableReadDeletionVector: obj.enableReadDeletionVector,
            readFromTimestamp: obj.readFromTimestamp,
            readFromChangeVersion: obj.readFromChangeVersion,
            selectedColumns: selectedColumns,
            partitionColumns: partitionColArray,
        }
        if (obj.readLocationType === 's3') {
            returnData.readTypeS3 = objectMapper[obj.readLocationType]()
        }
        if (obj.readLocationType === 'azure') {
            returnData.readTypeAzure = objectMapper[obj.readLocationType]()
        }
        if (obj.readLocationType === 'databricks') {
            returnData.readTypeDatabricks = objectMapper[obj.readLocationType]()
        }
        return returnData
    }

    private s3Reader(obj): IS3Reader {
        const objectMapper = {
            'fileTypeCSV': () => this.getCSV(obj),
            'dataTypeJson': () => this.getJSON(obj),
            'fileTypeParquet': () => this.getParquet(obj),
            'dataTypeAvro': () => this.getAvro(obj),
            'fileTypeXML': () => this.getXML(obj),
            'fileTypeORC': () => this.getORC(obj),
        };
        const partitionColumns = this.helperService.filterItems(obj.partitionColumns, ['name']);
        let partitionColArray = [];
        partitionColumns.forEach(pc => partitionColArray.push(pc.name));
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            const returnData: IS3Reader = {
                s3AccessKey: obj.s3AccessKey,
                s3SecretKey: obj.s3SecretKey,
                table: obj.table,
                selectedColumns: selectedColumns,
                partitionColumns: partitionColArray,
                fileFormat: objectMapper[obj.fileFormat](),
                query: obj.query,
                limit: obj.limit,
                snsTrigger: obj.snsTrigger
            }
            if (obj.fileFormat === 'fileTypeCSV') {
                returnData.fileFormat.delimiter = obj.delimiter;
                returnData.fileFormat.multiline = obj.multiline ? 'true' : 'false';
                if (!obj.header) {
                    returnData.fileFormat.customHeader = obj.customHeader;
                }
            }
            if (!obj.snsTrigger) {
                returnData.s3BucketName = obj.s3BucketName
                returnData.zone = obj.zone
            }
            return returnData
        } else {
            return null;
        }
    }

    private athenaReader(obj): IAthenaReader {
        const returnData: IAthenaReader = {
            athenaTableName: obj.athenaTableName,
            athenaDatabaseName: obj.athenaDatabaseName,
            zone: obj.zone,
            athenaQuery: obj.athenaQuery,
            limit: obj.limit,
            athenaAccessKey: obj.athenaAccessKey,
            athenaSecretKey: obj.athenaSecretKey,
            queryLocation: obj.queryLocation,
            dataSource: obj.dataSource,
            workGroup: obj.workGroup
        }
        return returnData;
    }

    private datalakeWriter(obj):lakeWriter{
     const partitionColumns = this.helperService.filterItems(obj.writerPartitionKey, ['name']);
        const partitionCols = [];
        partitionColumns.forEach(pc => { partitionCols.push(pc['name']); });
        const writerSelectedCols = this.helperService.filterIterable(obj.writerSelectedCols, ['name', 'aliasName', 'colType']);
      return {
         'schema': obj.schema,
         'writerFileType': obj.writerFileType,
         'writerSaveMode': obj.writerSaveMode,
         'lakeWriterSchema': obj.lakeWriterSchema,
         'lakeWriterSchemaFileName': obj.lakeWriterSchemaFileName,
         'table': obj.table,
         'dbName': obj.dbName,
         'hudiWriteOperation': obj.hudiWriteOperation,
         'hudiRecordKey': obj.hudiRecordKey,
         'hudiPreCombineKey': obj.hudiPreCombineKey,
         'hudiTableWriteType': obj.hudiTableWriteType,
         'writerPartitionKey': partitionCols,
         'writerSelectedCols': writerSelectedCols
      }
    }

    private s3Writer(obj): IS3Writer {
        const partitionColumns = this.helperService.filterItems(obj.writerPartitionKey, ['name']);
        const partitionCols = [];
        partitionColumns.forEach(pc => { partitionCols.push(pc['name']); });
        const writerSelectedCols = this.helperService.filterIterable(obj.writerSelectedCols, ['name', 'aliasName', 'colType']);
        if (writerSelectedCols[0] !== 'false') {
            return {
                's3WriterBucketName': obj.s3WriterBucketName,
                'writerS3AccessKey': obj.writerS3AccessKey,
                'writerS3SecretKey': obj.writerS3SecretKey,
                'writerTable': obj.writerTable,
                's3WriterSchema': obj.s3WriterSchema,
                's3WriterSchemaFileName': obj.s3WriterSchemaFileName,
                'writerZone': obj.writerZone,
                'writerSelectedCols': writerSelectedCols,
                'writerFileType': obj.writerFileType,
                'writerSaveMode': obj.writerSaveMode,
                'writerPartitionKey': partitionCols
            };
        } else {
            return;
        }
    }

    private splitComponent(obj): ISplitComponent {
        /** Convert 'splitData' newColumns into Array<string> */
        obj.splitData = obj.splitData.map(data => {
            if (data.newColumns instanceof Array) {
                data.newColumns = data.newColumns.join();
            }
            const newColumns: string = data.newColumns || '';
            const newColumnsArray: string[] = newColumns.split(',').map(col => col.trim());
            data.newColumns = newColumnsArray;
            return data;
        });

        return {
            'splitData': obj.splitData,
            'keepOriginalColumn': obj.keepOriginalColumn || false
        };
    }

    private aggregation(obj): IAggregation {
        obj.aggregations = obj.aggregations.map(data => {
            if (data.columns instanceof Array) {
                data.columns = data.columns.join();
            }
            const columns: string = data.columns || '';
            const columnsArray: string[] = columns.split(',').map(col => col.trim());
            data.columns = columnsArray;
            return data;
        });

        return {
            'aggregations': obj.aggregations
        };
    }

    private queryComponent(obj): IQuery {
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            return {
                'query': obj.query,
                'tableName': obj.tableName,
                'queryType': obj.queryType,
                'schemaFileName': obj.schemaFileName,
                'schema': obj.schema,
                'selectedColumns': selectedColumns
            };
        } else {
            return;
        }
    }

    private pandasQueryComponent(obj): PandasQuery {
        return {
            'pd_query': obj.pd_query,
            'tableName': obj.tableName,
        };
    }

    private scheduler(obj): IScheduler {
        let payload = "";
        if (obj.payload == "") {
            payload = JSON.stringify({ "key": "value" });
        }
        else {
            payload = obj.payload;
        }
        const timezone = TimezoneData.find(e => e.value === obj?.timezoneString);
        return {
            'schedulerName': obj.schedulerName,
            'scheduleTime': obj.scheduleTime,
            'payload': payload,
            'timezoneString': obj?.timezoneString,
            'timeZone': timezone?.offset || new Date().getTimezoneOffset().toString(),
            'runAtActivation': false
        };
    }

    private flattenJson(obj): IFlattenJson {
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            return {
                'selectedColumns': selectedColumns
            };
        } else {
            return;
        }
    }

    private customPythonScript(obj): ICustomPythonScript {
        const keyValueInputs = this.helperService.filterItems(obj.keyValueInputs, ['key', 'value']);
        if (obj.libraryList) {
            if (obj.libraryList instanceof Array) {
                obj.libraryList = obj.libraryList.join();
            }
            obj.libraryList = obj.libraryList.split(',').map(col => col.trim());
            obj.libraryList.forEach((lib, index) => {
                if (lib === '') {
                    obj.libraryList.splice(index, 1);
                }
            });
        }
        const retunObj: ICustomPythonScript = {
            componentName: obj.componentName,
            script: obj.script ? obj.script.replace(/\t/g, '    ') : obj.script,
            startFunName: obj.startFunName,
            inputData: JSON.stringify(keyValueInputs),
            libraryList: (obj.libraryList === '') ? [] : obj.libraryList,
            funInputType: obj.funInputType || '',
            scriptExecutionType: obj.scriptExecutionType
        }
        if (obj.scriptExecutionType === "pythonScriptRunner") {
            retunObj.pythonProjectId = obj.pythonProjectId;
            retunObj.pythonScriptId = obj.pythonScriptId;
        }
        return retunObj;
    }

    private pysparkScript(obj): ICustomPythonScript {
        const keyValueInputs = this.helperService.filterItems(obj.keyValueInputs, ['key', 'value']);
        if (obj.libraryList) {
            if (obj.libraryList instanceof Array) {
                obj.libraryList = obj.libraryList.join();
            }
            obj.libraryList = obj.libraryList.split(',').map(col => col.trim());
            obj.libraryList.forEach((lib, index) => {
                if (lib === '') {
                    obj.libraryList.splice(index, 1);
                }
            });
        }
        const retunObj: ICustomPythonScript = {
            componentName: obj.componentName,
            script: obj.script ? obj.script.replace(/\t/g, '    ') : obj.script,
            startFunName: obj.startFunName,
            inputData: JSON.stringify(keyValueInputs),
            libraryList: (obj.libraryList === '') ? [] : obj.libraryList,
            funInputType: obj.funInputType || '',
            scriptExecutionType: obj.scriptExecutionType
        }
        if (obj.scriptExecutionType === "pythonScriptRunner") {
            retunObj.pythonProjectId = obj.pythonProjectId;
            retunObj.pythonScriptId = obj.pythonScriptId;
        }
        return retunObj;
    }

    private streamerComponent(obj): StreamerComponent {
        return {
            inputFields: obj.inputFields,
            allowedLateness: obj.allowedLateness + ' seconds',
            window: {
                windowField: obj.windowField,
                windowTime: obj.windowTime + ' seconds,' + obj.slidingTime + ' seconds'
            },
            aggregation: {
                aggregationField: obj.aggregationField,
                operations: obj.operations
            }
        };
    }

    private notificationPublisher(obj): NotificationPublisher {
        if (obj.notificationType === 'SNS') {
            return {
                notificationType: obj.notificationType,
                notificationMetadata: {
                    snsAccessKey: obj.snsAccessKey,
                    snsSecretKey: obj.snsSecretKey,
                    snsTopicArn: obj.snsTopicArn,
                    snsRegion: obj.snsRegion
                }
            };
        } else if (obj.notificationType === 'Google-Pubsub') {
            return {
                notificationType: obj.notificationType,
                notificationMetadata: {
                    pubsubTopicName: obj.pubsubTopicName,
                    authFile: obj.authFile,
                    authFileName: obj.authFileName
                }
            };
        }
    }

    private notificationSubscriber(obj): NotificationSubscriber {
        if (obj.notificationSType === 'SNS') {
            return {
                notificationSType: obj.notificationSType,
                notificationSMetadata: {
                    sAccessKey: obj.sAccessKey,
                    sSecretKey: obj.sSecretKey,
                    sSqsUrl: obj.sSqsUrl,
                    sRegion: obj.sRegion
                }
            };
        } else if (obj.notificationSType === 'Google-Pubsub') {
            return {
                notificationSType: obj.notificationSType,
                notificationSMetadata: {
                    sProjectId: obj.sProjectId,
                    sSubscriptionName: obj.sSubscriptionName,
                    authFile: obj.authFile,
                    authFileName: obj.authFileName
                }
            };
        }
    }

    private sandboxWriter(obj): SandboxWriter {
        const sandboxCols = this.helperService.filterIterable(obj.sandboxWriterSelectedCols, ['name', 'aliasName', 'colType']);
        const returnObj: SandboxWriter = {
            sandboxStorageType: obj.sandboxStorageType,
            sandboxWriterFileType: obj.sandboxWriterFileType,
            sandboxWriterSaveMode: obj.sandboxWriterSaveMode,
            sandboxWriterSchema: obj.sandboxWriterSchema,
            sandboxWriterSchemaFileName: obj.sandboxWriterSchemaFileName,
            sandboxWriterSelectedCols: sandboxCols,
            sandboxWriterTable: obj.sandboxWriterTable,
            sandboxWriterDisplayName: obj.sandboxWriterDisplayName
        }
        if (obj.sandboxStorageType === 's3') {
            returnObj.sandboxS3WriterBucketName = obj.sandboxS3WriterBucketName;
            returnObj.sandboxWriterZone = obj.sandboxWriterZone;
            returnObj.sandboxwriterS3AccessKey = obj.sandboxwriterS3AccessKey;
            returnObj.sandboxWriterS3SecretKey = obj.sandboxWriterS3SecretKey;
        }
        return returnObj;
    }

    private datalakeReader(obj):lakeHouseReader{
        const lakeHouseCol = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        const partitionColumns = this.helperService.filterItems(obj.partitionColumns, ['name']);
        const partitionColArray = [];
        partitionColumns.forEach(pc => partitionColArray.push(pc.name));
        return {
            table :obj.table        ,              
            hudiQueryType :obj.hudiQueryType,         
            schema : obj.schema,  
            query : obj.query              ,           
            limit :obj.limit                ,         
            selectedColumns : lakeHouseCol   ,                
            partitionColumns : partitionColArray,                 
            enableHiveSync : obj.enableHiveSync  ,                  
            startCommitTime : obj.startCommitTime ,                    
            endCommitTime : obj.endCommitTime      ,               
            enableTimeTravel : obj.enableTimeTravel ,                   
            timeTravelInstant : obj.timeTravelInstant,                       
            hudiTableWriteType : obj.hudiTableWriteType,                    
            dbName : obj.dbName
        }
    }

    private sandboxReader(obj): ISandboxReader {
        const objectMapper = {
            'fileTypeCSV': () => this.getCSV(obj),
            'dataTypeJson': () => this.getJSON(obj),
            'fileTypeParquet': () => this.getParquet(obj),
            'dataTypeAvro': () => this.getAvro(obj),
            'fileTypeXML': () => this.getXML(obj),
            'fileTypeORC': () => this.getORC(obj),
            'fileTypeExcel': () => this.getExcel(obj)
        };
        const sandboxCols = this.helperService.filterIterable(obj.sandboxReaderSelectedCols, ['name', 'aliasName', 'colType']);
        const partitionColumns = this.helperService.filterItems(obj.sandboxReaderPartitionColumns, ['name']);
        const partitionColArray = [];
        partitionColumns.forEach(pc => partitionColArray.push(pc.name));
        const returnObj: ISandboxReader = {
            sandboxReaderStorageType: obj.sandboxReaderStorageType,
            sandboxReaderId: obj.sandboxReaderId || 0,
            sandboxReaderTable: obj.sandboxReaderTable || '',
            sandboxReaderNetworkPath: obj.sandboxReaderNetworkPath || '',
            sandboxReaderSelectedCols: sandboxCols,
            sandboxReaderPartitionColumns: partitionColArray,
            sandboxReaderFileFormat: objectMapper[obj.sandboxReaderFileFormat](),
            sandboxReaderQuery: obj.sandboxReaderQuery,
            sandboxReaderLimit: obj.sandboxReaderLimit
        }
        if (obj.sandboxReaderFileFormat === 'fileTypeCSV') {
            returnObj.sandboxReaderSeparator = obj.sandboxReaderSeparator;
            returnObj.sandboxReaderFileFormat.multiline = obj.multiline ? 'true' : 'false';
            if (!obj.header) {
                returnObj.sandboxReaderFileFormat.customHeader = obj.customHeader;
            }
        } else if (obj.sandboxReaderFileFormat === 'fileTypeExcel') {
            if (!obj.header) {
                returnObj.sandboxReaderFileFormat.customHeader = obj.customHeader;
            }
            returnObj.sandboxReaderFileFormat.sheetName = obj.sheetName;
        }
        // if (obj.sandboxReaderStorageType === 's3') {
        //     returnObj.sandboxReaderS3BucketName = obj.sandboxReaderS3BucketName;
        //     returnObj.sandboxReaderS3AccessKey = obj.sandboxReaderS3AccessKey;
        //     returnObj.sandboxReaderS3SecretKey = obj.sandboxReaderS3SecretKey;
        //     returnObj.sandboxReaderZone = obj.sandboxReaderZone;
        // }
        return returnObj;
    }

    private dsLabCustomCode(metaInfo): DSLabRunner {
        const keyValueInputs = metaInfo.dsLabInputData ? this.helperService.filterItems(metaInfo.dsLabInputData, ['key', 'value']) : [];
        return {
            dsLabExecutionType: metaInfo.dsLabExecutionType,
            dsLabFunInputType: metaInfo.dsLabFunInputType,
            dsLabProjectId: metaInfo.dsLabProjectId,
            dsLabScriptId: metaInfo.dsLabScriptId,
            dsLabScript: metaInfo.dsLabScript,
            dsLabExternalLibrary: metaInfo.dsLabExternalLibrary,
            dsLabFunctionName: metaInfo.dsLabFunctionName,
            dsLabInputData: JSON.stringify(keyValueInputs)
        }
    }

    private dslabRunner(obj, metaInfo): DSLabRunner {
        if (metaInfo.dsLabExecutionType === 'dsLabScriptRunner') {
            const keyValueInputs = metaInfo.dsLabInputData ? this.helperService.filterItems(metaInfo.dsLabInputData, ['key', 'value']) : [];
            return {
                dsLabExecutionType: metaInfo.dsLabExecutionType,
                dsLabFunInputType: metaInfo.dsLabFunInputType,
                dsLabProjectId: metaInfo.dsLabProjectId,
                dsLabScriptId: metaInfo.dsLabScriptId,
                dsLabScript: metaInfo.dsLabScript,
                dsLabExternalLibrary: metaInfo.dsLabExternalLibrary,
                dsLabFunctionName: metaInfo.dsLabFunctionName,
                dsLabInputData: JSON.stringify(keyValueInputs)
            }
        } else {
            return {
                dsLabExecutionType: metaInfo.dsLabExecutionType,
                dsLabProjectId: metaInfo.dsLabProjectId?.toString(),
                dsLabModelId: metaInfo.dsLabModelId?.toString()
            };
        }
    }

    private autoMLRunner(obj, metaInfo): AutoMLRunner {
        let returnObj = {
            // autoMLProjectId: metaInfo.autoMLProjectId,
            autoMLModelId: metaInfo.autoMLModelId
        };
        if (metaInfo?.autoMLProjectId) {
            returnObj['autoMLProjectId'] = (metaInfo.autoMLProjectId).toString()
        }
        return returnObj
    }

    private jobTrigger(obj): JobTrigger {
        return {
            job_id: obj.job_id,
            triggerType:obj.triggerType
        };
    }

    private dlpComponent(obj, metaInfo): DLPComponent {
        if (obj.dataLossProtections && obj.dataLossProtections.length > 0) {
            obj.dataLossProtections.forEach(dlp => {
                dlp.type = dlp.ruleType === 'none' ? '' : dlp.type;
                dlp.reverseOrder ? (dlp.reverseOrder = dlp.reverseOrder.toString()) : '';
                dlp.startIndex ? (dlp.startIndex = parseInt(dlp.startIndex)) : '';
                dlp.length ? (dlp.length = parseInt(dlp.length)) : '';
                this.helperService.removeKeyFromObject(dlp, 'undefined');
            })
            return obj;
        }
    }

    private customScalaScript(obj): ICustomScalaScript {
        if (obj.externalLibrary) {
            if (obj.externalLibrary instanceof Array) {
                obj.externalLibrary = obj.externalLibrary.join();
            }
            obj.externalLibrary = obj.externalLibrary.split(',').map(col => col.trim());
            obj.externalLibrary.forEach((lib, index) => {
                if (lib === '') {
                    obj.externalLibrary.splice(index, 1);
                }
            });
        }
        if (obj.sourceScriptType === 'script') {
            return {
                'script': obj.script,
                'externalLibrary': obj.externalLibrary
            };
        } else {
            return {
                'script': obj.script,
                'fileName': obj.fileName,
                'sourceScriptType': obj.sourceScriptType
            };
        }
    }

    private apiServerIngestion(obj): IApiServerIngestion {
        return {
            'ingestionId': obj.ingestionId,
            'ingestionSecret': obj.ingestionSecret,
            'message': obj.message
        };
    }

    private rabbitMQConsumer(obj): RabbitMQConsumer {
        return {
            'RBMQConsumer_host': obj.RBMQConsumer_host,
            'RBMQConsumer_port': parseInt(obj.RBMQConsumer_port),
            'RBMQConsumer_userName': obj.RBMQConsumer_userName,
            'RBMQConsumer_password': obj.RBMQConsumer_password,
            'RBMQConsumer_queue': obj.RBMQConsumer_queue,
            'RBMQConsumer_vhost': obj.RBMQConsumer_vhost || ''
        };
    }

    private dataGenerator(obj): DataGenerator {
        return {
            'dg_schema': obj.dg_schema,
            'dgSchemaFileName': obj.dgSchemaFileName,
            'dgSchemaFile': obj.dgSchemaFile,
            'iterations': Number(obj.iterations),
            'delay': Number(obj.delay),
            'batchSize': Number(obj.batchSize),
        };
    }

    private rabbitMQProducer(obj): RabbitMQProducer {
        if (obj.rbmq_producer_exchange_type === 'headers') {
            return {
                'rbmq_producer_host': obj.rbmq_producer_host,
                'rbmq_producer_port': obj.rbmq_producer_port,
                'rbmq_producer_userName': obj.rbmq_producer_userName,
                'rbmq_producer_password': obj.rbmq_producer_password,
                'rbmq_producer_queue': obj.rbmq_producer_queue,
                'rbmq_producer_vhost': obj.rbmq_producer_vhost || '',
                'rbmq_producer_exchange': obj.rbmq_producer_exchange,
                'rbmq_producer_queue_type': obj.rbmq_producer_queue_type,
                'rbmq_producer_exchange_type': obj.rbmq_producer_exchange_type,
                'rbmq_producer_x_match': obj.rbmq_producer_x_match,
                'rbmq_producer_binding_header': obj.rbmq_producer_binding_header,
                'rbmq_producer_publishing_header': obj.rbmq_producer_publishing_header
            };
        } else {
            return {
                'rbmq_producer_host': obj.rbmq_producer_host,
                'rbmq_producer_port': obj.rbmq_producer_port,
                'rbmq_producer_userName': obj.rbmq_producer_userName,
                'rbmq_producer_password': obj.rbmq_producer_password,
                'rbmq_producer_queue': obj.rbmq_producer_queue,
                'rbmq_producer_vhost': obj.rbmq_producer_vhost || '',
                'rbmq_producer_exchange': obj.rbmq_producer_exchange,
                'rbmq_producer_queue_type': obj.rbmq_producer_queue_type,
                'rbmq_producer_exchange_type': obj.rbmq_producer_exchange_type,
                'rbmq_producer_bind_key': obj.rbmq_producer_bind_key,
                'rbmq_producer_publish_key': obj.rbmq_producer_publish_key
            };
        }

    }

    private apiServerIngestionPython(obj): IApiDataIngestion {
        return {
            'ingestionId': obj.ingestionId,
            'ingestionSecret': obj.ingestionSecret,
            'ingestionType': obj.ingestionType
        };
    }

    private webhookListener(obj): IWebhookListener {
        return {
            'webhook_ingestionId': obj.webhook_ingestionId,
            'webhook_ingestionSecret': obj.webhook_ingestionSecret
        };
    }

    private awsSnsMonitor(obj): IAwsSnsMonitor {
        return {
            'accessKey': obj.accessKey,
            'secretKey': obj.secretKey,
            'sqsUrl': obj.sqsUrl,
            'region': obj.region
        };
    }

    private awsKinesis(obj): IAwsKinesis {
        return {
            'accessKey': obj.accessKey,
            'secretKey': obj.secretKey,
            'streamName': obj.streamName,
            'region': obj.region
        };
    }

    private gcsMonitor(obj): IGCSMonitor {
        return {
            'bucketName': obj.bucketName,
            'directoryPath': obj.directoryPath,
            'copyDirectoryPath': obj.copyDirectoryPath,
            'copyBucketName': obj.copyBucketName,
            'privateKey': obj.privateKey,
            'pemFileName': obj.pemFileName,
        };
    }

    private gcsReader(obj): IGCSReader {
        return {
            'bucketName': obj.bucketName,
            'directoryPath': obj.directoryPath,
            'privateKey': obj.privateKey,
            'pemFileName': obj.pemFileName
        };
    }

    private emailComponent(obj, metaInfo): IEmailComponent {
        metaInfo.emailReceivers = (metaInfo.emailReceivers.charAt(0) === '[') ? metaInfo.emailReceivers : "[" + metaInfo.emailReceivers + "]";
        const selectedColumns = this.helperService.filterEmailInput(metaInfo.emailInput, ['path', 'inputVariable', 'dataType']);
        if (selectedColumns[0] !== 'false') {
            return metaInfo;
        } else {
            return;
        }

    }

    private websocketProducer(obj): IWebsocketProducer {
        return {
            'baseUrl': 'default_url',
            'port': '9000',
            'routePath': '',
            'kafkaOffsetConfig': '',
            'ws_ingestionId': obj.ws_ingestionId,
            'ws_ingestionSecret': obj.ws_ingestionSecret,
        };
    }

    private tcpListener(obj): ITCPListener {
        return {
            'tcpHost': obj.tcpHost,
            'tcpPort': obj.tcpPort,
            'tcpUsername': obj.tcpUsername,
            'tcpPassword': obj.tcpPassword,
        };
    }

    private websocketListener(obj): IWebsocketListener {
        return {
            'baseUrl': obj.baseUrl,
            'port': obj.port,
            'sslRequired': obj.sslRequired || false,
            'routePath': obj.routePath,
        };
    }

    private dateFormatter(obj): DateFormatter {

        const dateColumns = [];
        obj.dateColumns.forEach(col => {
            if (col.columnName) {
                col['defaultDate'] = '';
                dateColumns.push(col);
            }
        });

        // const selectedColumns = this.helperService.filterItems(obj.selectedColumns, ['name']);
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            return {
                'dateColumns': dateColumns,
                'selectedColumns': selectedColumns,
                'limit': obj.limit,
                'query': obj.query || ''
            };
        } else {
            return;
        }
    }

    private rModel(obj, metaInfo): Rmodel {
        if (obj && obj.componentUIMetaData) {
            let index = obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data.findIndex(data => data.modelId == metaInfo.rmodelName);
            if (index != -1) {
                // return {
                //     'script': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].script,
                //     'scriptId': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].scriptId,
                //     'scriptName': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].scriptName,
                //     // 'updatedOn': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].updatedOn
                // }
                return {
                    'rmodelId': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].modelId,
                    'rmodelName': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].aliasName,
                    'url': metaInfo.url
                };
            }
        }
        return metaInfo;
    }
    private sparkModel(obj, metaInfo): SparkModel {
        if (obj && obj.componentUIMetaData) {
            let index = obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data.findIndex(data => data.aliasName == metaInfo.sparkmodelName);
            if (index != -1) {
                return {
                    'sparkmodelName': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].aliasName,
                    'sparkmodelId': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].modelId,
                };
            }
        }
        return metaInfo;
    }

    private pythonModel(obj, metaInfo): PythonModel {
        if (obj && obj.componentUIMetaData) {
            let modelIdx = obj.componentUIMetaData.properties.findIndex(ctrl => ctrl.key === 'modelType');
            let idx = obj.componentUIMetaData.properties[modelIdx].options.findIndex(model => model.key === metaInfo.modelType);
            let resp = obj.componentUIMetaData.properties[modelIdx].options[idx].controlSet[0].dynamicOption.response.binding.data;
            let index = resp.findIndex(data => data.modelId == metaInfo.pythonmodelName);
            return {
                'pythonmodelName': resp[index].aliasName,
                'pythonmodelId': resp[index].modelId,
                'modelType': metaInfo.modelType
            };
        }
    }


    private pythonVideoModel(obj, metaInfo): PythonVideoModel {
        if (obj && obj.componentUIMetaData) {
            let index = obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data.findIndex(data => data.modelId == metaInfo.pythonmodelName);
            if (index != -1) {
                return {
                    'pythonmodelName': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].aliasName,
                    'pythonmodelId': metaInfo.pythonmodelName,
                };
            }
        }
        return metaInfo;
    }

    private custompythonModel(obj, metaInfo): CustomPythonModel {
        if (obj && obj.componentUIMetaData) {
            let index = obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data.findIndex(data => data.aliasName == metaInfo.pythonmodelName);
            if (index != -1) {
                return {
                    'pythonmodelName': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].aliasName,
                    'pythonmodelId': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].modelId,
                };
            }
        }
        return metaInfo;
    }

    private sqoop(obj): Sqoop {
        const authWithFile = obj.authentication === 'authWithFile' ? true : false;
        const requestObject = {
            'host': obj.host,
            'port': obj.port,
            'command': obj.command,
            'authWithFile': authWithFile,
            'username': obj.username
        };
        if (authWithFile) {
            requestObject['privateKey'] = obj.privateKey;
            requestObject['pemFileName'] = obj.pemFileName;
        } else {
            requestObject['password'] = obj.password || '';
        }
        return requestObject;
    }

    private bigSparkqueryReader(obj): BigSparkQueryReader {
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        const requestObject = {
            'dataset': obj.dataset,
            'tableName': obj.tableName || "",
            'project': obj.project,
            'query': obj.query,
            'limit': obj.limit,
            'uploadJson': obj.uploadJson,
            'uploadJsonName': obj.uploadJsonName,
            'selectedColumns': selectedColumns,
        }
        return requestObject;
    }

    private bigqueryReader(obj): BigQueryReader {
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        const connectionType = obj.connectionType === 'apiKey' ? false : true;
        const requestObject = {
            'connectionType': obj.connectionType,
            'datasetId': obj.datasetId,
            'tableId': obj.tableId,
            'query': obj.query,
            'limit': obj.limit,
            'location': obj.location,
            'selectedColumns': selectedColumns,
        }; if (connectionType) {
            requestObject['uploadJson'] = obj.uploadJson;
            requestObject['uploadJsonName'] = obj.uploadJsonName;
        } else {
            // requestObject['token'] = obj.token || '';
        }
        return requestObject;
    }

    private customScript(obj): CustomScript {
        const authWithFile = obj.authentication === 'authWithFile' ? true : false;
        const inputArgument = this.helperService.filterItems(obj.inputArgument, ['key']);
        const requestObject = {
            'host': obj.host,
            'port': obj.port,
            'fileName': obj.fileName,
            'filePath': obj.filePath,
            'inputArgument': inputArgument,
            'authWithFile': authWithFile,
            'eventFileLocation': obj.eventFileLocation || '',
            'scriptType': obj.scriptType,
            'username': obj.username
        };
        if (authWithFile) {
            requestObject['privateKey'] = obj.privateKey;
            requestObject['pemFileName'] = obj.pemFileName;
        } else {
            requestObject['password'] = obj.password || '';
        }
        return requestObject;
    }

    private mongoDBReader(obj): IMongoDBReader {
        const selectedColumns = this.helperService.filterIterable(obj.selectedCols, ['name', 'aliasName', 'colType']);
        const reqObj = {
            'connectionType': obj.connectionType,
            'host': obj.host,
            'userName': obj.userName,
            'port': '',
            'password': obj.password,
            'databaseName': obj.databaseName,
            'collectionName': obj.collectionName,
            'query': obj.query,
            'limit': obj.limit,
            'params': obj.params,
            'mongodbReaderSchema': obj.mongodbReaderSchema,
            'mongodbReaderSchemaFileName': obj.mongodbReaderSchemaFileName,
            'mongodbReaderPartitionColumn': obj.mongodbReaderPartitionColumn,
            'mongoReaderEnableSSL': obj.mongoReaderEnableSSL,
            'isClusterSharded': obj.isClusterSharded ? obj.isClusterSharded : false,
            'selectedCols': selectedColumns
        }
        if (obj.connectionType === 'standard') { //port field hidden for srv type
            reqObj['port'] = obj.port;
        }
        if (obj.connectionType === 'connectionString') {
            reqObj['host'] = '';
            reqObj['port'] = '';
            reqObj['userName'] = '';
            reqObj['password'] = '';
            reqObj['mongoReaderConnectionString'] = obj.mongoReaderConnectionString;
        }
        if (obj.mongoReaderEnableSSL) {
            reqObj['mongoReaderCertificateFolder'] = obj.mongoReaderCertificateFolder;
        }
        return reqObj;
    }

    private mongoChangeStream(obj): IMongoChangeStream {
        const returnObj: IMongoChangeStream = {
            changestream_connectionType: obj.changestream_connectionType,
            changestream_connectionString: obj.changestream_connectionString,
            changestream_databaseName: obj.changestream_databaseName,
            changestream_collectionName: obj.changestream_collectionName,
            changestream_operationtype: obj.changestream_operationtype,
            changestream_userName: '',
            changestream_password: '',
            changestream_enableSSL: obj.changestream_enableSSL,
        }
        if (obj.changestream_connectionType === 'standard') { //port field hidden for srv type
            returnObj.changestream_host = obj.changestream_host;
            returnObj.changestream_port = obj.changestream_port;
            returnObj.changestream_userName = obj.changestream_userName;
            returnObj.changestream_params = obj.changestream_params;
            returnObj.changestream_password = obj.changestream_password;
        } else if (obj.changestream_connectionType === 'srv') {
            returnObj.changestream_host = obj.changestream_host;
            returnObj.changestream_userName = obj.changestream_userName;
            returnObj.changestream_port = '';
            returnObj.changestream_params = obj.changestream_params;
            returnObj.changestream_password = obj.changestream_password;
        }
        if (obj.changestream_enableSSL) {
            returnObj['changestream_certificate_folder'] = obj.changestream_certificate_folder;
        }
        if (obj.changestream_operationtype.includes('update')) {
            returnObj['updateLookup'] = obj.updateLookup;
        }
        return returnObj;
    }

    private mongoAggregation(obj): IMongoAggregation {
        const reqObj = {
            'aggregate_connectionType': obj.aggregate_connectionType,
            'aggregate_databaseName': obj.aggregate_databaseName,
            'aggregate_host': '',
            'aggregate_userName': '',
            'aggregate_password': '',
            'aggregate_script': obj.aggregate_script,
            'aggregate_enableSSL': obj.aggregate_enableSSL
        }
        if (obj.aggregate_connectionType === 'standard') {
            reqObj['aggregate_host'] = obj.aggregate_host;
            reqObj['aggregate_port'] = obj.aggregate_port;
            reqObj['aggregate_userName'] = obj.aggregate_userName;
            reqObj['aggregate_password'] = obj.aggregate_password;
            reqObj['aggregate_params'] = obj.aggregate_params;
        } else if (obj.aggregate_connectionType === 'srv') {
            reqObj['aggregate_host'] = obj.aggregate_host;
            reqObj['aggregate_userName'] = obj.aggregate_userName;
            reqObj['aggregate_port'] = '';
            reqObj['aggregate_password'] = obj.aggregate_password;
            reqObj['aggregate_params'] = obj.aggregate_params;
        } else {
            reqObj['aggregate_connectionString'] = obj.aggregate_connectionString;
        }
        if (obj.aggregate_enableSSL) {
            reqObj['aggregate_certificate_folder'] = obj.aggregate_certificate_folder;
        }
        return reqObj
    }

    private mongoDBPythonReader(obj): IPyMongoDBReader {
        const reqObj = {
            'py_connectionType': obj.py_connectionType,
            'py_databaseName': obj.py_databaseName,
            'py_collectionName': obj.py_collectionName,
            'py_query': obj.py_query,
            'py_fetch_size': Number(obj.py_fetch_size),
            'py_enableSSL': obj.py_enableSSL,
            'py_password': '',
            'py_host': '',
            'py_userName': ''
        }
        if (obj.py_connectionType === 'standard') {
            reqObj['py_host'] = obj.py_host;
            reqObj['py_port'] = obj.py_port;
            reqObj['py_userName'] = obj.py_userName;
            reqObj['py_password'] = obj.py_password;
            reqObj['py_params'] = obj.py_params;
        } else if (obj.py_connectionType === 'srv') {
            reqObj['py_host'] = obj.py_host;
            reqObj['py_userName'] = obj.py_userName;
            reqObj['py_password'] = obj.py_password;
            reqObj['py_params'] = obj.py_params;
            reqObj['py_port'] = '';
        } else {
            reqObj['py_connectionString'] = obj.py_connectionString;
        }
        if (obj.py_enableSSL) {
            reqObj['py_certificate_folder'] = obj.py_certificate_folder;
        }
        return reqObj;
    }

    private clickhouseProducer(obj, metaInfo): ClickhouseProducer {
        if (obj.clickhouse_enableSSL) {
            return {
                'clickhouse_host': obj.clickhouse_host,
                'clickhouse_port': obj.clickhouse_port,
                'clickhouse_userName': obj.clickhouse_userName,
                'clickhouse_password': obj.clickhouse_password,
                'clickhouse_databaseName': obj.clickhouse_databaseName,
                'clickhouse_tableName': obj.clickhouse_tableName,
                'clickhouse_settings': obj.clickhouse_settings,
                'clickhouse_enableSSL': obj.clickhouse_enableSSL,
                'clickhouse_certificate_folder': obj.clickhouse_certificate_folder,
                'clickhouse_query': obj.clickhouse_query
            };
        } else {
            return {
                'clickhouse_host': obj.clickhouse_host,
                'clickhouse_port': obj.clickhouse_port,
                'clickhouse_userName': obj.clickhouse_userName,
                'clickhouse_password': obj.clickhouse_password,
                'clickhouse_databaseName': obj.clickhouse_databaseName,
                'clickhouse_tableName': obj.clickhouse_tableName,
                'clickhouse_settings': obj.clickhouse_settings,
                'clickhouse_enableSSL': obj.clickhouse_enableSSL,
                'clickhouse_query': obj.clickhouse_query
            };
        }
    }

    private clickhouseWriter(obj): ClickhouseWriter {
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        const readDir: ClickhouseWriter = {
            clickhousewriter_databaseName: obj.clickhousewriter_databaseName,
            clickhousewriter_tableName: obj.clickhousewriter_tableName,
            clickhousewriter_settings: obj.clickhousewriter_settings,
            clickhousewriter_enableSSL: obj.clickhousewriter_enableSSL,
            clickhousewritere_password: obj.clickhousewritere_password,
            clickhousewriter_userName: obj.clickhousewriter_userName,
            clickhousewriter_query: obj.clickhousewriter_query,
            clickhousewriter_host: obj.clickhousewriter_host,
            clickhousewriter_port: obj.clickhousewriter_port,
            save_mode: obj.save_mode,
            selectedColumns: selectedColumns
        }
        if (obj.clickhousewriter_enableSSL) {
            readDir.clickhousewriter_certificate_folder = obj.clickhousewriter_certificate_folder
        }
        if (obj.save_mode === 'Upsert') {
            readDir.compositeKey = obj.compositeKey
            readDir.sortColumn = obj.sortColumn
        }
        return readDir;
    }

    private mongoDBPythonWriter(obj): IPyMongoDBWriter {
        const pywSelectedColumns = this.helperService.filterIterable(obj.pyw_selectedCols, ['pyw_name', 'pyw_aliasName', 'pyw_colType']);
        if (pywSelectedColumns[0] !== 'false') {
            const reqObj = {
                'pyw_connectionType': obj.connectionType,
                'pyw_host': '',
                'pyw_port': '',
                'pyw_userName': '',
                'pyw_password': '',
                'pyw_databaseName': obj.pyw_databaseName,
                'pyw_collectionName': obj.pyw_collectionName,
                'pyw_saveMode': obj.pyw_saveMode,
                'pyw_connectionString': obj.pyw_connectionString,
                'pyw_compositeKey': obj.pyw_compositeKey || '',
                'pyw_enableSSL': obj.pyw_enableSSL,
                'pyw_selectedCols': pywSelectedColumns
            }
            if (obj.connectionType === 'standard') { //port field hidden for srv type
                reqObj['pyw_host'] = obj.pyw_host;
                reqObj['pyw_port'] = obj.pyw_port;
                reqObj['pyw_userName'] = obj.pyw_userName;
                reqObj['pyw_password'] = obj.pyw_password;
                reqObj['pyw_params'] = obj.pyw_params || '';
                reqObj['pyw_connectionString'] = '';
            }
            if (obj.connectionType === 'srv') {
                reqObj['pyw_host'] = obj.pyw_host;
                reqObj['pyw_port'] = obj.pyw_port || '';
                reqObj['pyw_userName'] = obj.pyw_userName;
                reqObj['pyw_password'] = obj.pyw_password;
                reqObj['pyw_params'] = obj.pyw_params || '';
                reqObj['pyw_connectionString'] = '';
            }
            if (obj.pyw_enableSSL) {
                reqObj['pyw_certificate_folder'] = obj.pyw_certificate_folder;
            }
            return reqObj;
        }
        else {
            return;
        }
    }

    private enrichmentComponent(obj): EnrichmentComponent {
        const selectedColumns = this.helperService.filterIterable(obj.selectedCols, ['name', 'aliasName', 'colType']);
        //port field hidden for srv type
        let compData = {
            'host': obj.host,
            'userName': obj.userName,
            'password': obj.password,
            'databaseName': obj.databaseName,
            'tableName': obj.tableName,
            'masterTableQuery': obj.masterTableQuery,
            'refreshRate': Number(obj.refreshRate),
            'query': obj.query,
            'driver': obj.driver,
            'selectedCols': selectedColumns,
            'conditions': obj.conditions,
            'lookup_enableSSL': obj.lookup_enableSSL
        };
        if (obj.driver && obj.driver === 'standard') {
            compData['port'] = obj.port;
            compData['additionalParams'] = obj.additionalParams;
            compData['connectionType'] = 'mongodb';
        } else if (obj.driver && obj.driver === 'srv') {
            compData['connectionType'] = 'mongodb';
            compData['additionalParams'] = obj.additionalParams;
            compData['port'] = '';
        } else if (obj.driver && obj.driver === 'snowflake') {
            compData['snowflakeWareHouse'] = obj.snowflakeWareHouse;
            compData['snowflakeSchema'] = obj.snowflakeSchema;
            compData['snowflakeRole'] = obj.snowflakeRole;
            compData['port'] = obj.port;
        } else {
            compData['port'] = obj.port;
        }
        if (obj.lookup_enableSSL) {
            compData['lookup_certificateFolder'] = obj.lookup_certificateFolder
        }
        return compData;
    }

    private mongoDBWriter(obj): IMongoDBWriter {
        const selectedColumns = this.helperService.filterIterable(obj.selectedCols, ['name', 'aliasName', 'colType']);
        const reqObj = {
            'connectionType': obj.connectionType,
            'params': obj?.params,
            'host': obj?.host,
            'port': '',
            'userName': obj?.userName,
            'password': obj?.password,
            'databaseName': obj?.databaseName,
            'saveMode': obj?.saveMode,
            'mongodbWriterSchema': obj?.mongodbWriterSchema,
            'mongodbWriterSchemaFileName': obj?.mongodbWriterSchemaFileName,
            'collectionName': obj?.collectionName,
            'selectedCols': selectedColumns,
            'compositeKey': obj?.compositeKey,
            'mongoWriterEnableSSL': obj?.mongoWriterEnableSSL,
        }
        if (obj.connectionType === 'standard') { //port field hidden for srv type
            reqObj['port'] = obj.port;
        }
        if (obj.connectionType === 'connectionString') {
            reqObj['mongoWriterConnectionString'] = obj.mongoWriterConnectionString;
            reqObj['host'] = '';
            reqObj['port'] = '';
            reqObj['userName'] = '';
            reqObj['password'] = '';
        }
        if (obj.mongoWriterEnableSSL) {
            reqObj['mongoCertificateFolder'] = obj.mongoCertificateFolder;
        }
        return reqObj
    }

    private join(obj): IJoin {
        const joinColumns = [];
        obj.joinColumns.forEach(col => {
            if (col.columnNameFirst && col.columnNameSecond || col.condition) {
                joinColumns.push(col);
            }
        });
        return {
            'sourceDataFirst': obj.sourceDataFirst,
            'sourceDataSecond': obj.sourceDataSecond,
            'nullSafe': obj.nullSafe + '',
            'joinType': obj.joinType,
            'joinColumns': joinColumns
        };
    }

    private fileSplitter(obj): IFileSplitter {
        obj.outputsConfiguration.forEach(obj => {
            if (obj.condition instanceof Array) {
                obj.condition = obj.condition.join(',');
            }
        });
        return {
            'splitType': obj.splitType,
            'conditionOutevent': obj.outputsConfiguration
        };
    }

    private apiConnectors(obj): ApiConnectors {
        if (obj.connectorType === 'ServiceNow') {
            return {
                'connectorType': obj.connectorType,
                'apiConnectorMetadata': {
                    'query': obj.query,
                    'datasetId': obj.datasetIdSN.toString(),
                    'columns': obj.columns,
                    'domain': obj.domain,
                    'serviceId': obj.serviceIdSN.toString()
                }
            };
        } else if (obj.connectorType === 'GoogleAnalytics') {
            return {
                'connectorType': obj.connectorType,
                'apiConnectorMetadata': {
                    'id': obj.id,
                    'datasetId': obj.datasetIdGA.toString(),
                    'startDate': obj.startDate,
                    'endDate': obj.endDate,
                    'metrics': obj.metrics,
                    'dimentions': obj.dimentions,
                    'domain': obj.domain,
                    'serviceId': obj.serviceIdGA.toString()
                }
            };
        }
    }

    private ruleSplitter(obj): IRuleSplitter {
        return {
            'conditionOutevent': obj.conditionOutevent
        };
    }

    private dataPrepRunner(obj, metaInfo): DataPrepRunner {
        // delete obj.dataprepModelName;
        if (obj && obj.componentUIMetaData) {
            let index = obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data.findIndex(data => data.scriptId == metaInfo.scriptId);
            if (index != -1) {
                return {
                    'script': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].script,
                    'scriptId': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].scriptId,
                    'scriptName': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].scriptName,
                    // 'updatedOn': obj.componentUIMetaData.properties[0].dynamicOption.response.binding.data[index].updatedOn
                }
            }
        }
        return metaInfo;
    }

    private dataPreparation(obj, metaInfo): DataPreparation {
        if (obj && obj.data_center_type === 'dataset') {
            return {
                'data_center_type': obj.data_center_type,
                'dataset_id': obj.dataset_id,
                'prep_ids': obj.prep_ids,
            }
        } else {
            return {
                'data_center_type': obj.data_center_type,
                'sandbox_id': obj.sandbox_id,
                'prep_ids': obj.prep_ids,
            }
        }
    }

    private customComponent(obj): CustomComponent {
        try {
            let compData = JSON.parse(obj.componentData);
            return {
                'componentName': obj.componentName,
                'componentData': compData
            };
        } catch (ex) {
            this.snackbar.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.save_Failed`), 'Invalid JSON', { type: 'error' });
            return;
        }
    }

    private twitterScrapper(obj): ITwitterScrapper {
        const realTime = obj.twitterDataType === 'real' ? true : false;
        const requestObject = {
            'consumerApiKey': obj.consumerApiKey,
            'consumerApiSecretKey': obj.consumerApiSecretKey,
            'filterText': obj.filterText,
            'twitterDataType': obj.twitterDataType
        }
        if (realTime) {
            requestObject['accessToken'] = obj.accessToken;
            requestObject['accessTokenSecret'] = obj.accessTokenSecret;
        }
        else {
        }
        return requestObject;
    }

    private azureMetadataReader(obj): IAzureMetadataReader {
        const returnObj: IAzureMetadataReader = {
            readUsing: obj.readUsing,
            accountName: obj.accountName,
            accountKey: obj.accountKey,
            container: obj.container,
            path: obj.path,
            pathData: obj.pathData,
        }
        if (obj.readUsing === 'principalsecret') {
            returnObj.clientID = obj.clientID;
            returnObj.tenantID = obj.tenantID;
        }
        return returnObj
    }

    private kafkaConsumer(obj): IKafkaConsumer {
        let returnObj: IKafkaConsumer = {
            'config': obj.config || '',
            'topicName': obj.topicName,
            'recordType': obj.recordType,
            'isExternal': obj.isExternal,
            'bootstrapServers': obj.bootstrapServers,
            'securityType': obj.securityType,
            'startFrom': obj.startFrom || '',
            'hostAliases': this.helperService.filterIterable(obj.hostAliases, ['ip', 'hostnames'])
        };
        if (obj.startFrom === 'timestamp') {
            returnObj.startTime = obj.startTime ? obj.startTime.valueOf().toString() : '';
            returnObj.endTime = obj.endTime ? obj.endTime.valueOf().toString() : '';
        }
        if (obj.securityType === 'ssl') {
            returnObj.trustStoreLocation = obj.trustStoreLocation;
            returnObj.trustStorePassword = obj.trustStorePassword;
            returnObj.keyStoreLocation = obj.keyStoreLocation;
            returnObj.keyStorePassword = obj.keyStorePassword;
            returnObj.sslKeyPassword = obj.sslKeyPassword;
        }
        if (obj.recordType === 'csv') {
            returnObj.separator = obj.separator;
            returnObj.headers = obj.headers;
        } else if (obj.recordType === 'avro') {

            returnObj.separator = obj.separator;
            returnObj.headers = obj.headers;
            returnObj.registry = obj.registry;
            returnObj.subject = obj.subject;
            returnObj.schema = obj.schema;
        }
        return returnObj;
    }

    private kafkaProducer(obj): IKafkaProducer {
        let returnObj: IKafkaProducer = {
            producerConfig: obj.producerConfig || '',
            producerTopicName: obj.producerTopicName,
            producerRecordType: obj.producerRecordType,
            producerIsExternal: obj.producerIsExternal,
            producerBootstrapServers: obj.producerBootstrapServers || '',
            producerSecurityType: obj.producerSecurityType,
            hostAliases: this.helperService.filterIterable(obj.hostAliases, ['ip', 'hostnames'])
        }
        if (obj.producerSecurityType === 'ssl') {
            returnObj.producerTrustStoreLocation = obj.producerTrustStoreLocation;
            returnObj.producerTrustStorePassword = obj.producerTrustStorePassword;
            returnObj.producerKeyStoreLocation = obj.producerKeyStoreLocation;
            returnObj.producerKeyStorePassword = obj.producerKeyStorePassword;
            returnObj.producerSSLKeyPassword = obj.producerSSLKeyPassword;
        }
        if (obj.producerRecordType === 'csv') {
            returnObj.producerSeparator = obj.producerSeparator;
            returnObj.producerHeaders = obj.producerHeaders;
        } else if (obj.producerRecordType === 'avro') {
            returnObj.producerRegistry = obj.producerRegistry;
            returnObj.producerSubject = obj.producerSubject;
            returnObj.producerSchema = obj.producerSchema;
        }
        return returnObj;
    }

    private azureDockerReader(obj): IAzureDockerReader {
        const objectMapper = {
            'fileTypeCSV': () => this.getCSV(obj, true),
            'dataTypeJson': () => this.getJSON(obj),
            'fileTypeParquet': () => this.getParquet(obj),
            'dataTypeAvro': () => this.getAvro(obj),
        };
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            const returnObj: IAzureDockerReader = {
                readUsingDocker: obj.readUsingDocker,
                accountKeyDocker: obj.accountKey,
                accountNameDocker: obj.accountName,
                containerDocker: obj.container,
                readDirDocker: obj.readDir,
                selectedColumns: selectedColumns,
                fileFormatDocker: objectMapper[obj.fileFormat](),
            }
            if (obj.fileFormat === 'fileTypeCSV') {
                returnObj.separator = obj.separator;
                returnObj.fileFormatDocker.multiline = obj.multiline ? 'true' : 'false';
                if (!obj.header) {
                    returnObj.fileFormatDocker.customHeader = obj.customHeader;
                }
            }
            if (obj.readUsingDocker === 'principalsecret') {
                returnObj.clientIDDocker = obj.clientID;
                returnObj.tenantIDDocker = obj.tenantID;
            }
            if (!obj.readDir) {
                returnObj.blobNameDocker = obj.blobName;
            }
            return returnObj;
        } else {
            return null;
        }
    }

    private gcsSparkReader(obj): IgcsSparkReader {
        const objectMapper = {
            'fileTypeCSV': () => this.getCSV(obj, true),
            'dataTypeJson': () => this.getJSON(obj),
            'fileTypeParquet': () => this.getParquet(obj),
            'dataTypeAvro': () => this.getAvro(obj),
            'fileTypeXML': () => this.getXML(obj),
        };
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            const returnObj: IgcsSparkReader = {
                readDir: obj.readDir,
                selectedColumns: selectedColumns,
                fileFormat: objectMapper[obj.fileFormat](),
                query: obj.query,
                limit: obj.limit,
                gcsPrivateFile: obj.gcsPrivateFile,
                gcsFileName: obj.gcsFileName,
                gcsPath: obj.gcsPath,
                gcsBucketName: obj.gcsBucketName
            }
            if (obj.fileFormat === 'fileTypeCSV') {
                returnObj.fileFormat.multiline = obj.multiline ? 'true' : 'false';
                if (!obj.header) {
                    returnObj.fileFormat.customHeader = obj.customHeader;
                }
            }
            return returnObj;
        } else {
            return;
        }
    }

    private pySparkReader(obj): IpySparkReader {
        const objectMapper = {
            'fileTypeCSV': () => this.getCSV(obj, true),
            'dataTypeJson': () => this.getJSON(obj),
            'fileTypeParquet': () => this.getParquet(obj),
            'dataTypeAvro': () => this.getAvro(obj),
            'fileTypeXML': () => this.getXML(obj),
            'fileTypeORC': () => this.getORC(obj),
        };
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            const returnObj: IpySparkReader = {
                readDir: obj.readDir,
                selectedColumns: selectedColumns,
                fileFormat: objectMapper[obj.fileFormat](),
                query: obj.query,
                limit: obj.limit,
                gcsPrivateFile: obj.gcsPrivateFile,
                gcsFileName: obj.gcsFileName,
                gcsPath: obj.gcsPath,
                gcsBucketName: obj.gcsBucketName
            }
            if (obj.fileFormat === 'fileTypeCSV') {
                returnObj.fileFormat.multiline = obj.multiline ? 'true' : 'false';
                if (!obj.header) {
                    returnObj.fileFormat.customHeader = obj.customHeader;
                }
            }
            return returnObj;
        } else {
            return;
        }
    }

    private azureReader(obj): IAzureReader {
        const objectMapper = {
            'fileTypeCSV': () => this.getCSV(obj, true),
            'dataTypeJson': () => this.getJSON(obj),
            'fileTypeParquet': () => this.getParquet(obj),
            'dataTypeAvro': () => this.getAvro(obj),
            'fileTypeXML': () => this.getXML(obj),
        };
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        if (selectedColumns[0] !== 'false') {
            const returnObj: IAzureReader = {
                readUsing: obj.readUsing,
                accountName: obj.accountName,
                accountKey: obj.accountKey,
                container: obj.container,
                readDir: obj.readDir,
                selectedColumns: selectedColumns,
                fileFormat: objectMapper[obj.fileFormat](),
                query: obj.query,
                limit: obj.limit,
            }
            if (obj.readUsing === 'principalsecret') {
                returnObj.clientID = obj.clientID;
                returnObj.tenantID = obj.tenantID;
            }
            if (!obj.readDir) {
                returnObj.blobName = obj.blobName;
            }
            if (obj.fileFormat === 'fileTypeCSV') {
                returnObj.separator = obj.separator;
                returnObj.fileFormat.multiline = obj.multiline ? 'true' : 'false';
                if (!obj.header) {
                    returnObj.fileFormat.customHeader = obj.customHeader;
                }
            }
            return returnObj;
        } else {
            return;
        }
    }

    private azureWriter(obj): IAzureWriter {
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        const partitionColumns = this.helperService.filterItems(obj.azurePartitionKey, ['name']);
        const partitionColArray = [];
        partitionColumns.forEach(pc => partitionColArray.push(pc.name));

        const returnObj: IAzureWriter = {
            writeUsing: obj.writeUsing,
            container: obj.container,
            blobName: obj.blobName,
            selectedColumns: selectedColumns,
            azurePartitionKey: partitionColArray,
            saveMode: obj.saveMode,
            format: obj.format,
            accountName: obj.accountName,
            accountKey: obj.accountKey,
            azureWriterSchema: obj.azureWriterSchema,
            azureWriterSchemaFileName: obj.azureWriterSchemaFileName,
        }
        if (obj.writeUsing === 'principalsecret') {
            returnObj.clientID = obj.clientID
            returnObj.tenantID = obj.tenantID
        }
        return returnObj;
    }

    private gcsSparkWriter(obj): IgcsSparkWriter {
        const selectedColumns = this.helperService.filterIterable(obj.gcsSelectedColumns, ['name', 'aliasName', 'colType']);
        const partitionColumns = this.helperService.filterItems(obj.gcsPartitionKey, ['name']);
        const partitionColArray = [];
        partitionColumns.forEach(pc => partitionColArray.push(pc.name));
        const returnObj: IgcsSparkWriter = {
            gcsPrivateFile: obj.gcsPrivateFile,
            gcsFileName: obj.gcsFileName,
            gcsPath: obj.gcsPath,
            gcsBucketName: obj.gcsBucketName,
            format: obj.format,
            gcsSaveMode: obj.gcsSaveMode,
            gcsFileFormat: obj.gcsFileFormat,
            gcsWriterSchema: obj.gcsWriterSchema,
            gcsWriterSchemaFileName: obj.gcsWriterSchemaFileName,
            gcsSelectedColumns: selectedColumns,
            gcsPartitionKey: partitionColArray
        }
        return returnObj;
    }

    private pysparkWriter(obj): gcsSparkWriter {
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        const partitionColumns = this.helperService.filterItems(obj.gcsPartitionKey, ['name']);
        const partitionColArray = [];
        partitionColumns.forEach(pc => partitionColArray.push(pc.name));
        const returnObj: gcsSparkWriter = {
            gcsPrivateFile: obj.gcsPrivateFile,
            gcsFileName: obj.gcsFileName,
            gcsPath: obj.gcsPath,
            gcsBucketName: obj.gcsBucketName,
            format: obj.format,
            gcsSaveMode: obj.gcsSaveMode,
            gcsFileFormat: obj.gcsFileFormat,
            gcsWriterSchema: obj.gcsWriterSchema,
            gcsWriterSchemaFileName: obj.gcsWriterSchemaFileName,
            gcsPartitionKey: partitionColArray
        }
        if (obj?.selectedColumns) {
            returnObj['gcsSelectedColumns'] = selectedColumns
        }
        return returnObj;
    }

    private azureCosmosdbReader(obj): IAzureCosmosdbReader {
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        return {
            'endpoint': obj.endpoint,
            'masterKey': obj.masterKey,
            'databaseName': obj.databaseName,
            'containerName': obj.containerName,
            'query': obj.query,
            'limit': obj.limit,
            'selectedColumns': selectedColumns
        };
    }

    private azureCosmosdbWriter(obj): IAzureCosmosdbWriter {
        const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
        return {
            'endpoint': obj.endpoint,
            'masterKey': obj.masterKey,
            'databaseName': obj.databaseName,
            'containerName': obj.containerName,
            'partitionKey': obj.partitionKey,
            'saveMode': obj.saveMode,
            'selectedColumns': selectedColumns
        };
    }

    private restAPIComponent(obj): IRestAPIComponent {
        const params = this.helperService.filterIterable(obj.params, ['paramKey', 'paramValue']);
        const headers = this.helperService.filterIterable(obj.header, ['headerKey', 'headerValue']);
        let compData = {
            'source_name': obj.source_name,
            'url': obj.url,
            'request_type': obj.request_type,
            'authorization': obj.authorization,
            'body': obj.body
        };
        switch (obj.authorization) {
            case 'None': break;
            case 'basicAuth':
                compData['username'] = obj.username;
                compData['password'] = obj.password;
                break;
            case 'apiKey':
                compData['apiKey'] = obj.apiKey;
                compData['apiValue'] = obj.apiValue;
                compData['addTo'] = obj.addTo;
                break;
            case 'bearerToken':
                compData['apiBearerToken'] = obj.apiBearerToken;
                break;
        }
        if (obj.body === 'form-data' || obj.body === 'urlencoded') {
            const urlbody = this.helperService.filterIterable(obj.url_body, ['body_key', 'body_value']);
            if (urlbody[0] !== 'false') {
                compData['url_body'] = urlbody;
            }
        } else if (obj.body === 'raw') {
            compData['rawType'] = obj.rawType;
            compData['raw_body'] = obj.raw_body;
        }
        if (params[0] !== 'false') {
            compData['params'] = params;
        }
        if (headers[0] !== 'false') {
            compData['header'] = headers;
        }
        if (obj.frequency) {
            compData['frequency'] = parseInt(obj.frequency);
        }
        if (obj.delay) {
            compData['delay'] = parseFloat(obj.delay);
        }
        return compData;
    }

    private eventhubSubscriber(obj): IEventhubSubscriber {
        let date;
        // if (obj.enqueuedTimeStamp && obj.enqueuedTimeStamp !== '') {
        //     let parts = obj.enqueuedTimeStamp.match(/(\d{2})\/(\d{2})\/(\d{4}), (\d{2}):(\d{2}):(\d{2})/); // 29/07/2020, 10:30:00
        //     date = Date.UTC(+parts[3], parts[2] - 1, +parts[1], +parts[4], +parts[5], +parts[6]);
        // }
        if (obj.readUsing === 'principalsecret') {
            return {
                'readUsing': obj.readUsing,
                'clientSecret': obj.clientSecret,
                'consumerGroup': obj.consumerGroup,
                'eventHubName': obj.eventHubName,
                'checkpointLocation': obj.checkpointLocation,
                'storageConnectionString': obj.storageConnectionString,
                'clientID': obj.clientID,
                'tenantID': obj.tenantID,
                'nameSpace': obj.nameSpace,
                'enqueuedTimeStamp': obj.enqueuedTimeStamp,
                'enqueuedTime': obj.enqueuedTime
            };
        }
        else {
            return {
                'readUsing': obj.readUsing,
                'connectionString': obj.connectionString,
                'consumerGroup': obj.consumerGroup,
                'eventHubName': obj.eventHubName,
                'checkpointLocation': obj.checkpointLocation,
                'storageConnectionString': obj.storageConnectionString,
                'nameSpace': obj.nameSpace,
                'enqueuedTimeStamp': obj.enqueuedTimeStamp,
                'enqueuedTime': obj.enqueuedTime
            };
        }
    }

    private eventhubPublisher(obj): IEventhubPublisher {
        if (obj.readUsing === 'principalsecret') {
            return {
                'readUsing': obj.readUsing,
                'publisherConnectionString': obj.publisherConnectionString,
                'publisherConsumerGroup': obj.publisherConsumerGroup,
                'publisherEventHubName': obj.publisherEventHubName,
                'publisherCheckpointLocation': obj.publisherCheckpointLocation,
                'clientID': obj.clientID,
                'tenantID': obj.tenantID,
                'publisherNameSpace': obj.publisherNameSpace
            };
        }
        else {
            return {
                'readUsing': obj.readUsing,
                'publisherConnectionString': obj.publisherConnectionString,
                'publisherConsumerGroup': obj.publisherConsumerGroup,
                'publisherEventHubName': obj.publisherEventHubName,
                'publisherCheckpointLocation': obj.publisherCheckpointLocation,
                'publisherNameSpace': obj.publisherNameSpace,
            };
        }
    }

    private eventgridProducer(obj): IEventGridProducer {
        return {
            'endpoint': obj.endpoint,
            'key': obj.key
        };
    }

    private pinotReader(obj): PinotReader {
        return {
            'pinot_host': obj.pinot_host,
            'pinot_port': obj.pinot_port,
            'pinot_query': obj.pinot_query,
            'pinot_table': obj.pinot_table,
            'fetchSize': Number(obj.fetchSize)
        }
    }

    private pinotWriter(obj): PinotWriter {
        return {
            'pinot_host': obj.pinot_host,
            'pinot_port': obj.pinot_port,
            'pinot_table': obj.pinot_table,
            'pinot_saveMode': obj.pinot_saveMode || '',
            'pinot_schema': obj.pinot_host ? "" : "",
            'pinot_schema_fileName': obj.pinot_host ? "" : "",
        }
    }

    private agent(obj): IAgent {
        if (obj.projectId) {
            return {
                'role': obj.role,
                'description': obj.description,
                'outEvent': obj.outEvent,
                'outputs': obj.outputs,
                'outputsConfiguration': obj.outputsConfiguration,
                'projectId': obj.projectId,
                'enableTool': true
            };
        } else {
            return {
                'role': obj.role,
                'description': obj.description,
                'outEvent': obj.outEvent,
                'outputs': obj.outputs,
                'outputsConfiguration': obj.outputsConfiguration,
                'enableTool': false
            };
        }
    }

    private alertComponent(obj): IAlert {
        const properties: IAlert = {
            webhookurl: obj.webhookurl,
            threshold: parseInt(obj.threshold),
            time_interval: parseInt(obj.time_interval),
            channel: obj.channel,
        }
        if (obj.channel === 'Teams') {
            properties.messageType = obj.messageType;
            properties.themeColor = obj.themeColor;
            properties.sections = obj.sections;
        } else if (obj.channel === 'Slack') {
            properties.attachments = obj.attachments;
        }
        return properties;
    }

    generate(data: any) {
        const components = {
            'comp_15318102569555531': (obj) => this.esReader(obj),
            'comp_15318104637884144': (obj) => this.esWriter(obj),
            'comp_15597187649008920': (obj) => this.videoWriter(obj),
            'comp_15318102542939136': (obj) => this.jdbcReader(obj),
            'comp_15318103848991875': (obj) => this.jdbcWriter(obj),
            'comp_15318102463459898': (obj) => this.cassandraReader(obj),
            'comp_15318104535157444': (obj) => this.cassandraWriter(obj),
            'comp_15317536254503819': (obj) => this.sftpReader(obj),
            'comp_15561908980819715': (obj) => this.videoStreamConsumer(obj),
            'comp_15615312626152154': (obj) => this.opcUaConsumer(obj),
            'comp_15523161517076118': (obj) => this.sftpStreamReader(obj),
            'comp_15514269309566784': (obj) => this.mqttConsumer(obj),
            'comp_15319949792766270': (obj) => this.sftpMonitor(obj),
            'comp_15318104820833663': (obj) => this.replaceText(obj),
            'comp_15317537372623480': (obj) => this.hdfsReader(obj),
            'comp_16673643773836002': (obj) => this.restAPIComponent(obj),
            'comp_15318104457935889': (obj) => this.hdfsWriter(obj),
            'comp_15317537306302889': (obj) => this.s3Reader(obj),
            'comp_17091158138578061': (obj) => this.athenaReader(obj),
            'comp_15106536254503819': (obj) => this.scheduler(obj),
            'comp_15318103578744668': (obj) => this.s3Writer(obj),
            'comp_15318104765801242': (obj) => this.splitComponent(obj),
            'comp_15318104715064503': (obj) => this.aggregation(obj),
            'comp_15329651466817038': (obj) => this.queryComponent(obj),
            'comp_16177135746554789': (obj) => this.pandasQueryComponent(obj),
            'comp_15319949762978899': (obj) => this.apiServerIngestion(obj),
            'comp_16188590124008978': (obj) => this.apiServerIngestionPython(obj),
            'comp_16219384459566347': (obj) => this.webhookListener(obj),
            'comp_15472114211486644': (obj) => this.awsSnsMonitor(obj),
            'comp_16155148334872675': (obj) => this.awsKinesis(obj),
            'comp_15475320479332786': (obj) => this.gcsMonitor(obj),
            'comp_15475345756755614': (obj) => this.gcsReader(obj),
            'comp_15713826869805998': (obj, metaInfo) => this.emailComponent(obj, metaInfo),
            'comp_15319949855262299': (obj) => this.websocketProducer(obj),
            'comp_15319949819295806': (obj) => this.websocketListener(obj),
            'comp_16317758033245659': (obj) => this.tcpListener(obj),
            'comp_15318104958938863': (obj) => this.dateFormatter(obj),
            'comp_15429708103189102': (obj) => this.fileSplitter(obj),
            'comp_15596271157114932': (obj) => this.apiConnectors(obj),
            'comp_15456250333401748': (obj) => this.ruleSplitter(obj),
            'comp_16926234005728078': (obj) => this.alertComponent(obj),
            'comp_15458157747552150': (obj) => this.storedProcedureRunner(obj),
            'comp_15319949641608234': (obj, metaInfo) => this.rModel(obj, metaInfo),
            'comp_15318105046662284': (obj) => this.join(obj),
            'comp_15357252306661056': (obj) => this.sqoop(obj),
            'comp_15478186197712307': (obj) => this.customScript(obj),
            'comp_15464936690991417': (obj) => this.customPythonScript(obj),
            'comp_15615313728119513': (obj) => this.flattenJson(obj),
            'comp_15599026697223307': (obj) => this.streamerComponent(obj),
            'comp_15607616233097688': (obj) => this.notificationPublisher(obj),
            'comp_15623306287126431': (obj) => this.notificationSubscriber(obj),
            'comp_16424008887458903': (obj) => this.sandboxWriter(obj),
            'comp_16449201586344539': (obj, metaInfo) => this.dslabRunner(obj, metaInfo),
            'comp_17501547932814032': (obj) => this.dsLabCustomCode(obj),
            'comp_16675412095199783': (obj, metaInfo) => this.autoMLRunner(obj, metaInfo),
            'comp_17043510388024738': (obj) => this.jobTrigger(obj),
            'comp_16498468817701655': (obj, metaInfo) => this.dlpComponent(obj, metaInfo),
            'comp_16502673664861011': (obj, metaInfo) => this.rabbitMQConsumer(obj),
            'comp_16504342449773474': (obj, metaInfo) => this.rabbitMQProducer(obj),
            'comp_15477932762561956': (obj) => this.customScalaScript(obj),
            'comp_15319949680635820': (obj, metaInfo) => this.sparkModel(obj, metaInfo),
            'comp_15415736045820945': (obj, metaInfo) => this.pythonModel(obj, metaInfo),
            'comp_154157360458209451': (obj, metaInfo) => this.pythonVideoModel(obj, metaInfo),
            'comp_154157360458209459': (obj, metaInfo) => this.custompythonModel(obj, metaInfo), //python custom script for ITC
            'comp_15397756183951040': (obj, metaInfo) => this.dataPrepRunner(obj, metaInfo),
            'comp_16660814752246403': (obj, metaInfo) => this.dataPreparation(obj, metaInfo),
            'comp_15317537306300903': (obj) => this.mongoDBReader(obj),
            'comp_16496682602539790': (obj) => this.mongoChangeStream(obj),
            'comp_16497625128304504': (obj) => this.kafkaConsumer(obj),
            'comp_16577009148928117': (obj) => this.kafkaProducer(obj),
            'comp_16497571506419526': (obj) => this.mongoAggregation(obj),
            'comp_16189203547484122': (obj) => this.mongoDBPythonReader(obj),
            'comp_16576228771485847': (obj, metaInfo) => this.clickhouseProducer(obj, metaInfo),
            'comp_16577972728791416': (obj) => this.clickhouseWriter(obj),
            'comp_16232387581854257': (obj) => this.mongoDBPythonWriter(obj),
            'comp_16208848405744220': (obj) => this.enrichmentComponent(obj),
            'comp_15451165139667573': (obj) => this.mongoDBWriter(obj),
            'comp_15568858118113450': (obj) => this.twitterScrapper(obj),
            'comp_15837406714346233': (obj) => this.azureReader(obj),
            'comp_16266709797858383': (obj) => this.azureDockerReader(obj),
            'comp_15837406714346200': (obj) => this.azureMetadataReader(obj),
            'comp_15850510422115436': (obj) => this.azureWriter(obj),
            'comp_15851222749607466': (obj) => this.azureCosmosdbReader(obj),
            'comp_15851224029109783': (obj) => this.azureCosmosdbWriter(obj),
            'comp_15958462550714816': (obj) => this.eventhubSubscriber(obj),
            'comp_16110864826607933': (obj) => this.eventhubPublisher(obj),
            'comp_16221054938327658': (obj) => this.eventgridProducer(obj),
            'comp_16738668355077191': (obj) => this.schemaValidation(obj),
            'comp_17385927532235290': (obj) => this.schemaValidation(obj),
            'comp_16763555854324801': (obj) => this.sandboxReader(obj),
            'comp_16807661150324312': (obj) => this.dataGenerator(obj),
            'comp_17182791090952225': (obj) => this.gcsSparkReader(obj),
            'comp_17192215773462123': (obj) => this.pySparkReader(obj),
            'comp_17186193483737459': (obj) => this.gcsSparkWriter(obj),
            'comp_17199176465546235': (obj) => this.pysparkWriter(obj),
            'comp_17223247132412538': (obj) => this.pysparkScript(obj),
            'comp_17248291043644198': (obj) => this.bigqueryReader(obj),
            'comp_17276943594572924': (obj) => this.bigSparkqueryReader(obj),
            'comp_17440953566979071': (obj) => this.pinotReader(obj),
            'comp_17440962999474407': (obj) => this.pinotWriter(obj),
            'comp_17361568916223939': (obj) => this.agent(obj),
            'comp_17580923582235263': (obj) => this.datalakeWriter(obj),
            'comp_17580923344224224': (obj) => this.datalakeReader(obj),
            'comp_17689098882203565': (obj) => this.deltaReader(obj),
        };

        if (components.hasOwnProperty(data.component.componentId)) {
            /*** jdbc reader check if both table name and query are blank return false; ***/
            if (data.component.componentId === 'comp_16189203547484122'
                || data.component.componentId === 'comp_15318102542939136'
                || data.component.componentId === 'comp_16576228771485847'
                || data.component.componentId === 'comp_17091158138578061'
                || data.component.componentId === 'comp_17276943594572924'
                || data.component.componentId === 'comp_15317537306300903'
            ) {
                switch (data.component.componentId) {
                    case 'comp_16189203547484122': if (data.formData.metaInfo.py_query === '' &&
                        data.formData.metaInfo.py_collectionName === '') {
                        return { success: false };
                    }
                    case 'comp_15318102542939136': if (data.formData.metaInfo.query === '' &&
                        data.formData.metaInfo.tableName === '') {
                        return { success: false };
                    }
                    case 'comp_16576228771485847': if (data.formData.metaInfo.clickhouse_tableName === '' &&
                        data.formData.metaInfo.clickhouse_query === '') {
                        return { success: false };
                    }
                    case 'comp_17091158138578061': if (data.formData.metaInfo.athenaTableName === '' &&
                        data.formData.metaInfo.athenaQuery === '') {
                        return { success: false };
                    }
                    case 'comp_17276943594572924': if (data.formData.metaInfo.query === '' && data.formData.metaInfo.tableName === '') {
                        return { success: false };
                    }
                    case 'comp_15317537306300903': if (data.formData.metaInfo.query === '' && data.formData.metaInfo.collectionName === '') {
                        return { success: false };
                    }
                }
            }
            if (data.component.componentId === 'comp_15317537306302889') {
                if (data.formData.metaInfo.query !== '' && data.formData.metaInfo.table === '') {
                    return { success: false };
                }
            }
            if (data.component.componentId === 'comp_15318105046662284') {
                if (data.formData.metaInfo.sourceDataFirst === data.formData.metaInfo.sourceDataSecond) {
                    return { success: false };
                }
            }
            if (data.component.componentId === 'comp_15397756183951040' || data.component.componentId === 'comp_16449201586344539' || data.component.componentId === 'comp_16675412095199783') {
                const response = components[data.component.componentId](data.component, data.formData.metaInfo);
                return {
                    success: true,
                    data: response
                };
            }
            if (data.component.componentId === 'comp_15713826869805998') {
                const response = components[data.component.componentId](data.component, data.formData.metaInfo);
                if (response === undefined) {
                    return {
                        success: false,
                        data: 'selected column error!!!'
                    }
                } else {
                    return {
                        success: true,
                        data: response
                    };
                }
            }
            const response = components[data.component.componentId](data.formData.metaInfo);
            if (response === undefined) {
                return {
                    success: false,
                    data: 'selected column error!!!'
                }
            } else {
                return {
                    success: true,
                    data: response
                };
            }
        } else if (data.component.componentGroup === 'Custom') { // saving custom component...
            const response = this.customComponent(data.formData.metaInfo);
            if (response === undefined) {
                return {
                    success: false,
                    data: 'selected column error!!!'
                }
            } else {
                return {
                    success: true,
                    data: response
                }
            }
        } else {
            return { success: false };
        }
    }

}