import { Injectable } from '@angular/core';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { HelperService } from '../../../../core/helper/helper.service';
import { BigQueryReader, CustomTask, DateFormatter, DSLabRunner, GCSReader, GCSWriter, IAggregation, IAlterColumns, IAthenaReader, IAzureBlobReader, IAzureWriter, IEsReader, IEsWriter, IFilter, IFormula, IHdfsReader, IHdfsWriter, IJoin, IKafkaProducer, IMongoDBReader, IMongoDBWriter, IQuery, IrdbmsWriter, IS3Reader, IS3Writer, ISelectedColumns, ISortColumns, lakeHouseReader, lakeWriter, RDBMSReader, SandboxReader, SandboxWriter, ScriptExcecutor } from './task-generator-modal';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';
@Injectable()
export class TaskMetaGeneratorService {

  constructor(private helperService: HelperService,
    private TranslatePipeService: TranslatePipeService,
    private snackbar: SnackBarService) { }

  private getCSV(obj) {
    return {
      'fileTypeCSV': 'CSV',
      'header': obj.header || false,
      'inferSchema': obj.inferSchema || false,
      'path': obj.path,
      'multiline': (obj.multiline ? 'true' : 'false')
    };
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
    };
    if(obj.path){
      returnObj['path'] = obj.path
    }
    return returnObj
  }

  private hdfsReader(obj): IHdfsReader {
    const objectMapper = {
      'fileTypeCSV': () => this.getCSV(obj),
      'dataTypeJson': () => this.getJSON(obj),
      'fileTypeParquet': () => this.getParquet(obj),
      'dataTypeAvro': () => this.getAvro(obj),
      'fileTypeXML': () => this.getXML(obj),
      'fileTypeORC': () => this.getORC(obj),
    };
    const partitionColumns = this.helperService.filterItems(obj.partitionColumns, ['name']);
    const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    let partitionColArray = [];
    if (selectedColumns[0] !== 'false') {
      partitionColumns.forEach(pc => partitionColArray.push(pc.name));
      const returnObj: IHdfsReader = {
        host: obj.host,
        port: obj.port,
        table: obj.table,
        zone: obj.zone,
        partitionColumns: partitionColArray,
        fileFormat: objectMapper[obj.fileFormat](),
        query: obj.query
      }
      if (obj.selectedColumns) {
        returnObj.selectedColumns = selectedColumns;
      }
      if (obj.fileFormat === 'fileTypeCSV') {
        returnObj.separator = obj.separator;
        returnObj.fileFormat.multiline = obj.multiline ? 'true' : 'false';
        if (!obj.header) {
          returnObj.fileFormat.customHeader = obj.customHeader;
        }
      }
      return returnObj
    }
  }

  private azureBlobReader(obj): IAzureBlobReader {
    if(obj.readUsing === 'sharedAccessSignature'){
      obj.readUsing = "connectionString"
    }
    const objectMapper = {
      'fileTypeCSV': () => this.getCSV(obj),
      'dataTypeJson': () => this.getJSON(obj),
      'fileTypeParquet': () => this.getParquet(obj),
      'dataTypeAvro': () => this.getAvro(obj),
      'fileTypeXML': () => this.getXML(obj),
    };
    const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    if (selectedColumns[0] !== 'false') {
      const returnObj: IAzureBlobReader = {
        readUsing: obj.readUsing,
        accountKey: obj.accountKey,
        accountName: obj.accountName,
        container: obj.container,
        readDir: obj.readDir,
        fileFormat: objectMapper[obj.fileFormat](),
        query: obj.query
      }
      if (obj.selectedColumns) {
        returnObj.selectedColumns = selectedColumns
      }
      if (obj.readUsing === 'principalsecret') {
        if (obj.readDir) {
          returnObj['clientID'] = obj.clientID;
          returnObj['tenantID'] = obj.tenantID;
        } else {
          returnObj['clientID'] = obj.clientID;
          returnObj['tenantID'] = obj.tenantID;
          returnObj['blobName'] = obj.blobName;
        }
      } else {
        returnObj['blobName'] = obj.blobName;
      }
      if (obj.fileFormat === 'fileTypeCSV') {
        returnObj.separator = obj.separator;
        returnObj.fileFormat['multiline'] = obj.multiline ? 'true' : 'false';
        if (!obj.header) {
          returnObj.fileFormat['customHeader'] = obj.customHeader;
        }
      }
      return returnObj
    }
  }

  private azureWriter(obj): IAzureWriter {
    if(obj.writeUsing === 'SAS'){
      obj.writeUsing = "connectionString"
    }
    const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    const partitionColArray = [];
    if (obj.hasOwnProperty('partitionColumns')) {
      const partitionColumns = this.helperService.filterItems(obj.partitionColumns, ['name']);
      partitionColumns.forEach(pc => partitionColArray.push(pc.name));
    }
    const returnObj: IAzureWriter = {
      writeUsing: obj.writeUsing,
      container: obj.container,
      blobName: obj.blobName,
      saveMode: obj.saveMode,
      format: obj.format,
      accountName: obj.accountName,
      accountKey: obj.accountKey,
      AzureWriteTaskSchema: obj.AzureWriteTaskSchema,
      AzureWriteTaskSchemaFileName: obj.AzureWriteTaskSchemaFileName,
    }
    if (obj?.selectedColumns) {
      returnObj.selectedColumns = selectedColumns
    }
    if (obj.hasOwnProperty('partitionColumns')) {
      returnObj.partitionColumns = partitionColArray
    }
    if (obj.writeUsing === 'principalsecret') {
      returnObj.clientID = obj.clientID
      returnObj.tenantID = obj.tenantID
    }
    return returnObj;
  }

  // Es writer 
  private esWriter(obj): IEsWriter {
    const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    const requestObj: IEsWriter = {
      'esNode': [{
        host: '', port: ''
      }],
      'host': obj.host,
      'port': obj.port,
      'esIndexId': obj.esIndexId,
      'esResourceType': obj.esResourceType,
      'saveMode': obj.saveMode,
      'mappingId': obj.mappingId,
      'esWriterUser': obj.esWriterUser,
      'esWriterPassword': obj.esWriterPassword,
      'esWriterSchema': obj.esWriterSchema,
      'esWriterSchemaFileName': obj.esWriterSchemaFileName
    }
    if (obj?.selectedColumns) {
      requestObj.selectedColumns = selectedColumns
    }
    return requestObj
  }

  // HDFS Writer
  private hdfsWriter(obj): IHdfsWriter {
    const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    const partitionColumns = this.helperService.filterItems(obj.partitionColumns, ['name']);
    let partitionColArray = [];
    partitionColumns.forEach(pc => partitionColArray.push(pc.name));
    const requestObj: IHdfsWriter = {
      'host': obj.host,
      'port': obj.port,
      'table': obj.table,
      'zone': obj.zone,
      'partitionColumns': partitionColArray,
      'saveMode': obj.saveMode,
      'hdfsWriterSchema': obj.hdfsWriterSchema,
      'hdfsWriterSchemaFileName': obj.hdfsWriterSchemaFileName,
      'format': obj.format
    };
    if (obj?.selectedColumns) {
      requestObj.selectedColumns = selectedColumns
    }
    return requestObj
  }

  // MongoDB writer 
  private mongoDBWriter(obj): IMongoDBWriter {
    const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    const reqObj: IMongoDBWriter = {
      'connectionType': obj.connectionType,
      'params': obj.params,
      'host': obj.host,
      'port': '',
      'userName': obj.userName,
      'password': obj.password,
      'databaseName': obj.databaseName,
      'saveMode': obj.saveMode,
      'mongodbWriterSchema': obj.mongodbWriterSchema,
      'mongodbWriterSchemaFileName': obj.mongodbWriterSchemaFileName,
      'collectionName': obj.collectionName,
      'compositeKey': obj.compositeKey
    };
    if (obj.selectedColumns) {
      reqObj.selectedColumns = selectedColumns
    }
    if (obj.connectionType === 'standard') { //port field hidden for srv type
      reqObj['params'] = obj.params;
      reqObj['port'] = obj.port;
      reqObj['compositeKey'] = obj.compositeKey
    } else if (obj.connectionType === 'connectionString') {
      reqObj['mongoWriterConnectionString'] = obj.mongoWriterConnectionString;
      reqObj['host'] = '';
      reqObj['port'] = '';
      reqObj['userName'] = '';
      reqObj['password'] = '';
      reqObj['databaseName'] = obj.databaseName;
      reqObj['params'] = obj.params;
    } else {
      return reqObj;
    }
    return reqObj;
  }

  // RDBMS Writer
  private rdbmsWriter(obj): IrdbmsWriter {
    const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    const returnObj: IrdbmsWriter = {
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
      'jdbcWriterSchema': obj.jdbcWriterSchema,
      'jdbcWriterSchemaFileName': obj.jdbcWriterSchemaFileName,
      'ddlQuery': obj.ddlQuery,
      'compositeKey': obj.compositeKey,
      'sortColumn': obj.sortColumn
    };
    if (obj?.selectedColumns) {
      returnObj.selectedColumns = selectedColumns
    }
    return returnObj
  }

  // S3 writer 
  private s3Writer(obj): IS3Writer {
    const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    const partitionColumns = this.helperService.filterItems(obj.partitionColumns, ['name']);
    const partitionCols = [];
    partitionColumns.forEach(pc => { partitionCols.push(pc['name']); });
    const returnObj: IS3Writer = {
      's3WriterBucketName': obj.s3WriterBucketName,
      'writerS3AccessKey': obj.writerS3AccessKey,
      'writerS3SecretKey': obj.writerS3SecretKey,
      'writerTable': obj.writerTable,
      's3WriterSchema': obj.s3WriterSchema,
      's3WriterSchemaFileName': obj.s3WriterSchemaFileName,
      'writerZone': obj.writerZone,
      'writerFileType': obj.writerFileType,
      'writerSaveMode': obj.writerSaveMode,
      'partitionColumns': partitionCols
    };
    if (obj?.selectedColumns) {
      returnObj.selectedColumns = selectedColumns
    }
    return returnObj
  }

  // Big Query Reader
  private bigQueryReader(obj): BigQueryReader {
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

  //GCS Writer
  private gcsWriter(obj): GCSWriter {
    const selectedColumns = this.helperService.filterIterable(obj?.selectedColumns, ['name', 'aliasName', 'colType']);
    const partitionColumns = this.helperService.filterItems(obj?.partitionColumns, ['name']);
    const reqObj = {
      'gcsPrivateFile': obj.gcsPrivateFile,
      'gcsFileName': obj.gcsFileName,
      'gcsPath': obj.gcsPath,
      'gcsBucketName': obj.gcsBucketName,
      'gcsFileFormat': obj.gcsFileFormat,
      'gcsSaveMode': obj.gcsSaveMode,
      'gcsWriterSchema': obj.gcsWriterSchema,
      'gcsWriterSchemaFileName': obj.gcsWriterSchemaFileName,
    };
    if (obj?.selectedColumns) {
      reqObj['selectedColumns'] = selectedColumns
    }
    if (obj?.partitionColumns) {
      reqObj['partitionColumns'] = partitionColumns
    }
    return reqObj;
  }

  //GCS Reader
  private gcsReader(obj): GCSReader {
    const objectMapper = {
      'fileTypeCSV': () => this.getCSV(obj),
      'dataTypeJson': () => this.getJSON(obj),
      'fileTypeParquet': () => this.getParquet(obj),
      'dataTypeAvro': () => this.getAvro(obj),
      'fileTypeXML': () => this.getXML(obj),
      'fileTypeORC': () => this.getORC(obj),
    };
    const selectedColumns = this.helperService.filterIterable(obj?.selectedColumns, ['name', 'aliasName', 'colType']);
    const partitionColumns = this.helperService.filterItems(obj?.partitionColumns, ['name']);
    const reqObj = {
      'gcsPrivateFile': obj.gcsPrivateFile,
      'gcsFileName': obj.gcsFileName,
      'gcsPath': obj.gcsPath,
      'gcsBucketName': obj.gcsBucketName,
      'fileFormat': objectMapper[obj.fileFormat](),
      'limit': obj.limit,
      'query': obj.query,
      'readDir': obj.readDir,
    };
    if (obj.fileFormat === 'fileTypeCSV') {
      reqObj.fileFormat.delimiter = obj.delimiter;
      reqObj.fileFormat.multiline = obj.multiline ? 'true' : 'false';
      if (!obj.header) {
        reqObj.fileFormat.customHeader = obj.customHeader;
      }
    }
    if (obj?.selectedColumns) {
      reqObj['selectedColumns'] = selectedColumns
    }
    if (obj?.partitionColumns) {
      reqObj['partitionColumns'] = partitionColumns
    }
    return reqObj;
  }

  //MongoDB Reader
  private mongoDBReader(obj): IMongoDBReader {
    const selectedColumns = this.helperService.filterIterable(obj?.selectedColumns, ['name', 'aliasName', 'colType']);
    const reqObj = {
      'connectionType': obj.connectionType,
      'host': obj.host,
      'userName': obj.userName,
      'port': '',
      'password': obj.password,
      'databaseName': obj.databaseName,
      'collectionName': obj.collectionName,
      'query': obj.query,
      'params': obj.params,
      'mongodbReaderSchema': obj.mongodbReaderSchema,
      'mongodbReaderSchemaFileName': obj.mongodbReaderSchemaFileName,
      'mongodbReaderPartitionColumn': obj.mongodbReaderPartitionColumn,
      'isClusterSharded': obj.isClusterSharded ? obj.isClusterSharded : false,
    };
    if (obj?.selectedColumns) {
      reqObj['selectedColumns'] = selectedColumns
    }
    if (obj.connectionType === 'standard') { //port field hidden for srv type
      reqObj['port'] = obj.port;
      reqObj['password'] = obj.password;
    }
    if (obj.connectionType === 'connectionString') {
      reqObj['host'] = '';
      reqObj['port'] = '';
      reqObj['userName'] = '';
      reqObj['password'] = '';
      reqObj['mongoReaderConnectionString'] = obj.mongoReaderConnectionString;
    }
    return reqObj;
  }

  // RDBMS Reader
  private rdbmsReader(obj): RDBMSReader {
    const selectedColumns = this.helperService.filterIterable(obj?.selectedColumns, ['name', 'aliasName', 'colType']);
    const reqObj = {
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
      'createPartition': obj.createPartition,
      'executeOnServer': obj.executeOnServer,
      'fetchSize': obj.fetchSize === '' ? undefined : parseInt(obj.fetchSize)
    };
    if (obj.selectedColumns) {
      reqObj['selectedColumns'] = selectedColumns
    }
    if (obj.createPartition) {
      reqObj['partitionBy'] = obj.partitionBy;
      reqObj['partitionColumn'] = obj.partitionColumn;
    }
    return reqObj;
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
    const selectedColumns = this.helperService.filterIterable(obj?.selectedColumns, ['name', 'aliasName', 'colType']);
    if (selectedColumns[0] !== 'false') {
      const returnData: IS3Reader = {
        s3AccessKey: obj.s3AccessKey,
        s3SecretKey: obj.s3SecretKey,
        table: obj.table,
        partitionColumns: partitionColArray,
        fileFormat: objectMapper[obj.fileFormat](),
        query: obj.query,
        snsTrigger: obj.snsTrigger
      }
      if (obj?.selectedColumns) {
        returnData.selectedColumns = selectedColumns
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
      return returnData;
    }
  }

  private esReader(obj): IEsReader {
    const selectedCols = this.helperService.filterItems(obj.selectedColumns, ['name']);
    const returnData: IEsReader = {
      'esNode': [{
        host: '', port: ''
      }],
      'host': obj.host,
      'port': obj.port,
      'esIndexId': obj.esIndexId,
      'esResourceType': obj.esResourceType,
      'query': obj.query,
      'isDateRichTrue': obj.isDateRichTrue || false,
      'esReaderPassword': obj.esReaderPassword,
      'esReaderUser': obj.esReaderUser,
    };
    if (obj.selectedColumns) {
      returnData['selectedColumns'] = selectedCols
    }
    return returnData
  }

  private alterColumns(obj): IAlterColumns {
    const alterColumns = this.helperService.filterIterable(obj.alterColumns, ['name', 'aliasName', 'colType']);
    if (alterColumns[0] !== 'false') {
      return {
        'alterColumns': alterColumns
      };
    } else {
      return;
    }
  }

  private selectColumns(obj): ISelectedColumns {
    const selectedColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    if (selectedColumns[0] !== 'false') {
      return {
        'selectedColumns': selectedColumns
      };
    } else {
      return;
    }
  }

  private sortTask(obj): ISortColumns {
    const colsToSortWithOrder = this.helperService.filterSortTask(obj.colsToSortWithOrder);
    return {
      'colsToSortWithOrder': colsToSortWithOrder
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
    return {
      'dateColumns': dateColumns,
    };
  }

  private queryTask(obj): IQuery {
    return {
      'query': obj.query,
      'tableName': obj.tableName,
      'schemaFileName': obj.schemaFileName,
      'schema': obj.schema,
    };

  }

  private joinTask(obj): IJoin {
    const resultColumns = this.helperService.filterJoinTask(obj.joinColumns);
    return {
      'joinType': obj.joinType,
      'leftColumns': resultColumns.leftColumn || [],
      'rightColumns': resultColumns.rightColumn || []
    };

  }

  private filterTask(obj): IFilter {
    obj.filters.forEach(f => {
      f.fieldName = f.fieldName;
      f.condition = f.condition;
      f.logicalCondition = f.logicalCondition;
      f.compareValue ? (f.compareValue = f.compareValue.toString()) : '';
      f.dataType ? (f.dataType = f.dataType.toString()) : '';
      this.helperService.removeKeyFromObject(f, 'undefined');
    })
    return obj;
  }

  private aggregationTask(obj): IAggregation {
    obj.aggregation.forEach(f => {
      f.fieldName = f.fieldName;
      f.operation = f.operation;
      f.alias = f.alias;
      f.compareValue ? (f.compareValue = f.compareValue.toString()) : '';
      f.dataType ? (f.dataType = f.dataType.toString()) : '';
      this.helperService.removeKeyFromObject(f, 'undefined');
    })
    return {
      'groupByColumns': obj.groupByColumns || [],
      'aggregation': obj.aggregation
    };
  }

  private formulaTask(obj, metaInfo): IFormula {
    obj.formula.forEach(f => {
      f.fieldName = f.fieldName;
      f.formulaType = f.formulaType;
      f.operation = f.operation;
      f.outputFieldName = f.outputFieldName;
      f.secondArgs ? (f.secondArgs = f.secondArgs.toString()) : '';
      f.thirdArgs ? (f.thirdArgs = f.thirdArgs.toString()) : '';
      this.helperService.removeKeyFromObject(f, 'undefined');
    })
    return obj;
  }

  private kafkaProducer(obj): IKafkaProducer {
    let returnObj: IKafkaProducer = {
      config: obj.config || '',
      topicName: obj.topicName,
      isExternal: obj.isExternal,
      bootstrapServers: obj.bootstrapServers || '',
      securityType: obj.securityType,
      hostAliases: this.helperService.filterIterable(obj.hostAliases, ['ip', 'hostnames'])
    }
    if (obj.securityType === 'ssl') {
      returnObj.trustStoreLocation = obj.trustStoreLocation;
      returnObj.trustStorePassword = obj.trustStorePassword;
      returnObj.keyStoreLocation = obj.keyStoreLocation;
      returnObj.keyStorePassword = obj.keyStorePassword;
      returnObj.sslKeyPassword = obj.sslKeyPassword;
    }
    return returnObj;
  }

  private sandboxWriter(obj): SandboxWriter {
    const selectColumns = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    const returnObj: SandboxWriter = {
      sandboxStorageType: obj.sandboxStorageType,
      sandboxWriterFileType: obj.sandboxWriterFileType,
      sandboxWriterDisplayName: obj.sandboxWriterDisplayName,
      sandboxWriterSaveMode: obj.sandboxWriterSaveMode,
      sandboxWriterSchema: obj.sandboxWriterSchema,
      sandboxWriterSchemaFileName: obj.sandboxWriterSchemaFileName,
      sandboxWriterTable: obj.sandboxWriterTable,
    }
    if (obj?.selectedColumns) {
      returnObj.selectedColumns = selectColumns
    }
    if (obj.sandboxStorageType === 's3') {
      returnObj.sandboxS3WriterBucketName = obj.sandboxS3WriterBucketName;
      returnObj.sandboxWriterZone = obj.sandboxWriterZone;
      returnObj.sandboxwriterS3AccessKey = obj.sandboxwriterS3AccessKey;
      returnObj.sandboxWriterS3SecretKey = obj.sandboxWriterS3SecretKey;
    }
    return returnObj
  }

  private pySparkTask(obj): DSLabRunner {
    const keyValueInputs = obj.pySparkInputData ? this.helperService.filterItems(obj.pySparkInputData, ['key', 'value']) : [];
    return {
      pySparkProjectId: obj.pySparkProjectId,
      pySparkScriptId: obj.pySparkScriptId,
      pySparkScript: obj.pySparkScript,
      pySparkExternalLibrary: obj.pySparkExternalLibrary,
      pySparkFunctionName: obj.pySparkFunctionName,
      pySparkInputData: JSON.stringify(keyValueInputs)
    }
  }

  private scriptExcecutor(obj): ScriptExcecutor {
    const keyValueInputs = obj.argumemnts ? this.helperService.filterItems(obj.argumemnts, ['key', 'value']) : [];
    const readDir: ScriptExcecutor = {
      git_conf: obj.git_conf,
      script_type: obj.script_type,
      start_script: obj.start_script,
      start_function: obj.start_function,
      repository: obj.repository,
      argumemnts: JSON.stringify(keyValueInputs)
    }
    if (obj.git_conf === 'Personal') {
      readDir.git_url = obj.git_url;
      readDir.userName = obj.userName;
      readDir.token = obj.token;
      readDir.branch = obj.branch;
    }
    return readDir;
  }

  private sandboxReader(obj): SandboxReader {
    const objectMapper = {
      'fileTypeCSV': () => this.getCSV(obj),
      'dataTypeJson': () => this.getJSON(obj),
      'fileTypeParquet': () => this.getParquet(obj),
      'dataTypeAvro': () => this.getAvro(obj),
      'fileTypeXML': () => this.getXML(obj),
      'fileTypeORC': () => this.getORC(obj),
    };
    const sandboxCols = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    const partitionColArray = [];
    // if (obj.sandboxReaderPartitionColumns) {
    //   const partitionColumns = this.helperService.filterItems(obj.sandboxReaderPartitionColumns, ['name']);
    //   partitionColumns.forEach(pc => partitionColArray.push(pc.name));
    // }
    const returnObj: SandboxReader = {
      sandboxReaderStorageType: obj.sandboxReaderStorageType,
      sandboxReadTaskId: obj.sandboxReadTaskId,
      fileFormat: objectMapper[obj.fileFormat](),
      sandboxReaderQuery: obj.sandboxReaderQuery,
      sandboxReaderTable: obj.sandboxReaderTable || "",
    }
    // if (obj.sandboxReaderPartitionColumns) {
    //   returnObj.sandboxReaderPartitionColumns = partitionColArray
    // }
    if (obj?.selectedColumns) {
      returnObj.selectedColumns = sandboxCols
    }
    if (obj.sandboxReaderStorageType === 'Network') {
      returnObj.sandboxReaderNetworkPath = obj.sandboxReaderNetworkPath
    }
    if (obj.sandboxReaderStorageType === 's3') {
      returnObj.sandboxReader3BucketName = obj.sandboxReader3BucketName;
      returnObj.sandboxReaderZone = obj.sandboxReaderZone;
      returnObj.sandboxReaderS3AccessKey = obj.sandboxReaderS3AccessKey;
      returnObj.sandboxReaderS3SecretKey = obj.sandboxReaderS3SecretKey;
    }
    if (obj.fileFormat === 'fileTypeCSV') {
      returnObj.sandboxReaderSeparator = obj.sandboxReaderSeparator;
      returnObj.fileFormat['multiline'] = obj.multiline ? 'true' : 'false';
      if (!obj.header) {
        returnObj.fileFormat['customHeader'] = obj.customHeader;
      }
    }
    return returnObj
  }

  // Custom tasks
  private customComponent(obj): CustomTask {
    try {
      let compData = JSON.parse(obj.componentData);
      return {
        'name': obj.name,
        'taskData': compData
      };
    } catch (ex) {
      this.snackbar.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.save_Failed`), 'Invalid JSON', { type: 'error' });
      return;
    }
  }

  // Athena Reader 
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

  private datalakeWriter(obj): lakeWriter {
    const lakeHouseCol = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    const partitionColumns = this.helperService.filterItems(obj.partitionColumns, ['name']);
    const partitionColArray = [];
    partitionColumns.forEach(pc => partitionColArray.push(pc.name));
    return {
      schema: obj.schema,
      writerFileType: obj.writerFileType,
      writerSaveMode: obj.writerSaveMode,
      lakeWriterSchema: obj.lakeWriterSchema,
      lakeWriterSchemaFileName: obj.lakeWriterSchemaFileName,
      table: obj.table,
      dbName: obj.dbName,
      hudiWriteOperation: obj.hudiWriteOperation,
      hudiRecordKey: obj.hudiRecordKey,
      hudiPreCombineKey: obj.hudiPreCombineKey,
      hudiTableWriteType: obj.hudiTableWriteType,
      partitionColumns: partitionColumns,
      selectedColumns: lakeHouseCol
    }
  }

  private datalakeReader(obj): lakeHouseReader {
    const lakeHouseCol = this.helperService.filterIterable(obj.selectedColumns, ['name', 'aliasName', 'colType']);
    const partitionColumns = this.helperService.filterItems(obj.partitionColumns, ['name']);
    const partitionColArray = [];
    partitionColumns.forEach(pc => partitionColArray.push(pc.name));
    return {
      table: obj.table,
      hudiQueryType: obj.hudiQueryType,
      schema: obj.schema,
      query: obj.query,
      limit: obj.limit,
      selectedColumns: lakeHouseCol,
      partitionColumns: partitionColArray,
      enableHiveSync: obj.enableHiveSync,
      startCommitTime: obj.startCommitTime,
      endCommitTime: obj.endCommitTime,
      enableTimeTravel: obj.enableTimeTravel,
      timeTravelInstant: obj.timeTravelInstant,
      hudiTableWriteType: obj.hudiTableWriteType,
      dbName: obj.dbName
    }
  }

  generate(data: any) {
    const components = {
      'task_16722208319337300': (obj) => this.hdfsReader(obj), // HDFS Reader
      'task_16722237978536342': (obj) => this.mongoDBReader(obj), // MongoDB Reader
      'task_16722243226854614': (obj) => this.rdbmsReader(obj), // RDBMS Reader
      'task_16722260008056727': (obj) => this.s3Reader(obj), // S3 Reader
      'task_16722315045651978': (obj) => this.esReader(obj), // ES Reader
      'task_16722275102116714': (obj) => this.azureBlobReader(obj), // Azure Blob Reader
      'task_16749730293616676': (obj) => this.sandboxReader(obj), // Sandbox Reader
      'task_17096156336328786': (obj) => this.athenaReader(obj), // Sandbox Reader
      'task_17409959737472397': (obj) => this.gcsReader(obj), // GCS Reader
      'task_17727237977537347': (obj) => this.datalakeReader(obj),

      'task_16722346154233076': (obj) => this.azureWriter(obj), // Azure Writer
      'task_16722350906501698': (obj) => this.esWriter(obj), // ES Writer
      'task_16722885073219185': (obj) => this.hdfsWriter(obj), // HDFS Writer
      'task_16722889300219724': (obj) => this.mongoDBWriter(obj), // Mongo Writer
      'task_16722905053795209': (obj) => this.rdbmsWriter(obj), // RDBMS Writer
      'task_16722910931521137': (obj) => this.s3Writer(obj), // S3 Writer
      'task_16749735282983302': (obj) => this.sandboxWriter(obj), // Sandbox Writer
      'task_16749753509486823': (obj) => this.kafkaProducer(obj), // Kafka producer Writer
      'task_17409960534877210': (obj) => this.gcsWriter(obj), // GCS Writer
      'task_17410110696087037': (obj) => this.bigQueryReader(obj), // Big Query Reader
      'task_17479767574777277': (obj) => this.datalakeWriter(obj),

      'task_16739611075653423': (obj) => this.alterColumns(obj), // Alter Columns
      'task_16739612412695457': (obj) => this.selectColumns(obj), // Select Columns
      'task_16739622871191806': (obj) => this.dateFormatter(obj), // Date Formatter
      'task_16740418505223969': (obj) => this.queryTask(obj), // Query Task
      'task_16740463586382286': (obj) => this.filterTask(obj), // Filter Task
      'task_16741035664679525': (obj) => this.joinTask(obj), // Join Task
      'task_16741291102997552': (obj) => this.aggregationTask(obj), // Aggregation Task
      'task_16747998512838783': (obj) => this.sortTask(obj), // Sort Task
      'task_16740726915517104': (obj, metaInfo) => this.formulaTask(obj, metaInfo), // Formula Task
      'task_16783408734227114': (obj) => this.pySparkTask(obj),
      'task_17077248286398152': (obj) => this.scriptExcecutor(obj),
    };

    if (components.hasOwnProperty(data.component.taskId)) {
      if (data.component.taskId === 'task_17096156336328786' || data.component.taskId === 'task_17410110696087037') {
        switch (data.component.taskId) {
          case 'task_17096156336328786': if (data.formData.metaInfo.athenaTableName === '' &&
            data.formData.metaInfo.athenaQuery === '') {
            return { success: false };
          }
          case 'task_17410110696087037': if (data.formData.metaInfo.query === '' &&
            data.formData.metaInfo.tableName === '') {
            return { success: false };
          }
        }
      }
      const response = components[data.component.taskId](data.formData.metaInfo);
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
    } else if (data.component.componentType === 'custom') { // saving custom component...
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
