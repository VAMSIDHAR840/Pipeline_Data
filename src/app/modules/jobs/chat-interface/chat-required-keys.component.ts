export class ChatRequiredKeysComponent {

    static getRequiredKeys(): string[] {
        return [
            'topicName',
            'securityType',
            'sslKeyPassword',
            'keyStorePassword',
            'keyStoreLocation',
            'trustStorePassword',
            'trustStoreLocation',
            'bootstrapServers',
            'config',

            // DB common
            'driver',
            'host',
            'port',
            'userName',
            'password',
            'databaseName',
            'tableName',
            'saveMode',

            // Snowflake
            'snowflakeWareHouse',

            // HDFS / Generic
            'zone',
            'format',
            'table',

            // Elasticsearch
            'esIndexId',
            'esResourceType',


            // 'esWriterUser',
            // 'esWriterPassword',

            // GCS
            'gcsFileName',
            'gcsPrivateFile',
            // 'gcsPath',
            'gcsBucketName',
            // 'gcsSaveMode',
            // 'gcsFileFormat',

            // Mongo
            'connectionType',
            'mongoWriterConnectionString',
            'mongoReaderConnectionString',
            'collectionName',
            'params',
            'isClusterSharded',

            // File Readers
            'fileFormat',
            'separator',
            'header',
            'multiline',
            'inferSchema',
            'charset',
            'compressionCodec',
            'compressionLevel',
            'rootTag',
            'rowTags',
            'joinRowTags',
            'pushdown',
            'path',

            // Azure
            'readUsing',
            'writeUsing',
            'accountName',
            'container',
            'blobName',
            'accountKey',
            'clientID',
            'tenantID',

            // Sandbox
            'sandboxStorageType',
            'sandboxWriterTable',
            // 'sandboxWriterSaveMode',
            'sandboxWriterFileType',


            // 'sandboxWriterDisplayName',
            'sandboxReadTaskId',
            'sandboxReaderStorageType',
            'sandboxReaderTable',
            'sandboxReaderNetworkPath',
            'sandboxReaderSeparator',

            // S3
            's3BucketName',
            's3AccessKey',
            's3SecretKey',
            'delimiter',


            's3WriterBucketName',
            'writerS3AccessKey',
            'writerS3SecretKey',
            'writerTable',
            'writerZone',


            // 'writerFileType',
            // 'writerSaveMode',

            // DB Reader
            'executeOnServer',
            'fetchSize',
            'createPartition',
            'partitionBy',

            // Aggregation
            'groupByColumns',
            'aggregation',
            'fieldName',
            'operation',
            'alias',
            'compareValue',
            'dataType',

            // Filter
            'filters',
            'condition',
            'logicalCondition',

            // Column operations
            'alterColumns',
            'name',
            'aliasName',
            'colType',
            'selectedColumns',

            // Query / Sort / Date
            'query',
            'colsToSortWithOrder',
            'sortKey',
            'order',
            'dateColumns',
            'columnName',
            'inputFormat',
            'outputFormat',
            'outputColumnName',

            // Join
            'joinType',
            'joinColumns',
            'leftColumns',
            'rightColumns',

            // Formula
            'formula',
            'formulaType',
            'outputFieldName',
            'secondArgs',
            'thirdArgs',

            // Athena
            'athenaAccessKey',
            'athenaSecretKey',
            'athenaTableName',
            'athenaDatabaseName',
            'dataSource',
            'queryLocation',

            // BigQuery
            'uploadJsonName',
            'project',
            'dataset',

            // Generic
            'limit',
            'readDir'
        ];
    }
}
