import { P } from '@angular/cdk/keycodes';
import { Injectable } from '@angular/core';
import { EditorService } from '../editor.service';
@Injectable()
export class MetaFormService {

    constructor(private editorService: EditorService) { }

    fileTypes = ['fileTypeCSV', 'dataTypeJson', 'fileTypeParquet', 'dataTypeAvro', 'fileTypeXML', 'fileTypeORC']
    deltaTypes = ['s3', 'azure', 'databricks']

    /**
     * Get component properties
     * @param obj
     * @param properties
     */
    private static getPropertiesObject(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            if (metadata.hasOwnProperty(element.key)) {
                element.value = metadata[element.key];
            }
        });
        return properties;
    }
    /**
 * Set property values to the fixed array data(from file splitter)
 * @param propertyObj
 * @param metadata
 * @param key
 */
    private setFixedIterable(propertyObj, metadata, key) {
        propertyObj.properties.forEach(prop => {
            if (metadata[key] && metadata[key][0]) {
                for (const [k2, v2] of Object.entries(metadata[key][0])) {
                    const idx = prop.findIndex(e => e.key === k2);
                    if (idx !== -1) {
                        prop[idx].value = v2;
                    }
                }
                metadata[key].splice(0, 1);
            }
        });
        return propertyObj;
    }
    /**
* Set property values to the fixed array data(from rule splitter)
* @param propertyObj
* @param metadata
* @param key
*/
    private setFixedNestedIterable(propertyObj, metadata, key) {
        for (let prop of propertyObj.properties) {
            if (metadata[key][0]) {
                for (const [k2, v2] of Object.entries(metadata[key][0])) {
                    const idx = prop.findIndex(e => e.key === k2);
                    if (idx !== -1) {
                        let v2Array = v2 as Array<any>;
                        if (prop[idx].controlType === 'iterable') {
                            prop[idx].properties.forEach(propArray => {
                                if (v2Array[0]) {
                                    propArray.forEach(pa => pa.value = v2Array[0][pa.key]);
                                }
                                v2Array.splice(0, 1);
                            })
                        } else {
                            prop[idx].value = v2;
                        }
                    }
                }
                metadata[key].splice(0, 1);
            }
        };
        return propertyObj;
    }
    /**
     * Set property values to the iterable data
     * @param propertyObj
     * @param metadata
     * @param key
     */
    private setIterableProperties(propertyObj, metadata, key) {
        const propertiesArray = []
        if (metadata[key].length) {
            for (let i = 0; i < metadata[key].length; i++) {
                const propertyArray = JSON.stringify({ properties: propertyObj.properties[0] });
                propertiesArray.push(JSON.parse(propertyArray).properties);
            }
        } else {
            propertiesArray.push(propertyObj.properties[0])
        }
        propertyObj.properties = propertiesArray
        for (const [k1, v1] of Object.entries(metadata[key])) {
            for (const [k2, v2] of Object.entries(v1)) {
                const idx = propertyObj.properties[k1].findIndex(e => e.key === k2);
                if (idx !== -1) {
                    propertyObj.properties[k1][idx].value = v2;
                }
            }
        }
        return propertyObj;
    }
    /**
     * Set property values to the nested iterable data
     * @param propertyObj
     * @param metadata
     * @param key
     */
    private setNestedIterableProperties(propertyObj, metadata, key) {
        for (let i = 0; i < metadata[key].length - 1; i++) {
            const propertyArray = JSON.stringify({ properties: propertyObj.properties[0] });
            propertyObj.properties.push(JSON.parse(propertyArray).properties);
        }

        for (const [k1, v1] of Object.entries(metadata[key])) {
            for (const [k2, v2] of Object.entries(v1)) {
                const idx = propertyObj.properties[k1].findIndex(e => e.key === k2);
                if (idx !== -1) {
                    if (propertyObj.properties[k1][idx].controlType === 'iterable') {
                        propertyObj.properties[k1][idx] = this.setIterableProperties(propertyObj.properties[k1][idx], v1, propertyObj.properties[k1][idx].key);
                    } else {
                        propertyObj.properties[k1][idx].value = v2;
                    }
                }
            }
        }

        return propertyObj;
    }

    private esReader(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata?.host ? metadata.host : metadata.esNode['0'].host; break;
                case 'port': element.value = metadata?.port ? metadata.port : metadata.esNode['0'].port; break;
                case 'esIndexId': element.value = metadata.esIndexId; break;
                case 'esResourceType': element.value = metadata.esResourceType; break;
                case 'isDateRichTrue': element.value = metadata.isDateRichTrue; break;
                case 'limit': element.value = metadata.limit; break;
                case 'esReaderUser': element.value = metadata.esReaderUser; break;
                case 'esReaderPassword': element.value = metadata.esReaderPassword; break;
                case 'query': element.value = metadata.query; break;
                case 'selectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedCols')[0], metadata, 'selectedCols'); break;
            }
        });

        return properties;
    }

    private mongoDBReader(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        let idx = properties.findIndex((prop) => prop.key === 'connectionType');
        let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.connectionType);
        newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);
        if (metadata.mongoReaderEnableSSL) {
            idx = properties.findIndex((prop) => prop.key === 'mongoReaderEnableSSL');
            optionIndex = properties[idx].options.findIndex(o => o.key === metadata.mongoReaderEnableSSL);
            let newControlSet_sns = [];
            if (optionIndex !== -1 && metadata.mongoReaderEnableSSL) {
                newControlSet_sns = properties[idx].options[optionIndex]['controlSet'];
                properties.splice(idx, 0, ...newControlSet_sns);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'connectionType': element.value = metadata.connectionType; break;
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'userName': element.value = metadata.userName; break;
                case 'password': element.value = metadata.password; break;
                case 'databaseName': element.value = metadata.databaseName; break;
                case 'collectionName': element.value = metadata.collectionName; break;
                case 'query': element.value = metadata.query; break;
                case 'limit': element.value = metadata.limit; break;
                case 'mongodbReaderSchema': element.value = metadata.mongodbReaderSchema; break;
                case 'mongodbReaderSchemaFileName': element.value = metadata.mongodbReaderSchemaFileName; break;
                case 'mongodbReaderPartitionColumn': element.value = metadata.mongodbReaderPartitionColumn; break;
                case 'isClusterSharded': element.value = metadata.isClusterSharded ? metadata.isClusterSharded : false; break;
                case 'params': element.value = metadata.params; break;
                case 'mongoReaderEnableSSL': element.value = metadata.mongoReaderEnableSSL; break;
                case 'mongoReaderCertificateFolder': element.value = metadata.mongoReaderCertificateFolder; break;
                case 'mongoReaderConnectionString': element.value = metadata.mongoReaderConnectionString; break;
                case 'selectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedCols')[0], metadata, 'selectedCols'); break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private mongoDBChangeStream(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        let newControlSet1 = [];
        let newControlSet2 = [];
        let idx = properties.findIndex((prop) => prop.key === 'changestream_connectionType');
        let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.changestream_connectionType);
        newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);
        if (metadata.hasOwnProperty('updateLookup')) {
            let idx = properties.findIndex((prop) => prop.key === 'changestream_operationtype');
            let optionIndex = properties[idx].options.findIndex(o => o.key === 'update');
            newControlSet1 = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet1);
        }
        if (metadata.changestream_enableSSL) {
            idx = properties.findIndex((prop) => prop.key === 'changestream_enableSSL');
            optionIndex = properties[idx].options.findIndex(o => o.key === metadata.changestream_enableSSL);
            if (optionIndex !== -1 && metadata.changestream_enableSSL) {
                newControlSet2 = properties[idx].options[optionIndex]['controlSet'];
                properties.splice(idx, 0, ...newControlSet2);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'changestream_connectionType': element.value = metadata.changestream_connectionType; break;
                case 'changestream_host': element.value = metadata.changestream_host; break;
                case 'changestream_port': element.value = metadata.changestream_port; break;
                case 'changestream_userName': element.value = metadata.changestream_userName; break;
                case 'changestream_password': element.value = metadata.changestream_password; break;
                case 'changestream_databaseName': element.value = metadata.changestream_databaseName; break;
                case 'changestream_collectionName': element.value = metadata.changestream_collectionName; break;
                case 'changestream_operationtype': element.value = metadata.changestream_operationtype; break;
                case 'changestream_params': element.value = metadata.changestream_params; break;
                case 'changestream_connectionString': element.value = metadata.changestream_connectionString; break;
                case 'changestream_enableSSL': element.value = metadata.changestream_enableSSL; break;
                case 'changestream_certificate_folder': element.value = metadata.changestream_certificate_folder; break;
                case 'updateLookup': element.value = metadata.updateLookup; break;
            }
        });
        properties[properties.length] = {
            'isTempControl1': true,
            'data': newControlSet,
            'order': properties.length,
        };
        if (metadata.hasOwnProperty('updateLookup')) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        return properties;
    }

    private kafkaConsumer(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        let newControlSet1 = [];
        let newControlSet2 = [];
        let newControlSet3 = [];
        if (metadata.recordType === 'csv' || metadata.recordType === 'avro') {
            let idx = properties.findIndex((prop) => prop.key === 'recordType');
            let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.recordType);
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        if (metadata.isExternal) {
            let idx = properties.findIndex((prop) => prop.key === 'isExternal');
            let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.isExternal);
            newControlSet1 = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet1);
        }
        if (metadata.securityType === 'ssl') {
            let idx = properties.findIndex((prop) => prop.key === 'securityType');
            let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.securityType);
            newControlSet2 = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet2);
        }
        if (metadata.startFrom === 'timestamp') {
            let idx = properties.findIndex((prop) => prop.key === 'startFrom');
            let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.startFrom);
            newControlSet3 = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet3);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'config': element.value = metadata.config; break;
                case 'topicName': element.value = metadata.topicName; break;
                case 'recordType': element.value = metadata.recordType; break;
                case 'separator': element.value = metadata.separator; break;
                case 'isExternal': element.value = metadata.isExternal; break;
                case 'bootstrapServers': element.value = metadata.bootstrapServers; break;
                case 'headers': element.value = metadata.headers; break;
                case 'registry': element.value = metadata.registry; break;
                case 'subject': element.value = metadata.subject; break;
                case 'schema': element.value = metadata.schema; break;
                case 'securityType': element.value = metadata.securityType; break;
                case 'trustStoreLocation': element.value = metadata.trustStoreLocation; break;
                case 'trustStorePassword': element.value = metadata.trustStorePassword; break;
                case 'keyStoreLocation': element.value = metadata.keyStoreLocation; break;
                case 'keyStorePassword': element.value = metadata.keyStorePassword; break;
                case 'startFrom': element.value = metadata.startFrom; break;
                case 'startTime': element.value = new Date(parseInt(metadata.startTime)); break;
                case 'endTime': element.value = new Date(parseInt(metadata.endTime)); break;
                case 'sslKeyPassword': element.value = metadata.sslKeyPassword; break;
                case 'hostAliases': element = this.setIterableProperties(
                    properties.filter(prp => prp.key === 'hostAliases')[0], metadata, 'hostAliases'); break;
            }
        });
        if (metadata.isExternal) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        if (metadata.recordType === 'csv' || metadata.recordType === 'avro') {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        if (metadata.securityType === 'ssl') {
            properties[properties.length] = {
                'isTempControl2': true,
                'data': newControlSet2,
                'order': properties.length,
            };
        }
        if (metadata.startFrom === 'timestamp') {
            properties[properties.length] = {
                'isTempControl3': true,
                'data': newControlSet3,
                'order': properties.length,
            };
        }
        return properties;
    }

    private kafkaProducer(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        let newControlSet1 = [];
        let newControlSet2 = [];
        if (metadata.producerRecordType === 'csv' || metadata.producerRecordType === 'avro') {
            let idx = properties.findIndex((prop) => prop.key === 'producerRecordType');
            let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.producerRecordType);
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        if (metadata.producerSecurityType === 'ssl') {
            let idx = properties.findIndex((prop) => prop.key === 'producerSecurityType');
            let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.producerSecurityType);
            newControlSet2 = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet2);
        }
        if (metadata.producerIsExternal) {
            let idx = properties.findIndex((prop) => prop.key === 'producerIsExternal');
            let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.producerIsExternal);
            newControlSet1 = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet1);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'producerConfig': element.value = metadata.producerConfig; break;
                case 'producerTopicName': element.value = metadata.producerTopicName; break;
                case 'producerRecordType': element.value = metadata.producerRecordType; break;
                case 'producerSeparator': element.value = metadata.producerSeparator; break;
                case 'producerIsExternal': element.value = metadata.producerIsExternal; break;
                case 'producerBootstrapServers': element.value = metadata.producerBootstrapServers; break;
                case 'producerHeaders': element.value = metadata.producerHeaders; break;
                case 'producerRegistry': element.value = metadata.producerRegistry; break;
                case 'producerSubject': element.value = metadata.producerSubject; break;
                case 'producerSchema': element.value = metadata.producerSchema; break;
                case 'producerSecurityType': element.value = metadata.producerSecurityType; break;
                case 'producerTrustStoreLocation': element.value = metadata.producerTrustStoreLocation; break;
                case 'producerTrustStorePassword': element.value = metadata.producerTrustStorePassword; break;
                case 'producerKeyStoreLocation': element.value = metadata.producerKeyStoreLocation; break;
                case 'producerKeyStorePassword': element.value = metadata.producerKeyStorePassword; break;
                case 'producerSSLKeyPassword': element.value = metadata.producerSSLKeyPassword; break;
                case 'hostAliases': element = this.setIterableProperties(
                    properties.filter(prp => prp.key === 'hostAliases')[0], metadata, 'hostAliases'); break;
            }
        });
        if (metadata.producerIsExternal) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        if (metadata.producerRecordType === 'csv' || metadata.producerRecordType === 'avro') {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        if (metadata.producerSecurityType === 'ssl') {
            properties[properties.length] = {
                'isTempControl2': true,
                'data': newControlSet2,
                'order': properties.length,
            };
        }
        return properties;
    }

    private mongoDBAggregation(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        if (metadata.aggregate_connectionType) {
            let idx = properties.findIndex((prop) => prop.key === 'aggregate_connectionType');
            let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.aggregate_connectionType);
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        if (metadata.aggregate_enableSSL) {
            let idx = properties.findIndex((prop) => prop.key === 'aggregate_enableSSL');
            let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.aggregate_enableSSL);
            let newControlSet_sns = [];
            if (optionIndex !== -1 && metadata.aggregate_enableSSL) {
                newControlSet_sns = properties[idx].options[optionIndex]['controlSet'];
                properties.splice(idx, 0, ...newControlSet_sns);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'aggregate_connectionType': element.value = metadata.aggregate_connectionType; break;
                case 'aggregate_host': element.value = metadata.aggregate_host; break;
                case 'aggregate_port': element.value = metadata.aggregate_port; break;
                case 'aggregate_userName': element.value = metadata.aggregate_userName; break;
                case 'aggregate_password': element.value = metadata.aggregate_password; break;
                case 'aggregate_databaseName': element.value = metadata.aggregate_databaseName; break;
                case 'aggregate_script': element.value = metadata.aggregate_script; break;
                case 'aggregate_params': element.value = metadata.aggregate_params; break;
                case 'aggregate_connectionString': element.value = metadata.aggregate_connectionString; break;
                case 'aggregate_enableSSL': element.value = metadata.aggregate_enableSSL; break;
                case 'aggregate_certificate_folder': element.value = metadata.aggregate_certificate_folder; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private mongoDBPythonReader(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        let idx = properties.findIndex((prop) => prop.key === 'py_connectionType');
        let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.py_connectionType);
        newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);
        if (metadata.py_enableSSL) {
            idx = properties.findIndex((prop) => prop.key === 'py_enableSSL');
            optionIndex = properties[idx].options.findIndex(o => o.key === metadata.py_enableSSL);
            let newControlSet_sns = [];
            if (optionIndex !== -1 && metadata.py_enableSSL) {
                newControlSet_sns = properties[idx].options[optionIndex]['controlSet'];
                properties.splice(idx, 0, ...newControlSet_sns);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'py_connectionType': element.value = metadata.py_connectionType; break;
                case 'py_host': element.value = metadata.py_host; break;
                case 'py_port': element.value = metadata.py_port; break;
                case 'py_userName': element.value = metadata.py_userName; break;
                case 'py_password': element.value = metadata.py_password; break;
                case 'py_databaseName': element.value = metadata.py_databaseName; break;
                case 'py_collectionName': element.value = metadata.py_collectionName; break;
                case 'py_fetch_size': element.value = Number(metadata.py_fetch_size); break;
                case 'py_query': element.value = metadata.py_query; break;
                case 'py_params': element.value = metadata.py_params; break;
                case 'py_enableSSL': element.value = metadata.py_enableSSL; break;
                case 'py_certificate_folder': element.value = metadata.py_certificate_folder; break;
                case 'py_connectionString': element.value = metadata.py_connectionString; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private clickhouseProducer(properties, obj) {
        const metadata = obj.componentMetaData;
        if (metadata.clickhouse_enableSSL) {
            const idx = properties.findIndex((prop) => prop.key === 'clickhouse_enableSSL');
            const optionIndex = properties[idx].options.findIndex(o => o.key === metadata.clickhouse_enableSSL);
            let newControlSet_sns = [];
            if (optionIndex !== -1 && metadata.clickhouse_enableSSL) {
                newControlSet_sns = properties[idx].options[optionIndex]['controlSet'];
                properties.splice(idx, 0, ...newControlSet_sns);
            }
        } else {
            const idx = properties.findIndex((prop) => prop.key === 'clickhouse_certificate_folder');
            if (idx > -1) {
                properties.splice(idx, 1);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'clickhouse_host': element.value = metadata.clickhouse_host; break;
                case 'clickhouse_port': element.value = metadata.clickhouse_port; break;
                case 'clickhouse_userName': element.value = metadata.clickhouse_userName; break;
                case 'clickhouse_password': element.value = metadata.clickhouse_password; break;
                case 'clickhouse_databaseName': element.value = metadata.clickhouse_databaseName; break;
                case 'clickhouse_tableName': element.value = metadata.clickhouse_tableName; break;
                case 'clickhouse_settings': element.value = metadata.clickhouse_settings; break;
                case 'clickhouse_enableSSL': element.value = metadata.clickhouse_enableSSL; break;
                case 'clickhouse_certificate_folder': element.value = metadata.clickhouse_certificate_folder; break;
                case 'clickhouse_query': element.value = metadata.clickhouse_query; break;
            }
        });
        return properties;
    }

    private clickhouseWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet1 = [];
        if (metadata.save_mode === 'Upsert') {
            const idx1 = properties.findIndex((prop) => prop.key === 'save_mode');
            const optionIndex1 = properties[idx1].options.findIndex(o => o.key === 'Upsert');
            newControlSet1 = properties[idx1].options[optionIndex1]['controlSet'];
            properties.splice(idx1, 0, ...newControlSet1);
        }
        if (metadata.clickhousewriter_enableSSL) {
            const idx = properties.findIndex((prop) => prop.key === 'clickhousewriter_enableSSL');
            const optionIndex = properties[idx].options.findIndex(o => o.key === metadata.clickhousewriter_enableSSL);
            let newControlSet_sns = [];
            if (optionIndex !== -1 && metadata.clickhousewriter_enableSSL) {
                newControlSet_sns = properties[idx].options[optionIndex]['controlSet'];
                properties.splice(idx, 0, ...newControlSet_sns);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'clickhousewriter_host': element.value = metadata.clickhousewriter_host; break;
                case 'clickhousewriter_port': element.value = metadata.clickhousewriter_port; break;
                case 'clickhousewriter_userName': element.value = metadata.clickhousewriter_userName; break;
                case 'clickhousewritere_password': element.value = metadata.clickhousewritere_password; break;
                case 'clickhousewriter_databaseName': element.value = metadata.clickhousewriter_databaseName; break;
                case 'clickhousewriter_tableName': element.value = metadata.clickhousewriter_tableName; break;
                case 'clickhousewriter_enableSSL': element.value = metadata.clickhousewriter_enableSSL; break;
                case 'clickhousewriter_certificate_folder': element.value = metadata.clickhousewriter_certificate_folder; break;
                case 'save_mode': element.value = metadata.save_mode; break;
                case 'compositeKey': element.value = metadata.compositeKey; break;
                case 'sortColumn': element.value = metadata.sortColumn; break;
                case 'clickhousewriter_settings': element.value = metadata.clickhousewriter_settings; break;
                case 'clickhousewriter_query': element.value = metadata.clickhousewriter_query; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
            }
        });
        if (metadata.saveMode === 'Upsert') {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        return properties;
    }

    private mongoDBPythonWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        let newControlSet1 = [];
        let idx = properties.findIndex((prop) => prop.key === 'connectionType');
        let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.pyw_connectionType);
        newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);
        if (metadata.pyw_saveMode === 'upsert') {
            let idx = properties.findIndex((prop) => prop.key === 'pyw_saveMode');
            let optionIndex = properties[idx].options.findIndex(o => o.key === 'upsert');
            newControlSet1 = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet1);
        }
        if (metadata.pyw_enableSSL) {
            idx = properties.findIndex((prop) => prop.key === 'pyw_enableSSL');
            optionIndex = properties[idx].options.findIndex(o => o.key === metadata.pyw_enableSSL);
            let newControlSet_sns = [];
            if (optionIndex !== -1 && metadata.pyw_enableSSL) {
                newControlSet_sns = properties[idx].options[optionIndex]['controlSet'];
                properties.splice(idx, 0, ...newControlSet_sns);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'connectionType': element.value = metadata.pyw_connectionType; break;
                case 'pyw_host': element.value = metadata.pyw_host; break;
                case 'pyw_port': element.value = metadata.pyw_port; break;
                case 'pyw_userName': element.value = metadata.pyw_userName; break;
                case 'pyw_password': element.value = metadata.pyw_password; break;
                case 'pyw_databaseName': element.value = metadata.pyw_databaseName; break;
                case 'pyw_collectionName': element.value = metadata.pyw_collectionName; break;
                case 'pyw_saveMode': element.value = metadata.pyw_saveMode; break;
                case 'pyw_params': element.value = metadata.pyw_params; break;
                case 'pyw_connectionString': element.value = metadata.pyw_connectionString; break;
                case 'pyw_compositeKey': element.value = metadata.pyw_compositeKey; break;
                case 'pyw_enableSSL': element.value = metadata.pyw_enableSSL; break;
                case 'pyw_certificate_folder': element.value = metadata.pyw_certificate_folder; break;
                case 'pyw_selectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'pyw_selectedCols')[0], metadata, 'pyw_selectedCols'); break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        if (metadata.pyw_saveMode === 'upsert') {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        return properties;
    }

    private enrichmentComponent(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSetDR = [];
        if (metadata.driver) {
            const idx2 = properties.findIndex((prop) => prop.key === 'driver');
            const optionIndex2 = properties[idx2].options.findIndex(o => o.key === metadata.driver);
            newControlSetDR = properties[idx2].options[optionIndex2]['controlSet'];
            if (newControlSetDR) {
                properties.splice(idx2, 0, ...newControlSetDR);
                if (metadata.lookup_enableSSL) {
                    const idx = properties.findIndex((prop) => prop.key === 'lookup_enableSSL');
                    const optionIndex = properties[idx].options.findIndex(o => o.key === metadata.lookup_enableSSL);
                    let newControlSet_sns = [];
                    if (optionIndex !== -1 && metadata.lookup_enableSSL) {
                        newControlSet_sns = properties[idx].options[optionIndex]['controlSet'];
                        properties.splice(idx, 0, ...newControlSet_sns);
                    }
                }
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'userName': element.value = metadata.userName; break;
                case 'password': element.value = metadata.password; break;
                case 'databaseName': element.value = metadata.databaseName; break;
                case 'tableName': element.value = metadata.tableName; break;
                case 'masterTableQuery': element.value = metadata.masterTableQuery; break;
                case 'refreshRate': element.value = Number(metadata.refreshRate); break;
                case 'query': element.value = metadata.query; break;
                case 'driver': element.value = metadata.driver; break;
                case 'snowflakeWareHouse': element.value = metadata.snowflakeWareHouse; break;
                case 'snowflakeSchema': element.value = metadata.snowflakeSchema; break;
                case 'snowflakeRole': element.value = metadata.snowflakeRole; break;
                case 'additionalParams': element.value = metadata.additionalParams; break;
                case 'connectionType': element.value = metadata.connectionType; break;
                case 'conditions': element.value = metadata.conditions; break;
                case 'lookup_enableSSL': element.value = metadata.lookup_enableSSL; break;
                case 'lookup_certificateFolder': element.value = metadata.lookup_certificateFolder; break;
                case 'selectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedCols')[0], metadata, 'selectedCols'); break;
            }
        });
        properties[properties.length] = {
            'isTempControlDriver': true,
            'data': newControlSetDR,
            'order': properties.length,
        }
        return properties;
    }

    private esWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata?.host ? metadata.host : metadata.esNode['0'].host; break;
                case 'port': element.value = metadata?.port ? metadata.port : metadata.esNode['0'].port; break;
                case 'esIndexId': element.value = metadata.esIndexId; break;
                case 'esResourceType': element.value = metadata.esResourceType; break;
                case 'mappingId': element.value = metadata.mappingId; break;
                case 'saveMode': element.value = metadata.saveMode; break;
                case 'esWriterUser': element.value = metadata.esWriterUser; break;
                case 'esWriterPassword': element.value = metadata.esWriterPassword; break;
                case 'esWriterSchema': element.value = metadata.esWriterSchema; break;
                case 'esWriterSchemaFileName': element.value = metadata.esWriterSchemaFileName; break;
                case 'selectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedCols')[0], metadata, 'selectedCols'); break;
            }
        });
        return properties;
    }

    private videoWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        const authentication = (metadata.authWithFile) ? 'authWithFile' : 'username/password';
        let idx = properties.findIndex((prop) => prop.key === 'authentication');
        let optionIndex = properties[idx].options.findIndex(o => o.key === authentication);
        const newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'channel': element.value = metadata.channel; break;
                case 'port': element.value = metadata.port; break;
                case 'writerPath': element.value = metadata.writerPath; break;
                case 'authentication': element.value = authentication; break;
                // Username / Password
                case 'userName': element.value = metadata.userName; break;
                case 'password': element.value = metadata.password; break;
                case 'pemFileName': element.value = metadata.pemFileName; break;
                case 'fileName': element.value = metadata.fileName; break;
                case 'partitionTime':
                    element.disabled = (metadata.channel === 'media_file') ? true : false;
                    element.value = metadata.partitionTime;
                    break;
                // authWithFile
                case 'privateKey': element.value = metadata.privateKey; break;
                case 'fps': element.value = metadata.fps; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private jdbcReader(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        let newControlSetPC = [];
        let newControlSetDR = [];
        if (metadata.createPartition) {
            const idx = properties.findIndex((prop) => prop.key === 'createPartition');
            const optionIndex = properties[idx].options.findIndex(o => o.key === metadata.createPartition); //createPartition is true
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
            if (metadata.partitionBy === 'Index') {
                const optionIndexPC = newControlSet[0].options.findIndex(k => k.key === 'Index');
                newControlSetPC = newControlSet[0].options[optionIndexPC]['controlSet'];
                properties.splice(idx, 0, ...newControlSetPC);
            }
        }
        if (metadata.driver) {
            const idx2 = properties.findIndex((prop) => prop.key === 'driver');
            const optionIndex2 = properties[idx2].options.findIndex(o => o.key === metadata.driver);
            newControlSetDR = properties[idx2].options[optionIndex2]['controlSet'];
            const isTemDriver = properties.findIndex(p => p.isTempControlDriver);
            if (newControlSetDR && isTemDriver == -1) {
                properties.splice(idx2, 0, ...newControlSetDR);
                if (metadata.enableSSL) {
                    const idx = properties.findIndex((prop) => prop.key === 'enableSSL');
                    const optionIndex = properties[idx].options.findIndex(o => o.key === metadata.enableSSL);
                    let newControlSet_sns = [];
                    if (optionIndex !== -1 && metadata.enableSSL) {
                        newControlSet_sns = properties[idx].options[optionIndex]['controlSet'];
                        properties.splice(idx, 0, ...newControlSet_sns);
                    }
                }
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'userName': element.value = metadata.userName; break;
                case 'password': element.value = metadata.password; break;
                case 'databaseName': element.value = metadata.databaseName; break;
                case 'tableName': element.value = metadata.tableName; break;
                case 'query': element.value = metadata.query; break;
                case 'driver': element.value = metadata.driver; break;
                case 'snowflakeWareHouse': element.value = metadata.snowflakeWareHouse; break;
                case 'snowflakeSchema': element.value = metadata.snowflakeSchema; break;
                case 'snowflakeRole': element.value = metadata.snowflakeRole; break;
                case 'limit': element.value = metadata.limit; break;
                case 'createPartition': element.value = metadata.createPartition; break;
                case 'partitionBy': element.value = metadata.partitionBy; break;
                case 'partitionColumn': element.value = metadata.partitionColumn; break;
                case 'fetchSize': element.value = metadata.fetchSize; break;
                case 'enableSSL': element.value = metadata.enableSSL; break;
                case 'certificateFolder': element.value = metadata.certificateFolder; break;
                case 'executeOnServer': element.value = metadata.executeOnServer; break;
                case 'selectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedCols')[0], metadata, 'selectedCols'); break;
            }
        });
        if (metadata.createPartition) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
            if (metadata.partitionBy === 'Index') {
                properties[properties.length] = {
                    'isTempControl1': true,
                    'data': newControlSetPC,
                    'order': properties.length,
                };
            }
        }
        if (metadata.driver) {
            properties[properties.length] = {
                'isTempControlDriver': true,
                'data': newControlSetDR,
                'order': properties.length,
            };
        }
        return properties;
    }

    private jdbcWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet1 = [];
        let newControlSetDR = [];
        if (metadata.saveMode === 'Upsert') {
            const idx1 = properties.findIndex((prop) => prop.key === 'saveMode');
            const optionIndex1 = properties[idx1].options.findIndex(o => o.key === 'Upsert');
            newControlSet1 = properties[idx1].options[optionIndex1]['controlSet'];
            properties.splice(idx1, 0, ...newControlSet1);
        }
        if (metadata.driver) {
            const idx2 = properties.findIndex((prop) => prop.key === 'driver');
            const optionIndex2 = properties[idx2].options.findIndex(o => o.key === metadata.driver);
            newControlSetDR = properties[idx2].options[optionIndex2]['controlSet'];
            const isTemDriver = properties.findIndex(p => p.isTempControlDriver);
            if (newControlSetDR && isTemDriver == -1) {
                properties.splice(idx2, 0, ...newControlSetDR);
                if (metadata.jdbcWriterEnableSSL) {
                    const idx = properties.findIndex((prop) => prop.key === 'jdbcWriterEnableSSL');
                    const optionIndex = properties[idx].options.findIndex(o => o.key === metadata.jdbcWriterEnableSSL);
                    let newControlSet_sns = [];
                    if (optionIndex !== -1 && metadata.jdbcWriterEnableSSL) {
                        newControlSet_sns = properties[idx].options[optionIndex]['controlSet'];
                        properties.splice(idx, 0, ...newControlSet_sns);
                    }
                }
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'userName': element.value = metadata.userName; break;
                case 'password': element.value = metadata.password; break;
                case 'databaseName': element.value = metadata.databaseName; break;
                case 'tableName': element.value = metadata.tableName; break;
                case 'driver': element.value = metadata.driver; break;
                case 'snowflakeWareHouse': element.value = metadata.snowflakeWareHouse; break;
                case 'snowflakeSchema': element.value = metadata.snowflakeSchema; break;
                case 'snowflakeRole': element.value = metadata.snowflakeRole; break;
                case 'saveMode': element.value = metadata.saveMode; break;
                case 'jdbcWriterSchema': element.value = metadata.jdbcWriterSchema; break;
                case 'jdbcWriterSchemaFileName': element.value = metadata.jdbcWriterSchemaFileName; break;
                case 'jdbcWriterEnableSSL': element.value = metadata.jdbcWriterEnableSSL; break;
                case 'jdbcWriterCertificateFolder': element.value = metadata.jdbcWriterCertificateFolder; break;
                case 'compositeKey': element.value = metadata.compositeKey; break;
                case 'sortColumn': element.value = metadata.sortColumn; break;
                case 'ddlQuery': element.value = metadata.ddlQuery; break;
                case 'selectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedCols')[0], metadata, 'selectedCols'); break;
            }
        });
        if (metadata.saveMode === 'Upsert') {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        if (metadata.driver) {
            properties[properties.length] = {
                'isTempControlDriver': true,
                'data': newControlSetDR,
                'order': properties.length,
            };
        }
        return properties;
    }

    private mongoDBWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        let newControlSet1 = [];
        if (metadata.saveMode === 'upsert') {
            let idx1 = properties.findIndex((prop) => prop.key === 'saveMode');
            let optionIndex1 = properties[idx1].options.findIndex(o => o.key === 'upsert');
            newControlSet1 = properties[idx1].options[optionIndex1]['controlSet'];
            properties.splice(idx1, 0, ...newControlSet1);
        }
        let idx = properties.findIndex((prop) => prop.key === 'connectionType');
        let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.connectionType);
        newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);
        if (metadata.mongoWriterEnableSSL) {
            idx = properties.findIndex((prop) => prop.key === 'mongoWriterEnableSSL');
            optionIndex = properties[idx].options.findIndex(o => o.key === metadata.mongoWriterEnableSSL);
            let newControlSet_sns = [];
            if (optionIndex !== -1 && metadata.mongoWriterEnableSSL) {
                newControlSet_sns = properties[idx].options[optionIndex]['controlSet'];
                properties.splice(idx, 0, ...newControlSet_sns);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'connectionType': element.value = metadata.connectionType; break;
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'userName': element.value = metadata.userName; break;
                case 'password': element.value = metadata.password; break;
                case 'databaseName': element.value = metadata.databaseName; break;
                case 'collectionName': element.value = metadata.collectionName; break;
                case 'saveMode': element.value = metadata.saveMode; break;
                case 'params': element.value = metadata.params; break;
                case 'mongoWriterConnectionString': element.value = metadata.mongoWriterConnectionString; break;
                case 'mongodbWriterSchema': element.value = metadata.mongodbWriterSchema; break;
                case 'mongodbWriterSchemaFileName': element.value = metadata.mongodbWriterSchemaFileName; break;
                case 'compositeKey': element.value = metadata.compositeKey; break;
                case 'mongoWriterEnableSSL': element.value = metadata.mongoWriterEnableSSL; break;
                case 'mongoCertificateFolder': element.value = metadata.mongoCertificateFolder; break;
                case 'selectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedCols')[0], metadata, 'selectedCols'); break;
            }
        });
        if (metadata.saveMode === 'upsert') {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private cassandraReader(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'keyspace': element.value = metadata.keyspace; break;
                case 'table': element.value = metadata.table; break;
                case 'cluster': element.value = metadata.cluster; break;
                case 'username': element.value = metadata.username; break;
                case 'password': element.value = metadata.password; break;
                case 'compressionMethod': element.value = metadata.compressionMethod; break;
                case 'consistency': element.value = metadata.consistency; break;
                case 'maxFetchSize': element.value = metadata.maxFetchSize; break;
                case 'query': element.value = metadata.query; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
            }
        });
        return properties;
    }

    private cassandraWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'keyspace': element.value = metadata.keyspace; break;
                case 'table': element.value = metadata.table; break;
                case 'cluster': element.value = metadata.cluster; break;
                case 'username': element.value = metadata.username; break;
                case 'password': element.value = metadata.password; break;
                case 'compressionMethod': element.value = metadata.compressionMethod; break;
                case 'consistency': element.value = metadata.consistency; break;
                case 'noOfRowsPerBatch': element.value = metadata.noOfRowsPerBatch; break;
                case 'saveMode': element.value = metadata.saveMode; break;
                case 'uuidColumnName': element.value = metadata.uuidColumnName; break;
                case 'selectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedCols')[0], metadata, 'selectedCols'); break;
                case 'partitionColumns': {
                    const partitionCol = [];
                    metadata.partitionColumns.forEach(pc => {
                        if (typeof (metadata.partitionColumns[0]) === 'object') {
                            partitionCol.push(pc);
                        } else {
                            partitionCol.push({ name: pc })
                        }
                    });
                    metadata.partitionColumns = partitionCol;
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'partitionColumns')[0], metadata, 'partitionColumns');
                    break;
                }
            }
        });
        return properties;
    }

    private sftpReader(properties, obj) {
        const metadata = obj.componentMetaData;
        const authentication = (metadata.authWithFile) ? 'authWithFile' : 'username/password';
        const idx = properties.findIndex((prop) => prop.key === 'authentication');
        const optionIndex = properties[idx].options.findIndex(o => o.key === authentication);
        const newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'channel': element.value = metadata.channel; break;
                case 'port': element.value = metadata.port; break;
                case 'readerPath': element.value = metadata.readerPath; break;
                case 'selectedCols': element = this.setIterableProperties(properties[properties.findIndex(prop => prop.key === 'selectedCols')], metadata, 'selectedCols'); break;
                case 'authentication': element.value = authentication; break;
                // Username / Password
                case 'userName': element.value = metadata.userName; break;
                case 'dynamicHeader': element.value = metadata.dynamicHeader; break;
                case 'password': element.value = metadata.password; break;
                case 'pemFileName': element.value = metadata.pemFileName; break;
                // authWithFile
                case 'privateKey': element.value = metadata.privateKey; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }


    private videoStreamConsumer(properties, obj) {
        const metadata = obj.componentMetaData;
        const authentication = (metadata.authWithFile) ? 'authWithFile' : 'username/password';
        const idx = properties.findIndex((prop) => prop.key === 'authentication');
        const optionIndex = properties[idx].options.findIndex(o => o.key === authentication);
        const newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'channel': element.value = metadata.channel; break;
                case 'port': element.value = metadata.port; break;
                case 'readerPath': element.value = metadata.readerPath; break;
                case 'authentication': element.value = authentication; break;
                // Username / Password
                case 'userName': element.value = metadata.userName; break;
                case 'resolution': element.value = metadata.resolution; break;
                case 'password': element.value = metadata.password; break;
                case 'pemFileName': element.value = metadata.pemFileName; break;
                // authWithFile
                case 'privateKey': element.value = metadata.privateKey; break;
                case 'fps': element.value = metadata.fps; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private sftpStreamReader(properties, obj) {
        const metadata = obj.componentMetaData;
        const idx = properties.findIndex((prop) => prop.key === 'fileType');
        const fileKey = this.fileTypes.find(key => key in metadata.fileType);
        const optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
        let newControlSet = [];
        if (optionIndex !== -1) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        const headerIdx = properties.findIndex(p => p.key === 'header')
        if (headerIdx > -1 && !properties[headerIdx].value) {
            const headerOptionIndex = properties[headerIdx].options.findIndex(o => o.key === properties[headerIdx].value)
            const headerControlSet = properties[headerIdx].options[headerOptionIndex]['controlSet'];
            properties.splice(headerIdx, 0, ...headerControlSet);
        }
        const authentication = (metadata.authWithFile) ? 'authWithFile' : 'username/password';
        const idx1 = properties.findIndex((prop) => prop.key === 'authentication_sftp');
        const optionIndex1 = properties[idx1].options.findIndex(o => o.key === authentication);
        const newControlSet1 = properties[idx1].options[optionIndex1]['controlSet'];
        properties.splice(idx1, 0, ...newControlSet1);
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'channel': element.value = metadata.channel; break;
                case 'fileMetadataTopic': element.value = metadata.fileMetadataTopic; break;
                case 'port': element.value = metadata.port; break;
                case 'readerPath': element.value = metadata.readerPath; break;
                case 'selectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedCols')[0], metadata, 'selectedCols'); break;
                // Username / Password
                case 'userName': element.value = metadata.userName; break;
                case 'addFileName': element.value = metadata.addFileName; break;
                case 'password': element.value = metadata.password; break;
                case 'authentication_sftp': element.value = authentication; break;
                case 'pemFileName': element.value = metadata.pemFileName; break;
                case 'privateKey': element.value = metadata.privateKey; break; // authWithFile
                case 'fileType': element.value = fileKey; break;
                // CSV
                case 'header': element.value = metadata.fileType.header; break;
                case 'customHeader': element.value = metadata.fileType.customHeader; break;
                case 'delimiter': element.value = metadata.fileType.delimiter; break;
                case 'inferSchema': element.value = metadata.fileType.inferSchema; break;
                case 'separator': element.value = metadata.separator; break;
                // case 'multiline': element.value = metadata.fileType.multiline; break;
                // JSON
                case 'fileTypeXML': element.value = metadata.fileType.fileTypeXML; break;
                case 'joinRowTags': element.value = metadata.fileType.joinRowTags; break;
                case 'compression': element.value = metadata.fileType.compression; break;
                case 'rootTag': element.value = metadata.fileType.rootTag; break;
                case 'rowTags': element.value = metadata.fileType.rowTags; break;
                case 'path': element.value = metadata.fileType.path; break;
                case 'multiline': element.value = (metadata.fileType.multiline === 'true' ? true : false); break;
                case 'charset': element.value = metadata.fileType.charset; break;
            }
        });
        const headerIndex = properties.findIndex(p => p.key === 'header')
        if (headerIndex > -1 && properties[headerIndex].value) {
            const customHeaderIdx = properties.findIndex(p => p.key === 'customHeader');
            if (customHeaderIdx > -1) {
                properties.splice(customHeaderIdx, 1);
            }
        }
        if (optionIndex !== -1) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        if (optionIndex1 !== -1) {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        return properties;
    }

    private opcUaConsumer(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'url': element.value = metadata.url; break;
                case 'securityPolicy': element.value = metadata.securityPolicy; break;
                case 'messageSecurityMode': element.value = metadata.messageSecurityMode; break;
                case 'certificate': element.value = metadata.certificate; break;
                case 'certificateFilename': element.value = metadata.certificateFilename; break;
                case 'privateKey': element.value = metadata.privateKey; break;
                case 'privateKeyFilename': element.value = metadata.privateKeyFilename; break;
                case 'sourceNode': element.value = metadata.sourceNode; break;
                case 'eventNode': element.value = metadata.eventNode; break;
            }
        });
        return properties;
    }

    private mqttConsumer(properties, obj) {
        const metadata = obj.componentMetaData;
        const authentication = (metadata.authWithFile) ? 'authWithFile' : 'username/password';
        const idx = properties.findIndex((prop) => prop.key === 'authentication');
        const optionIndex = properties[idx].options.findIndex(o => o.key === authentication);
        const newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);

        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'qos': element.value = metadata.qos; break;
                case 'authentication': element.value = authentication; break;
                // Username / Password
                case 'userName': element.value = metadata.userName; break;
                case 'password': element.value = metadata.password; break;
                case 'fileName': element.value = metadata.fileName; break;
                case 'mqtt_topic': element.value = metadata.mqtt_topic; break;
                // authWithFile
                case 'privateKey': element.value = metadata.privateKey; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private sftpMonitor(properties, obj) {
        const metadata = obj.componentMetaData;
        const authentication = (metadata.authWithFile) ? 'authWithFile' : 'username/password';
        const idx = properties.findIndex((prop) => prop.key === 'authentication');
        const optionIndex = properties[idx].options.findIndex(o => o.key === authentication);
        const newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'directoryPath': element.value = metadata.directoryPath; break;
                case 'copyDirectoryPath': element.value = metadata.copyDirectoryPath; break;
                case 'channel': element.value = metadata.channel; break;
                case 'authentication': element.value = authentication; break;
                case 'pemFileName': element.value = metadata.pemFileName; break;
                case 'userName': element.value = metadata.userName; break; // Username / Password
                case 'password': element.value = metadata.password; break;
                case 'privateKey': element.value = metadata.privateKey; break; // authWithFile
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private replaceText(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'columns': element = this.setIterableProperties(properties[0], metadata, 'columns'); break;
            }
        });
        return properties;
    }

    private hdfsReader(properties, obj) {
        const metadata = obj.componentMetaData;
        const idx = properties.findIndex((prop) => prop.key === 'fileFormat');
        const fileKey = this.fileTypes.find(key => key in metadata.fileFormat);
        const optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
        let newControlSet = [];
        if (optionIndex !== -1) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        const headerIdx = properties.findIndex(p => p.key === 'header')
        if (headerIdx > -1 && !metadata.fileFormat.header) {
            const headerOptionIndex = properties[headerIdx].options.findIndex(o => o.key === properties[headerIdx].value)
            const headerControlSet = properties[headerIdx].options[headerOptionIndex]['controlSet'];
            properties.splice(headerIdx, 0, ...headerControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'table': element.value = metadata.table; break;
                case 'zone': element.value = metadata.zone; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
                case 'partitionColumns':
                    let pcObject = [];
                    metadata.partitionColumns.forEach(pc => {
                        if (typeof (metadata.partitionColumns[0]) === 'object') {
                            pcObject.push(pc);
                        } else {
                            pcObject.push({ name: pc })
                        }
                    });
                    metadata.partitionColumns = pcObject;
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'partitionColumns')[0], metadata, 'partitionColumns'); break;
                case 'fileFormat': element.value = fileKey; break;
                // CSV
                case 'header': element.value = metadata.fileFormat.header; break;
                case 'separator': element.value = metadata.separator; break;
                case 'inferSchema': element.value = metadata.fileFormat.inferSchema; break;
                case 'customHeader': element.value = metadata.fileFormat.customHeader; break;
                // JSON
                case 'multiline': element.value = (metadata.fileFormat.multiline === 'true' ? true : false); break;
                case 'charset': element.value = metadata.fileFormat.charset; break;
                // AVRO
                case 'compressionCodec': element.value = metadata.fileFormat.compressionCodec; break;
                case 'compressionLevel': element.value = metadata.fileFormat.compressionLevel;
                    if (metadata.fileFormat.compressionCodec === 'deflate') {
                        let fileTypeProperty = properties.filter(prp => prp.key === 'fileFormat')[0];
                        const avroIndex = fileTypeProperty.options.findIndex(p => p.key === 'dataTypeAvro');
                        let codecPropertyIndex = fileTypeProperty.options[avroIndex].controlSet.findIndex(ctrl => ctrl.key === 'compressionCodec');
                        element.options = fileTypeProperty.options[avroIndex].controlSet[codecPropertyIndex]['events']['onChange']['dataConfig']['deflate']['values'];
                        element.disabled = false;
                    } else {
                        element.options = [];
                        element.disabled = true;
                    }
                    break;
                //XML
                case 'fileTypeXML': element.value = metadata.fileFormat.fileTypeXML; break;
                case 'joinRowTags': element.value = metadata.fileFormat.joinRowTags; break;
                case 'compression': element.value = metadata.fileFormat.compression; break;
                case 'rootTag': element.value = metadata.fileFormat.rootTag; break;
                case 'rowTags': element.value = metadata.fileFormat.rowTags; break;
                // ALL CASE PATH NEEDED
                case 'path': element.value = metadata.fileFormat.path; break;
                case 'query': element.value = metadata.query; break;
                case 'limit': element.value = metadata.limit; break;
                // ORC
                case 'pushdown': element.value = metadata.fileFormat.pushdown; break;
            }
        });
        if (optionIndex !== -1) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties;
    }

    private hdfsWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'table': element.value = metadata.table; break;
                case 'zone': element.value = metadata.zone; break;
                case 'hdfsWriterSchema': element.value = metadata.hdfsWriterSchema; break;
                case 'hdfsWriterSchemaFileName': element.value = metadata.hdfsWriterSchemaFileName; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
                case 'partitionColumns':
                    let pcObject = [];
                    metadata.partitionColumns.forEach(pc => {
                        if (typeof (metadata.partitionColumns[0]) === 'object') {
                            pcObject.push(pc);
                        } else {
                            pcObject.push({ name: pc })
                        }
                    });
                    metadata.partitionColumns = pcObject;
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'partitionColumns')[0], metadata, 'partitionColumns'); break;
                case 'format': element.value = metadata.format; break;
                case 'saveMode': element.value = metadata.saveMode; break;
            }
        });
        return properties;
    }

    private datalakeReader(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet1 = [];
        let newControlSet2 = [];
        let newControlSet3 = [];
        const hudiTableIndex = properties.findIndex((prop) => prop.key === 'hudiTableWriteType');
        if (hudiTableIndex > -1 && properties[hudiTableIndex] && properties[hudiTableIndex].isContainsNestedControl) {
            const ind = properties[hudiTableIndex].options.findIndex(p => p.key === metadata.hudiTableWriteType);
            newControlSet1 = properties[hudiTableIndex].options[ind]['controlSet'];
            properties.splice(0, 0, ...newControlSet1);
        }
        const hudiQueryIndex = properties.findIndex((prop) => prop.key === 'hudiQueryType');
        if (hudiQueryIndex > -1 && properties[hudiQueryIndex] && properties[hudiQueryIndex].isContainsNestedControl) {
            const ind = properties[hudiQueryIndex].options.findIndex(p => p.key === metadata.hudiQueryType);
            newControlSet2 = properties[hudiQueryIndex].options[ind]['controlSet'];
            properties.splice(0, 0, ...newControlSet2);
        }
        const enableIndex = properties.findIndex((e) => e.key === 'enableTimeTravel')
        if (metadata.enableTimeTravel) {
            newControlSet3 = properties[enableIndex].options[1]['controlSet'];
            properties.splice(0, 0, ...newControlSet3);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'table': element.value = metadata.table; break;
                case 'hudiQueryType': element.value = metadata.hudiQueryType; break;
                case 'schema': element.value = metadata.schema; break;
                case 'query': element.value = metadata.query; break;
                case 'limit': element.value = metadata.limit; break;
                case 'enableHiveSync': element.value = metadata.enableHiveSync; break;
                case 'startCommitTime': element.value = metadata.startCommitTime; break;
                case 'endCommitTime': element.value = metadata.endCommitTime; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
                case 'partitionColumns':
                    let pcObject = [];
                    metadata.partitionColumns.forEach(pc => {
                        if (typeof (metadata.partitionColumns[0]) === 'object') {
                            pcObject.push(pc);
                        } else {
                            pcObject.push({ name: pc })
                        }
                    });
                    metadata.partitionColumns = pcObject;
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'partitionColumns')[0], metadata, 'partitionColumns'); break;
                case 'enableTimeTravel': element.value = metadata.enableTimeTravel; break;
                case 'timeTravelInstant': element.value = metadata.timeTravelInstant; break;
                case 'hudiTableWriteType': element.value = metadata.hudiTableWriteType; break;
                case 'dbName': element.value = metadata.dbName; break;
            }
        });
        if (metadata.hudiTableWriteType) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        if (metadata.hudiQueryType) {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet2,
                'order': properties.length,
            };
        }
        if (metadata.enableTimeTravel) {
            properties[properties.length] = {
                'isTempControl2': true,
                'data': newControlSet3,
                'order': properties.length,
            };
        }
        return properties;
    }

    private sandBoxReader(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet1 = [];
        let newControlSet2 = [];
        let fileKey
        // if (metadata.sandboxReaderStorageType === 's3') {
        //     let ind = properties[0].options.findIndex(p => p.key === metadata.sandboxReaderStorageType);
        //     newControlSet1 = properties[0].options[ind]['controlSet'];
        //     properties.splice(0, 0, ...newControlSet1);
        // }
        const storageIdx = properties.findIndex((prop) => prop.key === 'sandboxReaderStorageType');
        if (storageIdx > -1 && properties[storageIdx] && properties[storageIdx].isContainsNestedControl) {
            const ind = properties[storageIdx].options.findIndex(p => p.key === metadata.sandboxReaderStorageType);
            newControlSet1 = properties[storageIdx].options[ind]['controlSet'];
            properties.splice(0, 0, ...newControlSet1);
        }
        const idx = properties.findIndex((prop) => prop.key === 'sandboxReaderFileFormat');
        if (idx > -1) {
            fileKey = this.fileTypes.find(key => key in metadata.sandboxReaderFileFormat);
            const optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
            if (optionIndex !== -1) {
                newControlSet2 = properties[idx].options[optionIndex]['controlSet'];
                if (newControlSet2) {
                    properties.splice(idx, 0, ...newControlSet2);
                }
            }
        }
        const headerIdx = properties.findIndex(p => p.key === 'header')
        if (headerIdx > -1 && !metadata.sandboxReaderFileFormat.header) {
            const headerOptionIndex = properties[headerIdx]?.options?.findIndex(o => o.key === properties[headerIdx]?.value)
            if (headerOptionIndex > -1) {
                const headerControlSet = properties[headerIdx].options[headerOptionIndex]['controlSet'];
                properties.splice(headerIdx, 0, ...headerControlSet);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'sandboxReaderStorageType': element.value = metadata.sandboxReaderStorageType; break;
                case 'sandboxReaderS3BucketName': element.value = metadata.sandboxReaderS3BucketName; break;
                case 'sandboxReaderZone': element.value = metadata.sandboxReaderZone; break;
                case 'sandboxReaderId': element.value = metadata.sandboxReaderId; break;
                case 'sandboxReaderTable': element.value = metadata.sandboxReaderTable; break;
                case 'sandboxReaderNetworkPath': element.value = metadata.sandboxReaderNetworkPath; break;
                case 'sandboxReaderS3AccessKey': element.value = metadata.sandboxReaderS3AccessKey; break;
                case 'sandboxReaderS3SecretKey': element.value = metadata.sandboxReaderS3SecretKey; break;
                case 'sandboxReaderSelectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'sandboxReaderSelectedCols')[0], metadata, 'sandboxReaderSelectedCols'); break;
                case 'sandboxReaderPartitionColumns':
                    let pcObject = [];
                    metadata.sandboxReaderPartitionColumns.forEach(pc => {
                        if (typeof (metadata.sandboxReaderPartitionColumns[0]) === 'object') {
                            pcObject.push(pc);
                        } else {
                            pcObject.push({ name: pc })
                        }
                    });
                    metadata.sandboxReaderPartitionColumns = pcObject;
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'sandboxReaderPartitionColumns')[0], metadata, 'sandboxReaderPartitionColumns'); break;
                case 'sandboxReaderQuery': element.value = metadata.sandboxReaderQuery; break;
                case 'sandboxReaderLimit': element.value = metadata.sandboxReaderLimit; break;
                case 'sandboxReaderFileFormat': element.value = fileKey; break;
                // CSV
                case 'sandboxReaderSeparator': element.value = metadata.sandboxReaderSeparator; break;
                case 'header': element.value = metadata.sandboxReaderFileFormat.header; break;
                case 'customHeader': element.value = metadata.sandboxReaderFileFormat.customHeader; break;
                case 'inferSchema': element.value = metadata.sandboxReaderFileFormat.inferSchema; break;
                //Excel
                case 'sheetName': element.value = metadata.sandboxReaderFileFormat.sheetName; break;
                // JSON
                case 'multiline': element.value = (metadata.sandboxReaderFileFormat.multiline === 'true' ? true : false); break;
                case 'charset': element.value = metadata.sandboxReaderFileFormat.charset; break;
                // AVRO
                case 'compressionCodec': element.value = metadata.sandboxReaderFileFormat.compressionCodec;
                    break;
                case 'compressionLevel': element.value = metadata.sandboxReaderFileFormat.compressionLevel;
                    if (metadata.sandboxReaderFileFormat.compressionCodec === 'deflate') {
                        let fileTypeProperty = properties.filter(prp => prp.key === 'sandboxReaderFileFormat')[0];
                        const avroIndex = fileTypeProperty.options.findIndex(p => p.key === 'dataTypeAvro');
                        let codecPropertyIndex = fileTypeProperty.options[avroIndex].controlSet.findIndex(ctrl => ctrl.key === 'compressionCodec');
                        element.options = fileTypeProperty.options[avroIndex].controlSet[codecPropertyIndex]['events']['onChange']['dataConfig']['deflate']['values'];
                        element.disabled = false;
                    } else {
                        element.options = [];
                        element.disabled = true;
                    }
                    break;
                case 'fileTypeXML': element.value = metadata.sandboxReaderFileFormat.fileTypeXML; break;
                case 'joinRowTags': element.value = metadata.sandboxReaderFileFormat.joinRowTags; break;
                case 'compression': element.value = metadata.sandboxReaderFileFormat.compression; break;
                case 'rootTag': element.value = metadata.sandboxReaderFileFormat.rootTag; break;
                case 'rowTags': element.value = metadata.sandboxReaderFileFormat.rowTags; break;
                // ALL CASE PATH NEEDED
                case 'path': element.value = metadata.sandboxReaderFileFormat.path; break;
                // ORC
                case 'pushdown': element.value = metadata.sandboxReaderFileFormat.pushdown; break;
            }
        });
        if (metadata.sandboxReaderStorageType) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        if (metadata.sandboxReaderFileFormat) {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet2,
                'order': properties.length,
            };
        }
        return properties;
    }

    private deltaReader(properties, obj) {
        const metadata = obj.componentMetaData;
        let idx = properties.findIndex((prop) => prop.key === 'readLocationType');
        const fileKey = metadata.readLocationType;
        let optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
        let newControlSet = [];
        if (optionIndex !== -1) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            if (newControlSet) {
                properties.splice(idx, 0, ...newControlSet);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'readLocationType': element.value = metadata.readLocationType; break;
                case 'enableReadDeletionVector': element.value = metadata.enableReadDeletionVector; break;
                case 'readFromTimestamp': element.value = metadata.readFromTimestamp; break;
                case 'readFromChangeVersion': element.value = metadata.readFromChangeVersion; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
                case 'partitionColumns':
                    let pcObject = [];
                    metadata.partitionColumns.forEach(pc => {
                        if (typeof (metadata.partitionColumns[0]) === 'object') {
                            pcObject.push(pc);
                        } else {
                            pcObject.push({ name: pc })
                        }
                    });
                    metadata.partitionColumns = pcObject;
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'partitionColumns')[0], metadata, 'partitionColumns'); break;
                // S3
               
                case 's3BucketName': element.value = metadata.readTypeS3.s3BucketName; break;
                case 's3AccessKey': element.value = metadata.readTypeS3.s3AccessKey; break;
                case 's3SecretKey': element.value = metadata.readTypeS3.s3SecretKey; break;
                case 'table': element.value = metadata.readTypeS3.table; break;
                case 'zone': element.value = metadata.readTypeS3.zone; break;
                // AZURE
               
                case 'accountName': element.value = metadata.readTypeAzure.accountName; break;
                case 'accountKey': element.value = metadata.readTypeAzure.accountKey; break;
                case 'readUsing': element.value = metadata.readTypeAzure.readUsing; break;
                case 'container': element.value = metadata.readTypeAzure.container; break;
                case 'blobName': element.value = metadata.readTypeAzure.blobName; break;
                case 'clientID': element.value = metadata.readTypeAzure.clientID; break;
                case 'tenantID': element.value = metadata.readTypeAzure.tenantID; break;

                // DataBricks
                case 'bearerToken': element.value = metadata.readTypeDatabricks.bearerToken; break;
                case 'endPoint': element.value = metadata.readTypeDatabricks.endPoint; break;
                case 'expirationTime': element.value = metadata.readTypeDatabricks.expirationTime; break;
                case 'endUrl': element.value = metadata.readTypeDatabricks.endUrl; break;
                case 'profileName': element.value = metadata.readTypeDatabricks.profileName; break;

                // All Cases Handled

                case 'limit': element.value = metadata.readTypeS3?.limit ?? metadata.readTypeDatabricks?.limit ?? metadata.readTypeAzure?.limit; break;
                case 'query': element.value = metadata.readTypeS3?.query ?? metadata.readTypeDatabricks?.query ?? metadata.readTypeAzure?.query; break;
            }
        });
        if (optionIndex !== -1) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties
    }

    private s3Reader(properties, obj) {
        const metadata = obj.componentMetaData;
        let idx = properties.findIndex((prop) => prop.key === 'fileFormat');
        const fileKey = this.fileTypes.find(key => key in metadata.fileFormat);
        let optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
        let newControlSet = [];
        if (optionIndex !== -1) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            if (newControlSet) {
                properties.splice(idx, 0, ...newControlSet);
            }
        }
        idx = properties.findIndex((prop) => prop.key === 'snsTrigger');
        optionIndex = properties[idx].options.findIndex(o => o.key === false);
        let newControlSet_sns = [];
        if (optionIndex !== -1) {
            newControlSet_sns = properties[idx].options[optionIndex]['controlSet'];
            for (let item of newControlSet_sns) {
                const idx = properties.findIndex(p => p.key === item.key);
                if (idx > -1) {
                    properties.splice(idx, 1)
                }
            }
            if (!metadata.snsTrigger) {
                properties.splice(idx, 0, ...newControlSet_sns);
            }
        }
        const headerIdx = properties.findIndex(p => p.key === 'header')
        if (headerIdx > -1 && !metadata.fileFormat.header) {
            const headerOptionIndex = properties[headerIdx].options.findIndex(o => o.key === properties[headerIdx].value)
            const headerControlSet = properties[headerIdx].options[headerOptionIndex]['controlSet'];
            properties.splice(headerIdx, 0, ...headerControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 's3BucketName': element.value = metadata.s3BucketName; break;
                case 'snsTrigger': element.value = metadata.snsTrigger; break;
                case 's3AccessKey': element.value = metadata.s3AccessKey; break;
                case 's3SecretKey': element.value = metadata.s3SecretKey; break;
                case 'table': element.value = metadata.table; break;
                case 'zone': element.value = metadata.zone; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
                case 'partitionColumns':
                    let pcObject = [];
                    metadata.partitionColumns.forEach(pc => {
                        if (typeof (metadata.partitionColumns[0]) === 'object') {
                            pcObject.push(pc);
                        } else {
                            pcObject.push({ name: pc })
                        }
                    });
                    metadata.partitionColumns = pcObject;
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'partitionColumns')[0], metadata, 'partitionColumns'); break;
                case 'fileFormat': element.value = fileKey; break;
                // CSV
                case 'header': element.value = metadata.fileFormat.header; break;
                case 'inferSchema': element.value = metadata.fileFormat.inferSchema; break;
                case 'delimiter': element.value = metadata.fileFormat.delimiter; break;
                case 'customHeader': element.value = metadata.fileFormat.customHeader; break;
                // JSON
                case 'multiline': element.value = (metadata.fileFormat.multiline === 'true' ? true : false); break;
                case 'charset': element.value = metadata.fileFormat.charset; break;
                // AVRO
                case 'compressionCodec': element.value = metadata.fileFormat.compressionCodec;
                    break;
                case 'compressionLevel': element.value = metadata.fileFormat.compressionLevel;
                    if (metadata.fileFormat.compressionCodec === 'deflate') {
                        let fileTypeProperty = properties.filter(prp => prp.key === 'fileFormat')[0];
                        const avroIndex = fileTypeProperty.options.findIndex(p => p.key === 'dataTypeAvro');
                        let codecPropertyIndex = fileTypeProperty.options[avroIndex].controlSet.findIndex(ctrl => ctrl.key === 'compressionCodec');
                        element.options = fileTypeProperty.options[avroIndex].controlSet[codecPropertyIndex]['events']['onChange']['dataConfig']['deflate']['values'];
                        element.disabled = false;
                    } else {
                        element.options = [];
                        element.disabled = true;
                    }
                    break;
                case 'fileTypeXML': element.value = metadata.fileFormat.fileTypeXML; break;
                case 'joinRowTags': element.value = metadata.fileFormat.joinRowTags; break;
                case 'compression': element.value = metadata.fileFormat.compression; break;
                case 'rootTag': element.value = metadata.fileFormat.rootTag; break;
                case 'rowTags': element.value = metadata.fileFormat.rowTags; break;
                // ALL CASE PATH NEEDED
                case 'path': element.value = metadata.fileFormat.path; break;
                case 'query': element.value = metadata.query; break;
                case 'limit': element.value = metadata.limit; break;
                // ORC
                case 'pushdown': element.value = metadata.fileFormat.pushdown; break;
            }
        });
        if (optionIndex !== -1) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties;
    }

    private athenaReader(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'athenaAccessKey': element.value = metadata.athenaAccessKey; break;
                case 'athenaSecretKey': element.value = metadata.athenaSecretKey; break;
                case 'athenaTableName': element.value = metadata.athenaTableName; break;
                case 'athenaDatabaseName': element.value = metadata.athenaDatabaseName; break;
                case 'zone': element.value = metadata.zone; break;
                case 'athenaQuery': element.value = metadata.athenaQuery; break;
                case 'dataSource': element.value = metadata.dataSource; break;
                case 'queryLocation': element.value = metadata.queryLocation; break;
                case 'workGroup': element.value = metadata.workGroup; break;
                case 'limit': element.value = metadata.limit; break;
            }
        });
        return properties;
    }

    private scheduler(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'schedulerName': element.value = metadata.schedulerName; break;
                case 'scheduleTime': element.value = metadata.scheduleTime; break;
                case 'payload': element.value = metadata.payload; break;
                case 'timezoneString': element.value = metadata.timezoneString; break;
            }
        });
        return properties;
    }

    private restAPIComponent(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        let newControlSet1 = [];
        if (metadata.authorization !== 'None') {
            const idx = properties.findIndex((prop) => prop.key === 'authorization');
            const optionIndex = properties[idx].options.findIndex(o => o.key === metadata.authorization);
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        if (metadata.body === 'raw') {
            const idx1 = properties.findIndex((prop) => prop.key === 'body');
            const optionIndex1 = properties[idx1].options.findIndex(o => o.key === metadata.body);
            newControlSet1 = properties[idx1].options[optionIndex1]['controlSet'];
            properties.splice(idx1, 0, ...newControlSet1);
        }
        else if (metadata.body === 'urlencoded' || metadata.body === 'form-data') {
            const idx1 = properties.findIndex((prop) => prop.key === 'body');
            const optionIndex1 = properties[idx1].options.findIndex(o => o.key === metadata.body);
            newControlSet1 = properties[idx1].options[optionIndex1]['controlSet'];
            properties.splice(idx1, 0, ...newControlSet1);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'source_name': element.value = metadata.source_name; break;
                case 'url': element.value = metadata.url; break;
                case 'request_type': element.value = metadata.request_type; break;
                case 'params':
                    if (metadata.params) {
                        element = this.setIterableProperties(properties.filter(prp => prp.key === 'params')[0], metadata, 'params');
                    } break;
                case 'header':
                    if (metadata.header) {
                        element = this.setIterableProperties(properties.filter(prp => prp.key === 'header')[0], metadata, 'header');
                    } break;
                case 'authorization': element.value = metadata.authorization; break;
                case 'username': element.value = metadata.username; break;
                case 'password': element.value = metadata.password; break;
                case 'apiKey': element.value = metadata.apiKey; break;
                case 'apiValue': element.value = metadata.apiValue; break;
                case 'addTo': element.value = metadata.addTo; break;
                case 'apiBearerToken': element.value = metadata.apiBearerToken; break;
                case 'body': element.value = metadata.body; break;
                case 'frequency': element.value = metadata.frequency; break;
                case 'delay': element.value = metadata.delay; break;
                case 'rawType': element.value = metadata.rawType; break;
                case 'raw_body': element.value = metadata.raw_body; break;
                case 'url_body': if (metadata.url_body) {
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'url_body')[0], metadata, 'url_body');
                } break;
            }
        });
        if (metadata.authorization) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        if (metadata.body === 'raw') {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        } else if (metadata.body === 'urlencoded' || metadata.body === 'form-data') {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        return properties;
    }

    private datalakeWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'schema': element.value = metadata.schema; break;
                case 'writerFileType': element.value = metadata.writerFileType; break;
                case 'writerSaveMode': element.value = metadata.writerSaveMode; break;
                case 'lakeWriterSchema': element.value = metadata.lakeWriterSchema; break;
                case 'lakeWriterSchemaFileName': element.value = metadata.lakeWriterSchemaFileName; break;
                case 'table': element.value = metadata.table; break;
                case 'dbName': element.value = metadata.dbName; break;
                case 'writerSelectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'writerSelectedCols')[0], metadata, 'writerSelectedCols'); break;
                case 'hudiWriteOperation': element.value = metadata.hudiWriteOperation; break;
                case 'hudiRecordKey': element.value = metadata.hudiRecordKey; break;
                case 'hudiPreCombineKey': element.value = metadata.hudiPreCombineKey; break;
                case 'hudiTableWriteType': element.value = metadata.hudiTableWriteType; break;
                case 'writerPartitionKey': {
                    const partitionCol = [];
                    metadata.writerPartitionKey.forEach(pc => {
                        if (typeof (metadata.writerPartitionKey[0]) === 'object') {
                            partitionCol.push(pc);
                        } else {
                            partitionCol.push({ name: pc })
                        }
                    });
                    metadata.writerPartitionKey = partitionCol;
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'writerPartitionKey')[0], metadata, 'writerPartitionKey');
                    break;
                }
            }
        });
        return properties
    }

    private s3Writer(properties, obj) {
        const metadata = obj.componentMetaData;
        let idx = properties.findIndex((prop) => prop.key === "writerFileType");
        let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.writerFileType);
        let newControlSet = [];
        if (optionIndex !== -1 && optionIndex !== 2 && optionIndex !== 3) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            if (newControlSet) {
                properties.splice(idx, 0, ...newControlSet);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 's3WriterBucketName': element.value = metadata.s3WriterBucketName; break;
                case 'writerS3AccessKey': element.value = metadata.writerS3AccessKey; break;
                case 'writerTable': element.value = metadata.writerTable; break;
                case 'writerS3SecretKey': element.value = metadata.writerS3SecretKey; break;
                case 'writerZone': element.value = metadata.writerZone; break;
                case 's3WriterSchema': element.value = metadata.s3WriterSchema; break;
                case 's3WriterSchemaFileName': element.value = metadata.s3WriterSchemaFileName; break;
                case 'writerSelectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'writerSelectedCols')[0], metadata, 'writerSelectedCols'); break;
                case 'writerFileType': element.value = metadata.writerFileType; break;
                case 'writerSaveMode': element.value = metadata.writerSaveMode; break;
                case 'writerPartitionKey': {
                    const partitionCol = [];
                    metadata.writerPartitionKey.forEach(pc => {
                        if (typeof (metadata.writerPartitionKey[0]) === 'object') {
                            partitionCol.push(pc);
                        } else {
                            partitionCol.push({ name: pc })
                        }
                    });
                    metadata.writerPartitionKey = partitionCol;
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'writerPartitionKey')[0], metadata, 'writerPartitionKey');
                    break;
                }
            }
        });
        if (optionIndex !== -1 && optionIndex !== 2 && optionIndex !== 3) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties;
    }

    private dataGenerator(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'dg_schema': element.value = metadata.dg_schema; break;
                case 'dgSchemaFileName': element.value = metadata.dgSchemaFileName; break;
                case 'dgSchemaFile': element.value = metadata.dgSchemaFile; break;
                case 'iterations': element.value = metadata.iterations ? Number(metadata.iterations) : metadata.iterations; break;
                case 'delay': element.value = metadata.delay ? Number(metadata.delay) : metadata.delay; break;
                case 'batchSize': element.value = metadata.batchSize ? Number(metadata.batchSize) : metadata.batchSize; break;
            }
        });
        return properties;
    }

    private storedProcedureRunner(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'userName': element.value = metadata.userName; break;
                case 'password': element.value = metadata.password; break;
                case 'databaseName': element.value = metadata.databaseName; break;
                case 'procedureName': element.value = metadata.procedureName; break;
                case 'getData': element.value = metadata.getData; break;
                case 'driver': element.value = metadata.driver; break;
                case 'inputParameter': element = this.setIterableProperties(properties.filter(prp => prp.key === 'inputParameter')[0], metadata, 'inputParameter'); break;
                case 'outputParameter': element = this.setIterableProperties(properties.filter(prp => prp.key === 'outputParameter')[0], metadata, 'outputParameter'); break;
            }
        });
        return properties;
    }

    private splitComponent(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'splitData': element = this.setIterableProperties(properties.filter(prp => prp.key === 'splitData')[0], metadata, 'splitData'); break;
                case 'keepOriginalColumn': element.value = metadata.keepOriginalColumn; break;
            }
        });
        return properties;
    }

    private aggregation(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'aggregations': element = this.setIterableProperties(properties.filter(prp => prp.key === 'aggregations')[0], metadata, 'aggregations'); break;
            }
        });
        return properties;
    }

    private queryComponent(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        if (metadata.queryType) {
            const idx = properties.findIndex((prop) => prop.key === 'queryType');
            const optionIndex1 = properties[idx].options.findIndex(o => o.key === metadata.queryType);
            if (properties[idx].options[optionIndex1] && properties[idx].options[optionIndex1].hasOwnProperty('controlSet')) {
                newControlSet = properties[idx].options[optionIndex1]['controlSet'];
                properties.splice(idx, 0, ...newControlSet);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'query': element.value = metadata.query; break;
                case 'tableName': element.value = metadata.tableName; break;
                case 'queryType': element.value = metadata.queryType; break;
                case 'schemaFileName': element.value = metadata.schemaFileName; break;
                case 'schema': element.value = metadata.schema; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
            }
        });
        if (metadata.queryType) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties;
    }

    private schemaValidation(properties, obj) {
        const metaData = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'mode': element.value = metaData.mode; break;
                case 'validation_fileName': element.value = metaData.validation_fileName; break;
                case 'validation_schema': element.value = metaData.validation_schema; break;
                case 'badRecordsEvent': element.value = metaData.badRecordsEvent; break;
            }
        });
        return properties;
    }

    private pandasQueryComponent(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'pd_query': element.value = metadata.pd_query; break;
                case 'tableName': element.value = metadata.tableName; break;
            }
        });
        return properties;
    }

    private awsSnsMonitor(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'accessKey': element.value = metadata.accessKey; break;
                case 'secretKey': element.value = metadata.secretKey; break;
                case 'region': element.value = metadata.region; break;
                case 'sqsUrl': element.value = metadata.sqsUrl; break;
            }
        });
        return properties;
    }

    private awsKinesis(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'accessKey': element.value = metadata.accessKey; break;
                case 'secretKey': element.value = metadata.secretKey; break;
                case 'region': element.value = metadata.region; break;
                case 'streamName': element.value = metadata.streamName; break;
            }
        });
        return properties;
    }

    private gcsMonitor(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'bucketName': element.value = metadata.bucketName; break;
                case 'directoryPath': element.value = metadata.directoryPath; break;
                case 'copyDirectoryPath': element.value = metadata.copyDirectoryPath; break;
                case 'copyBucketName': element.value = metadata.copyBucketName; break;
                case 'privateKey': element.value = metadata.privateKey; break;
                case 'pemFileName': element.value = metadata.pemFileName; break;
            }
        });
        return properties;
    }

    private gcsReader(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'bucketName': element.value = metadata.bucketName; break;
                case 'directoryPath': element.value = metadata.directoryPath; break;
                case 'privateKey': element.value = metadata.privateKey; break;
                case 'pemFileName': element.value = metadata.pemFileName; break;
            }
        });
        return properties;
    }

    private emailComponent(properties, obj) {
        let metadata = obj.componentMetaData;
        const idx = properties.findIndex((prop) => prop.key === 'attachment');
        const optionIndex = properties[idx].options.findIndex(o => o.key === metadata.attachment);
        let newControlSet = [];
        if (optionIndex !== -1 && metadata.attachment) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'emailSubject': element.value = metadata.emailSubject; break;
                case 'emailMessage': element.value = metadata.emailMessage; break;
                case 'attachmentName': element.value = metadata.attachmentName; break;
                case 'attachment': element.value = metadata.attachment; break;
                case 'emailReceivers': element.value = metadata.emailReceivers.slice(1, -1); break;
                case 'emailHost': element.value = metadata.emailHost; break;
                case 'enableTLS': element.value = metadata.enableTLS; break;
                case 'enableSSL': element.value = metadata.enableSSL; break;
                case 'emailUserName': element.value = metadata.emailUserName; break;
                case 'encryptnType': element.value = metadata.encryptnType; break;
                case 'emailPassword': element.value = metadata.emailPassword; break;
                case 'emailFrom': element.value = metadata.emailFrom; break;
                case 'emailPort': element.value = metadata.emailPort; break;
                case 'disableEmailSending': element.value = metadata.disableEmailSending; break;
                case 'emailInput': element = this.setIterableProperties(properties.filter(prp => prp.key === 'emailInput')[0], metadata, 'emailInput'); break;
            }
        });
        if (optionIndex !== -1 && metadata.attachment) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties;
    }

    private apiServerIngestion(properties, obj) {
        MetaFormService.getPropertiesObject(properties, obj);
        if (obj.componentInstanceId !== undefined) {
            properties.filter(prp => {
                if (prp.key === 'componentInstanceIdURL') {
                    if (window['base_url'] != undefined) {
                        prp.value = window['base_url'] + '/cxf/api/bizvizApiService';
                    } else {
                        prp.value = parent.window['base_url'] + '/api/bizvizApiService';
                    }

                    prp.hidden = false;
                }
                if (prp.key === 'payload') {
                    let payload = {
                        apiVersion: "1.0",
                        componentId: obj.componentInstanceId,
                        ingestionId: obj.componentMetaData.ingestionId,
                        ingestionSecret: obj.componentMetaData.ingestionSecret,
                        message: ""
                    }
                    prp.value = JSON.stringify(payload);
                    prp.hidden = false;
                }
                if (prp.controlType === 'button') {
                    prp.hidden = false;
                }
            })
        }
        return properties;
    }

    private apiServerIngestionPython(properties, obj) {
        const metadata = obj.componentMetaData;
        if (obj.componentInstanceId !== undefined) {
            properties.filter(prp => {
                if (prp.key === 'componentInstanceIdURL') {
                    let baseURL = parent.window['ingestion_pipeline_url'] ? parent.window['ingestion_pipeline_url'] :
                        (window['base_url'] ? window['base_url'] : parent.window['base_url']) || window.parent['appRootPath'] || window['appRootPath'];
                    baseURL = baseURL.includes('cxf') ? baseURL.substring(0, baseURL.indexOf('/cxf')) : baseURL;
                    prp.value = baseURL + (metadata.ingestionType === 'webhook' ? '/ingestion/webhook' : '/ingestion/dataIngestion');
                    prp.hidden = false;
                }
                if (prp.controlType === 'button') {
                    prp.hidden = false;
                }
            })
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'ingestionId': element.value = metadata.ingestionId; break;
                case 'ingestionSecret': element.value = metadata.ingestionSecret; break;
                case 'ingestionType': element.value = metadata.ingestionType; break;
            }
        });
        return properties;
    }

    private webhookListener(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'webhook_ingestionId': element.value = metadata.webhook_ingestionSecret; break;
                case 'webhook_ingestionSecret': element.value = metadata.webhook_ingestionSecret; break;
            }
        });
        return properties;
    }

    private websocketProducer(properties, obj) {
        const metadata = obj.componentMetaData;
        if (obj.gUid !== undefined) {
            properties.filter(prp => {
                if (prp.key === 'gUid') {
                    prp.value = obj.gUid;
                    prp.hidden = false;
                }
                if (prp.controlType === 'button') {
                    prp.hidden = false;
                }
            })
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'ws_ingestionId': element.value = metadata.ws_ingestionId; break;
                case 'ws_ingestionSecret': element.value = metadata.ws_ingestionSecret; break;
            }
        });
        return properties;
    }

    private websocketListener(properties, obj) {
        return MetaFormService.getPropertiesObject(properties, obj);
    }

    private tcpListener(properties, obj) {
        return MetaFormService.getPropertiesObject(properties, obj);
    }

    private dateFormatter(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'dateColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'dateColumns')[0], metadata, 'dateColumns'); break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
                case 'limit': element.value = metadata.limit; break;
            }
        });
        return properties;
    }

    private dataPrepRunner(properties, obj) {
        const metadata = obj.componentMetaData;
        properties[0].dynamicOption.response['binding'] = metadata;
        return properties;
    }

    private dataPreparation(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet;
        let ind = properties[properties.findIndex(p => p.key === 'data_center_type')].options.findIndex(ds => ds.key === metadata.data_center_type);
        newControlSet = properties[properties.findIndex(p => p.key === 'data_center_type')].options[ind]['controlSet'];
        properties.splice(ind, 0, ...newControlSet);
        properties.forEach(element => {
            switch (element.key) {
                case 'data_center_type': element.value = metadata.data_center_type; break;
                case 'dataset_id': element.value = metadata.dataset_id; break;
                case 'prep_ids': element.value = metadata.prep_ids; break;
                case 'sandbox_id': element.value = metadata.sandbox_id; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private fileSplitter(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        if (metadata.splitType === 'ByFileFormat' && metadata.conditionOutevent) {
            metadata.conditionOutevent.forEach(obj => {
                if (typeof obj.condition === 'string') {
                    obj.condition = obj.condition.split(',');
                }
            });
        }
        let ind = properties[0].options.findIndex(p => p.key === metadata.splitType);
        if (properties.length === 1) {
            newControlSet = properties[0].options[ind]['controlSet'];
            properties.splice(0, 0, ...newControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'splitType': element.value = metadata.splitType; break;
                case 'outputs': element.value = metadata.outputs || metadata.conditionOutevent.length.toString(); break;
                case 'outputsConfiguration': {
                    if (element.properties.length === 1) {
                        if (metadata.conditionOutevent) {
                            element = this.setIterableProperties(properties.filter(prp => prp.key === 'outputsConfiguration')[0], metadata, 'conditionOutevent');
                        } else {
                            element = this.setIterableProperties(properties.filter(prp => prp.key === 'outputsConfiguration')[0], metadata, 'outputsConfiguration');
                        }
                    } else {
                        element = this.setFixedIterable(properties.filter(prp => prp.key === 'outputsConfiguration')[0], metadata, 'outputsConfiguration');
                    }
                    break;
                }
            }
        });
        if (properties.length === 1) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties;
    }

    private apiConnectors(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        if (properties.length === 1) {
            let ind = properties[0].options.findIndex(p => p.key === metadata.connectorType);
            newControlSet = properties[0].options[ind]['controlSet'];
            properties.splice(0, 0, ...newControlSet);
        }
        const cType = metadata.connectorType === 'ServiceNow' ? 'servicenowapiconnector' : 'googleanalyticsapiconnector';
        properties.forEach(element => {
            switch (element.key) {
                case 'connectorType': element.value = metadata.connectorType; break;
                case 'outputs': element.value = metadata.outputs || metadata.apiConnectorMetadata.reportOutEvent.length; break;
                case 'password': element.value = metadata.password || metadata.apiConnectorMetadata.password; break;
                case 'snUrl': element.value = metadata.snUrl || metadata.apiConnectorMetadata.snUrl; break;
                case 'userName': element.value = metadata.userName || metadata.apiConnectorMetadata.userName; break;
                case 'serviceIdSN': element.value = metadata.serviceId || metadata.apiConnectorMetadata.serviceId;
                    this.getDataSetList(element, cType);
                    break;
                case 'serviceIdGA': element.value = metadata.serviceId || metadata.apiConnectorMetadata.serviceId;
                    this.getDataSetList(element, cType);
                    break;
                case 'datasetIdGA': element.value = metadata.datasetId || metadata.apiConnectorMetadata.datasetId;
                    break;
                case 'datasetIdSN': element.value = metadata.datasetId || metadata.apiConnectorMetadata.datasetId;
                    break;
                case 'id': element.value = metadata.id || metadata.apiConnectorMetadata.id; break;
                case 'query': element.value = metadata.query || metadata.apiConnectorMetadata.query; break;
                case 'columns': element.value = metadata.columns || metadata.apiConnectorMetadata.columns; break;
                case 'startDate': element.value = metadata.startDate || metadata.apiConnectorMetadata.startDate; break;
                case 'endDate': element.value = metadata.endDate || metadata.apiConnectorMetadata.endDate; break;
                case 'metrics': element.value = metadata.metrics || metadata.apiConnectorMetadata.metrics; break;
                case 'dimentions': element.value = metadata.dimentions || metadata.apiConnectorMetadata.dimentions; break;
                case 'domain': element.value = metadata.domain || metadata.apiConnectorMetadata.domain; break;
                case 'reportOutEvent': {
                    let md = metadata.apiConnectorMetadata || metadata;
                    if (element.properties.length === 1) {
                        element = this.setNestedIterableProperties(properties.filter(prp => prp.key === 'reportOutEvent')[0], md, 'reportOutEvent');
                    } else {
                        element = this.setFixedNestedIterable(properties.filter(prp => prp.key === 'reportOutEvent')[0], md, 'reportOutEvent');
                    }
                    break;
                }
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private ruleSplitter(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                // case 'splitType': element.value = metadata.splitType; break;
                case 'outputs': element.value = metadata.outputs || metadata.conditionOutevent.length.toString(); break;
                case 'conditionOutevent': {
                    if (element.properties.length === 1) {
                        element = this.setNestedIterableProperties(properties.filter(prp => prp.key === 'conditionOutevent')[0], metadata, 'conditionOutevent');
                    } else {
                        element = this.setFixedNestedIterable(properties.filter(prp => prp.key === 'conditionOutevent')[0], metadata, 'conditionOutevent');
                    }
                    break;
                }
            }
        });
        return properties;
    }

    private flattenJson(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
            }
        });
        return properties;
    }

    private rModel(properties, obj) {
        return MetaFormService.getPropertiesObject(properties, obj);
    }

    private pythonModel(properties, obj) {
        if (properties.length === 1) {
            let idx = properties[0].options.findIndex(model => model.key === obj.componentMetaData.modelType);
            let newControlSet = properties[0].options[idx]['controlSet'];
            properties.splice(0, 0, ...newControlSet);
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return MetaFormService.getPropertiesObject(properties, obj);
    }

    private custompythonModel(properties, obj) {
        return MetaFormService.getPropertiesObject(properties, obj);
    }

    private pythonVideoModel(properties, obj) {
        return MetaFormService.getPropertiesObject(properties, obj);
    }


    private sparkModel(properties, obj) {
        return MetaFormService.getPropertiesObject(properties, obj);
    }

    private join(properties, obj) {
        const metadata = obj.componentMetaData;
        const components = this.editorService.getAllComponentMetadata();
        if (typeof (metadata.sourceDataFirst) === 'object' && components) {
            const sdfOne = components.find(comp =>
                JSON.stringify(comp.componentMetaData) === JSON.stringify(metadata.sourceDataFirst.sourceData));
            if (sdfOne) {
                metadata.sourceDataFirst = sdfOne.UiId;
            }
        }
        if (typeof (metadata.sourceDataSecond) === 'object') {
            const sdfTwo = components.find(comp =>
                JSON.stringify(comp.componentMetaData) === JSON.stringify(metadata.sourceDataSecond.sourceData));
            if (sdfTwo) {
                metadata.sourceDataSecond = sdfTwo.UiId;
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'sourceDataFirst': element.value = metadata.sourceDataFirst; break;
                case 'sourceDataSecond': element.value = metadata.sourceDataSecond; break;
                case 'nullSafe': element.value = metadata.nullSafe; break;
                case 'joinType': element.value = metadata.joinType; break;
                case 'joinColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'joinColumns')[0], metadata, 'joinColumns'); break;
            }
        });
        return properties;
    }

    private sqoop(properties, obj) {
        const metadata = obj.componentMetaData;
        const authentication = (metadata.authWithFile) ? 'authWithFile' : 'username/password';
        const idx = properties.findIndex((prop) => prop.key === 'authentication');
        const optionIndex = properties[idx].options.findIndex(o => o.key === authentication);
        const newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);
        properties.forEach(element => {
            switch (element.key) {
                case 'host': element.value = metadata.host; break;
                case 'port': element.value = metadata.port; break;
                case 'username': element.value = metadata.username; break;
                case 'authentication': element.value = authentication; break;
                case 'command': element.value = metadata.command; break;
                // Username / Password
                case 'password': element.value = metadata.password; break;
                // authWithFile
                case 'pemFileName': element.value = metadata.pemFileName; break;
                case 'privateKey': element.value = metadata.privateKey; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private customScript(properties, obj) {
        const metadata = obj.componentMetaData;
        const authentication = (metadata.authWithFile) ? 'authWithFile' : 'username/password';
        const idx = properties.findIndex((prop) => prop.key === 'authentication');
        const optionIndex = properties[idx].options.findIndex(o => o.key === authentication);
        const newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);
        properties.forEach(element => {
            switch (element.key) {
                case 'username': element.value = metadata.username; break;
                case 'port': element.value = metadata.port; break;
                case 'host': element.value = metadata.host; break;
                case 'fileName': element.value = metadata.fileName; break;
                case 'scriptType': element.value = metadata.scriptType; break;
                case 'authentication': element.value = authentication; break;
                case 'filePath': element.value = metadata.filePath; break;
                case 'inputArgument': element = this.setIterableProperties(properties.filter(prp => prp.key === 'inputArgument')[0], metadata, 'inputArgument'); break;
                case 'eventFileLocation': element.value = metadata.eventFileLocation; break;
                // Username / Password
                case 'password': element.value = metadata.password; break;
                // authWithFile
                case 'pemFileName': element.value = metadata.pemFileName; break;
                case 'privateKey': element.value = metadata.privateKey; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private bigSparkQeuryReader(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'uploadJsonName': element.value = metadata.uploadJsonName; break;
                case 'uploadJson': element.value = metadata.uploadJson; break;
                case 'dataset': element.value = metadata.dataset; break;
                case 'project': element.value = metadata.project; break;
                case 'tableName': element.value = metadata.tableName; break;
                case 'query': element.value = metadata.query; break;
                case 'limit': element.value = metadata.limit; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
            }
        });
        return properties;
    }

    private bigQeuryReader(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet;
        const scriptIdx = properties.findIndex(p => p.key === 'connectionType')
        if (scriptIdx > -1 && metadata.connectionType) {
            let ind2 = properties[scriptIdx].options.findIndex(ds => ds.key === metadata.connectionType);
            newControlSet = properties[properties.findIndex(p => p.key === 'connectionType')].options[ind2]['controlSet'];
            for (let item of newControlSet) {
                const idx = properties.findIndex(p => p.key === item.key);
                if (idx > -1) {
                    properties.splice(idx)
                }
            }
            properties.splice(1, 0, ...newControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'connectionType': element.value = metadata.connectionType; break;
                // case 'token': element.value = metadata.token; break;
                case 'uploadJsonName': element.value = metadata.uploadJsonName; break;
                case 'uploadJson': element.value = metadata.uploadJson; break;
                case 'datasetId': element.value = metadata.datasetId; break;
                case 'tableId': element.value = metadata.tableId; break;
                case 'query': element.value = metadata.query; break;
                case 'limit': element.value = metadata.limit; break;
                case 'location': element.value = metadata.location; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private customPythonScript(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet;
        const scriptIdx = properties.findIndex(p => p.key === 'scriptExecutionType')
        if (scriptIdx > -1 && metadata.scriptExecutionType) {
            let ind2 = properties[scriptIdx].options.findIndex(ds => ds.key === metadata.scriptExecutionType);
            newControlSet = properties[properties.findIndex(p => p.key === 'scriptExecutionType')].options[ind2]['controlSet'];
            for (let item of newControlSet) {
                const idx = properties.findIndex(p => p.key === item.key);
                if (idx > -1) {
                    properties.splice(idx)
                }
            }
            properties.splice(1, 0, ...newControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'componentName': element.value = metadata.componentName; break;
                case 'script': element.value = metadata.script ? metadata.script.replace(/\t/g, '    ') : metadata.script; break;
                case 'funInputType':
                    // const funInputType = this.editorService.getFunctionInputTypeFromScript(metadata.startFunName);
                    // if (funInputType !== '') {
                    //     element.label = element.label + ' for ' + funInputType;
                    // }
                    element.value = metadata.funInputType; break;
                case 'libraryList': element.value = ((metadata.libraryList === '') ? '' : metadata.libraryList.join()); break;
                case 'startFunName':
                    const fnNames = this.editorService.getFunctionNamesFromScript(metadata.script);
                    element.options = fnNames;
                    element.value = metadata.startFunName; break;
                case 'keyValueInputs':
                    let tempMetadata = Object.assign({}, metadata);
                    tempMetadata.inputData = JSON.parse(tempMetadata.inputData);
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'keyValueInputs')[0], tempMetadata, 'inputData'); break;
                case 'scriptExecutionType': element.value = metadata.scriptExecutionType; break;
                case 'pythonProjectId': element.value = metadata.pythonProjectId; break;
                case 'pythonScriptId': element.value = metadata.pythonScriptId; break;

            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private pysaprkScript(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet;
        const scriptIdx = properties.findIndex(p => p.key === 'scriptExecutionType')
        if (scriptIdx > -1 && metadata.scriptExecutionType) {
            let ind2 = properties[scriptIdx].options.findIndex(ds => ds.key === metadata.scriptExecutionType);
            newControlSet = properties[properties.findIndex(p => p.key === 'scriptExecutionType')].options[ind2]['controlSet'];
            for (let item of newControlSet) {
                const idx = properties.findIndex(p => p.key === item.key);
                if (idx > -1) {
                    properties.splice(idx)
                }
            }
            properties.splice(1, 0, ...newControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'componentName': element.value = metadata.componentName; break;
                case 'script': element.value = metadata.script ? metadata.script.replace(/\t/g, '    ') : metadata.script; break;
                case 'funInputType': element.value = metadata.funInputType; break;
                case 'libraryList': element.value = ((metadata.libraryList === '') ? '' : metadata.libraryList.join()); break;
                case 'startFunName':
                    const fnNames = this.editorService.getFunctionNamesFromScript(metadata.script);
                    element.options = fnNames;
                    element.value = metadata.startFunName; break;
                case 'keyValueInputs':
                    let tempMetadata = Object.assign({}, metadata);
                    tempMetadata.inputData = JSON.parse(tempMetadata.inputData);
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'keyValueInputs')[0], tempMetadata, 'inputData'); break;
                case 'scriptExecutionType': element.value = metadata.scriptExecutionType; break;
                case 'pythonProjectId': element.value = metadata.pythonProjectId; break;
                case 'pythonScriptId': element.value = metadata.pythonScriptId; break;

            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }



    private streamerComponent(properties, obj) {
        const metadata = obj.componentMetaData;
        let fieldArray = [];
        // let windowFieldArray = [];
        metadata.inputFields.forEach(field => {
            // if (field.fieldType === 'datetime') {
            //     windowFieldArray.push({ key: field.fieldName, value: field.fieldName });
            // }
            fieldArray.push({ key: field.fieldName, value: field.fieldName });
        }
        );
        properties.forEach(element => {
            switch (element.key) {
                case 'inputFields': element = this.setIterableProperties(properties.filter(prp => prp.key === 'inputFields')[0], metadata, 'inputFields'); break;
                case 'windowField': element.value = metadata.window.windowField;
                    // element.options = windowFieldArray;
                    element.options = fieldArray;
                    break;
                case 'windowTime': element.value = metadata.window.windowTime.split(',')[0].split(' ')[0]; break;
                case 'slidingTime': element.value = metadata.window.windowTime.split(',')[1].split(' ')[0]; break;
                case 'allowedLateness': element.value = metadata.allowedLateness.split(' seconds')[0]; break;
                case 'aggregationField': element.value = metadata.aggregation.aggregationField;
                    element.options = fieldArray;
                    break;
                case 'operations':
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'operations')[0], metadata.aggregation, 'operations');
                    element.properties.forEach(el => {
                        el.forEach(prop => {
                            if (prop.hasOwnProperty('isStreamer') && prop.isStreamer) {
                                prop.options = fieldArray;
                            }
                        })
                    });
                    break;
            }
        });
        return properties;
    }

    private notificationPublisher(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet;
        if (properties.length === 1) {
            let ind = properties[0].options.findIndex(p => p.key === metadata.notificationType);
            newControlSet = properties[0].options[ind]['controlSet'];
            properties.splice(0, 0, ...newControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'notificationType': element.value = metadata.notificationType; break;
                case 'snsAccessKey': element.value = metadata.snsAccessKey || metadata.notificationMetadata.snsAccessKey; break;
                case 'snsRegion': element.value = metadata.snsRegion || metadata.notificationMetadata.snsRegion; break;
                case 'snsSecretKey': element.value = metadata.snsSecretKey || metadata.notificationMetadata.snsSecretKey; break;
                case 'snsTopicArn': element.value = metadata.snsTopicArn || metadata.notificationMetadata.snsTopicArn; break;
                case 'pubsubTopicName': element.value = metadata.pubsubTopicName || metadata.notificationMetadata.pubsubTopicName; break;
                case 'authFile': element.value = metadata.authFile || metadata.notificationMetadata.authFile; break;
                case 'authFileName': element.value = metadata.authFileName || metadata.notificationMetadata.authFileName; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private notificationSubscriber(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet;
        if (properties.length === 1) {
            let ind = properties[0].options.findIndex(p => p.key === metadata.notificationSType);
            newControlSet = properties[0].options[ind]['controlSet'];
            properties.splice(0, 0, ...newControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'notificationSType': element.value = metadata.notificationSType; break;
                case 'sAccessKey': element.value = metadata.sAccessKey || metadata.notificationSMetadata.sAccessKey; break;
                case 'sRegion': element.value = metadata.sRegion || metadata.notificationSMetadata.sRegion; break;
                case 'sSecretKey': element.value = metadata.sSecretKey || metadata.notificationSMetadata.sSecretKey; break;
                case 'sSqsUrl': element.value = metadata.sSqsUrl || metadata.notificationSMetadata.sSqsUrl; break;
                case 'sProjectId': element.value = metadata.sProjectId || metadata.notificationSMetadata.sProjectId; break;
                case 'sSubscriptionName': element.value = metadata.sSubscriptionName || metadata.notificationSMetadata.sSubscriptionName; break;
                case 'authFile': element.value = metadata.authFile || metadata.notificationSMetadata.authFile; break;
                case 'authFileName': element.value = metadata.authFileName || metadata.notificationSMetadata.authFileName; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private sandboxWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet;
        const storageIdx = properties.findIndex((prop) => prop.key === 'sandboxStorageType');
        if (storageIdx > -1 && properties[storageIdx] && properties[storageIdx].isContainsNestedControl) {
            const ind = properties[storageIdx].options.findIndex(p => p.key === metadata.sandboxStorageType);
            newControlSet = properties[storageIdx].options[ind]['controlSet'];
            properties.splice(0, 0, ...newControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'sandboxStorageType': element.value = metadata.sandboxStorageType; break;
                case 'sandboxS3WriterBucketName': element.value = metadata.sandboxS3WriterBucketName; break;
                case 'sandboxWriterZone': element.value = metadata.sandboxWriterZone; break;
                case 'sandboxWriterTable': element.value = metadata.sandboxWriterTable; break;
                case 'sandboxWriterFileType': element.value = metadata.sandboxWriterFileType; break;
                case 'sandboxWriterSaveMode': element.value = metadata.sandboxWriterSaveMode; break;
                case 'sandboxwriterS3AccessKey': element.value = metadata.sandboxwriterS3AccessKey; break;
                case 'sandboxWriterS3SecretKey': element.value = metadata.sandboxWriterS3SecretKey; break;
                case 'sandboxWriterSchema': element.value = metadata.sandboxWriterSchema; break;
                case 'sandboxWriterSchemaFileName': element.value = metadata.sandboxWriterSchemaFileName; break;
                case 'sandboxWriterDisplayName': element.value = metadata.sandboxWriterDisplayName; break;
                case 'sandboxWriterSelectedCols': element = this.setIterableProperties(properties.filter(prp => prp.key === 'sandboxWriterSelectedCols')[0], metadata, 'sandboxWriterSelectedCols'); break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private dsLabCustomCode(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'dsLabExecutionType': element.value = metadata.dsLabExecutionType; break;
                case 'dsLabScriptId': element.value = metadata.dsLabScriptId; break;
                case 'dsLabProjectId': element.value = metadata.dsLabProjectId; break;
                case 'dsLabScript': element.value = metadata.dsLabScript; break;
                case 'dsLabExternalLibrary': element.value = metadata.dsLabExternalLibrary; break;
                case 'dsLabFunctionName': element.value = metadata.dsLabFunctionName; break;
                case 'dsLabFunInputType': element.value = metadata.dsLabFunInputType; break;
                case 'dsLabInputData': let tempMetadata = Object.assign({}, metadata);
                    tempMetadata.dsLabInputData = JSON.parse(tempMetadata.dsLabInputData);
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'dsLabInputData')[0], tempMetadata, 'dsLabInputData'); break;
            }
        });
        return properties;
    }

    private dslabRunner(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet2;
        let ind2 = properties[properties.findIndex(p => p.key === 'dsLabExecutionType')].options.findIndex(ds => ds.key === metadata.dsLabExecutionType);
        newControlSet2 = properties[properties.findIndex(p => p.key === 'dsLabExecutionType')].options[ind2]['controlSet'];
        for (let item of newControlSet2) {
            const idx = properties.findIndex(p => p.key === item.key);
            if (idx > -1) {
                properties.splice(idx)
            }
        }
        properties.splice(1, 0, ...newControlSet2);
        properties.forEach(element => {
            switch (element.key) {
                case 'dsLabExecutionType': element.value = metadata.dsLabExecutionType; break;
                case 'dsLabScriptId': element.value = metadata.dsLabScriptId; break;
                case 'dsLabProjectId': element.value = metadata.dsLabProjectId; break;
                case 'dsLabScript': element.value = metadata.dsLabScript; break;
                case 'dsLabExternalLibrary': element.value = metadata.dsLabExternalLibrary; break;
                case 'dsLabFunctionName': element.value = metadata.dsLabFunctionName; break;
                case 'dsLabFunInputType': element.value = metadata.dsLabFunInputType; break;
                case 'dsLabModelId': element.value = metadata.dsLabModelId; break;
                case 'dsLabInputData': let tempMetadata = Object.assign({}, metadata);
                    tempMetadata.dsLabInputData = JSON.parse(tempMetadata.dsLabInputData);
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'dsLabInputData')[0], tempMetadata, 'dsLabInputData'); break;
            }
        });
        properties[properties.length] = {
            'isTempControl2': true,
            'data': newControlSet2,
            'order': properties.length,
        };
        return properties;
    }

    private autoMLRunner(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'autoMLProjectId': element.value = metadata.autoMLProjectId; break;
                case 'autoMLModelId': element.value = metadata.autoMLModelId; break;
            }
        });
        return properties;
    }
    private jobTrigger(properties, obj) {
        const metadata = obj.componentMetaData;
        let findIndex = metadata.triggerType === 'job' ? 0 : 1
        const newControlSet = properties[0].options[findIndex]['controlSet'];
        properties.splice(0, 0, ...newControlSet);
        properties.forEach(element => {
            switch (element.key) {
                case 'job_id': element.value = metadata.job_id; break;
                case 'triggerType': element.value = metadata.triggerType; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }
    private dlpComponent(properties, obj) {
        const metadata = obj.componentMetaData;
        const actualControls = JSON.stringify(properties[0].properties[0]);
        obj.componentMetaData.dataLossProtections.forEach((column, ind) => {
            let newcontrolSet;
            const copyControl = Object.assign([], JSON.parse(actualControls));
            if (ind !== 0) {
                properties[0].properties.push(copyControl);
            } else {
                properties[0].properties[0][0].value = column.columnName;
                properties[0].properties[0][1].value = column.ruleType;
            }
            copyControl[0].value = column.columnName;
            copyControl[1].value = column.ruleType;
            properties[0].properties[ind] = [properties[0].properties[ind][0], properties[0].properties[ind][1]];
            switch (column.ruleType) {
                case 'none': break;
                case 'redaction':
                    newcontrolSet = copyControl[1].options[copyControl[1].options
                        .findIndex(prop => prop.key === 'redaction')].controlSet;
                    newcontrolSet.forEach(nc => {
                        switch (nc.key) {
                            case 'type': nc.value = column.type;
                                if (column.type === 'partial') {
                                    let nestedControl_partial = newcontrolSet[0].options[1].controlSet;
                                    nestedControl_partial.forEach(ctrl => {
                                        switch (ctrl.key) {
                                            case 'length': ctrl.value = column.length; break;
                                            case 'reverseOrder': ctrl.value = column.reverseOrder; break;
                                            case 'startIndex': ctrl.value = column.startIndex; break;
                                        }
                                    });
                                    newcontrolSet.splice(newcontrolSet.length, 0, ...nestedControl_partial);
                                    newcontrolSet[newcontrolSet.length] = {
                                        'isTempControl1': true,
                                        'data': nestedControl_partial,
                                        'order': newcontrolSet.length
                                    };
                                }
                                break;
                            // case 'charactersToIgnore': nc.value = column.charactersToIgnore; break;
                        }
                    });
                    properties[0].properties[ind].splice(properties[0].properties[ind].length - 1, 0, ...newcontrolSet);
                    properties[0].properties[ind][properties[0].properties[ind].length] = {
                        'isTempControl': true,
                        'data': newcontrolSet,
                        'order': newcontrolSet.length
                    };
                    break;
                case 'masking':
                    newcontrolSet = copyControl[1].options[copyControl[1].options
                        .findIndex(prop => prop.key === 'masking')].controlSet;
                    newcontrolSet.forEach(nc => {
                        switch (nc.key) {
                            case 'maskingCharacter': nc.value = column.maskingCharacter; break;
                            case 'type': nc.value = column.type;
                                if (column.type === 'partial') {
                                    let nestedControl_partial = newcontrolSet[0].options[1].controlSet;
                                    nestedControl_partial.forEach(ctrl => {
                                        switch (ctrl.key) {
                                            case 'length': ctrl.value = column.length; break;
                                            case 'reverseOrder': ctrl.value = column.reverseOrder; break;
                                            case 'startIndex': ctrl.value = column.startIndex; break;
                                        }
                                    });
                                    newcontrolSet.splice(newcontrolSet.length, 0, ...nestedControl_partial);
                                    newcontrolSet[newcontrolSet.length] = {
                                        'isTempControl1': true,
                                        'data': nestedControl_partial,
                                        'order': newcontrolSet.length
                                    };
                                }
                                break;
                            case 'charactersToIgnore': nc.value = column.charactersToIgnore; break;
                        }
                    });
                    properties[0].properties[ind].splice(properties[0].properties[ind].length - 1, 0, ...newcontrolSet);
                    properties[0].properties[ind][properties[0].properties[ind].length] = {
                        'isTempControl': true,
                        'data': newcontrolSet,
                        'order': properties[0].properties[ind].length
                    };
                    break;
                case 'dategeneralization':
                    newcontrolSet = copyControl[1].options[copyControl[1].options
                        .findIndex(prop => prop.key === 'dategeneralization')].controlSet;
                    newcontrolSet[0].value = column.type;
                    properties[0].properties[ind].splice(properties[0].properties[ind].length - 1, 0, ...newcontrolSet);
                    properties[0].properties[ind][properties[0].properties[ind].length] = {
                        'isTempControl': true,
                        'data': newcontrolSet,
                        'order': properties[0].properties[ind].length
                    };
                    break;
                case 'hashing':
                    newcontrolSet = copyControl[1].options[copyControl[1].options
                        .findIndex(prop => prop.key === 'hashing')].controlSet;
                    newcontrolSet[0].value = column.type;
                    properties[0].properties[ind].splice(properties[0].properties[ind].length - 1, 0, ...newcontrolSet);
                    properties[0].properties[ind][properties[0].properties[ind].length] = {
                        'isTempControl': true,
                        'data': newcontrolSet,
                        'order': properties[0].properties[ind].length
                    };
                    break;
                default: break;
            }

        })
        return properties;
    }

    private customScalaScript(properties, obj) {
        const metadata = obj.componentMetaData;
        const scriptType = metadata.sourceScriptType ? 'file' : 'script';
        const fileOptionIndex = properties[0].options.findIndex(o => o.key === scriptType);
        const newControlSet = properties[0].options[fileOptionIndex]['controlSet'];
        properties.splice(0, 0, ...newControlSet);
        properties.forEach(element => {
            switch (element.key) {
                case 'sourceScriptType': element.value = metadata.sourceScriptType || 'script'; break;
                case 'script': element.value = metadata.script; break;
                case 'fileName': element.value = metadata.fileName; break;
                case 'externalLibrary': element.value = ((metadata.externalLibrary === '') ? '' : metadata.externalLibrary.join()); break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private rabbitMQConsumer(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'RBMQConsumer_host': element.value = metadata.RBMQConsumer_host; break;
                case 'RBMQConsumer_port': element.value = metadata.RBMQConsumer_port; break;
                case 'RBMQConsumer_userName': element.value = metadata.RBMQConsumer_userName; break;
                case 'RBMQConsumer_password': element.value = metadata.RBMQConsumer_password; break;
                case 'RBMQConsumer_queue': element.value = metadata.RBMQConsumer_queue; break;
                case 'RBMQConsumer_vhost': element.value = metadata.RBMQConsumer_vhost; break;
            }
        });
        return properties;
    }

    private rabbitMQProducer(properties, obj) {
        const metadata = obj.componentMetaData;
        const exchangeTypeIndex = properties.findIndex(p => p.key === 'rbmq_producer_exchange_type');
        const newControlSet = properties[exchangeTypeIndex].options[properties[exchangeTypeIndex].options.findIndex(type => type.key === metadata.rbmq_producer_exchange_type)].controlSet;
        properties.splice(0, 0, ...newControlSet);
        properties.forEach(element => {
            switch (element.key) {
                case 'rbmq_producer_host': element.value = metadata.rbmq_producer_host; break;
                case 'rbmq_producer_port': element.value = metadata.rbmq_producer_port; break;
                case 'rbmq_producer_userName': element.value = metadata.rbmq_producer_userName; break;
                case 'rbmq_producer_password': element.value = metadata.rbmq_producer_password; break;
                case 'rbmq_producer_queue': element.value = metadata.rbmq_producer_queue; break;
                case 'rbmq_producer_vhost': element.value = metadata.rbmq_producer_vhost; break;
                case 'rbmq_producer_exchange': element.value = metadata.rbmq_producer_exchange; break;
                case 'rbmq_producer_queue_type': element.value = metadata.rbmq_producer_queue_type; break;
                case 'rbmq_producer_exchange_type': element.value = metadata.rbmq_producer_exchange_type; break;
                case 'rbmq_producer_x_match': element.value = metadata.rbmq_producer_x_match; break;
                case 'rbmq_producer_binding_header': element = this.setIterableProperties(properties.filter(prp => prp.key === 'rbmq_producer_binding_header')[0], metadata, 'rbmq_producer_binding_header'); break;
                case 'rbmq_producer_publishing_header': element = this.setIterableProperties(properties.filter(prp => prp.key === 'rbmq_producer_publishing_header')[0], metadata, 'rbmq_producer_publishing_header'); break;
                case 'rbmq_producer_bind_key': element.value = metadata.rbmq_producer_bind_key; break;
                case 'rbmq_producer_publish_key': element.value = metadata.rbmq_producer_publish_key; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private customComponent(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'componentName': element.value = metadata.componentName; break;
                case 'componentData': element.value = JSON.stringify(metadata.componentData); break;
            }
        });
        return properties;
    }

    private twitterScrapper(properties, obj) {
        const metadata = obj.componentMetaData;
        const twitterDataType = metadata.twitterDataType;
        const idx = properties.findIndex((prop) => prop.key === 'twitterDataType');
        const optionIndex = properties[idx].options.findIndex(o => o.key === twitterDataType);
        const newControlSet = properties[idx].options[optionIndex]['controlSet'];
        if (newControlSet) {
            properties.splice(idx, 0, ...newControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'consumerApiKey': element.value = metadata.consumerApiKey; break;
                case 'consumerApiSecretKey': element.value = metadata.consumerApiSecretKey; break;
                case 'filterText': element.value = metadata.filterText; break;
                case 'twitterDataType': element.value = metadata.twitterDataType; break;
                // real-time
                case 'accessToken': element.value = metadata.accessToken; break;
                case 'accessTokenSecret': element.value = metadata.accessTokenSecret; break;
            }
        });
        properties[properties.length] = {
            'isTempControl': true,
            'data': newControlSet,
            'order': properties.length,
        };
        return properties;
    }

    private gcsSparkReader(properties, obj) {
        const metadata = obj.componentMetaData;
        let idx = properties.findIndex((prop) => prop.key === 'fileFormat');
        const fileKey = this.fileTypes.find(key => key in metadata.fileFormat);
        let optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
        let newControlSet = [];
        if (optionIndex !== -1 && properties[idx].options[optionIndex]['controlSet']) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        const headerIdx = properties.findIndex(p => p.key === 'header')
        if (headerIdx > -1 && !metadata.fileFormat.header) {
            const headerOptionIndex = properties[headerIdx].options.findIndex(o => o.key === properties[headerIdx].value)
            const headerControlSet = properties[headerIdx].options[headerOptionIndex]['controlSet'];
            properties.splice(headerIdx, 0, ...headerControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'gcsFileName': element.value = metadata.gcsFileName; break;
                case 'gcsPrivateFile': element.value = metadata.gcsPrivateFile; break;
                case 'gcsPath': element.value = metadata.gcsPath; break;
                case 'gcsBucketName': element.value = metadata.gcsBucketName; break;
                case 'readDir': element.value = metadata.readDir; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
                case 'fileFormat': element.value = fileKey; break;
                case 'header': element.value = metadata.fileFormat.header; break;
                case 'customHeader': element.value = metadata.fileFormat.customHeader; break;
                case 'inferSchema': element.value = metadata.fileFormat.inferSchema; break;
                case 'multiline': element.value = (metadata.fileFormat.multiline === 'true' ? true : false); break;
                case 'charset': element.value = metadata.fileFormat.charset; break;
                case 'compressionCodec': element.value = metadata.fileFormat.compressionCodec; break;
                case 'compressionLevel': element.value = metadata.fileFormat.compressionLevel;
                    if (metadata.fileFormat.compressionCodec === 'deflate') {
                        let fileTypeProperty = properties.filter(prp => prp.key === 'fileFormat')[0];
                        const avroIndex = fileTypeProperty.options.findIndex(p => p.key === 'dataTypeAvro');
                        let codecPropertyIndex = fileTypeProperty.options[avroIndex].controlSet.findIndex(ctrl => ctrl.key === 'compressionCodec');
                        element.options = fileTypeProperty.options[avroIndex].controlSet[codecPropertyIndex]['events']['onChange']['dataConfig']['deflate']['values'];
                        element.disabled = false;
                    } else {
                        element.options = [];
                        element.disabled = true;
                    }
                    break;
                    break;
                case 'fileTypeXML': element.value = metadata.fileFormat.fileTypeXML; break;
                case 'joinRowTags': element.value = metadata.fileFormat.joinRowTags; break;
                case 'compression': element.value = metadata.fileFormat.compression; break;
                case 'rootTag': element.value = metadata.fileFormat.rootTag; break;
                case 'rowTags': element.value = metadata.fileFormat.rowTags; break;
                case 'path': element.value = metadata.fileFormat.path; break;
                case 'query': element.value = metadata.query; break;
                case 'limit': element.value = metadata.limit; break;
            }
        });
        if (optionIndex !== -1) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties;
    }

    private pySparkReader(properties, obj) {
        const metadata = obj.componentMetaData;
        let idx = properties.findIndex((prop) => prop.key === 'fileFormat');
        const fileKey = this.fileTypes.find(key => key in metadata.fileFormat);
        let optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
        let newControlSet = [];
        if (optionIndex !== -1 && properties[idx].options[optionIndex]['controlSet']) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        const headerIdx = properties.findIndex(p => p.key === 'header')
        if (headerIdx > -1 && !metadata.fileFormat.header) {
            const headerOptionIndex = properties[headerIdx].options.findIndex(o => o.key === properties[headerIdx].value)
            const headerControlSet = properties[headerIdx].options[headerOptionIndex]['controlSet'];
            properties.splice(headerIdx, 0, ...headerControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'gcsFileName': element.value = metadata.gcsFileName; break;
                case 'gcsPrivateFile': element.value = metadata.gcsPrivateFile; break;
                case 'gcsPath': element.value = metadata.gcsPath; break;
                case 'gcsBucketName': element.value = metadata.gcsBucketName; break;
                case 'readDir': element.value = metadata.readDir; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
                case 'fileFormat': element.value = fileKey; break;
                case 'header': element.value = metadata.fileFormat.header; break;
                case 'customHeader': element.value = metadata.fileFormat.customHeader; break;
                case 'inferSchema': element.value = metadata.fileFormat.inferSchema; break;
                case 'multiline': element.value = (metadata.fileFormat.multiline === 'true' ? true : false); break;
                case 'charset': element.value = metadata.fileFormat.charset; break;
                case 'compressionCodec': element.value = metadata.fileFormat.compressionCodec; break;
                case 'compressionLevel': element.value = metadata.fileFormat.compressionLevel;
                    if (metadata.fileFormat.compressionCodec === 'deflate') {
                        let fileTypeProperty = properties.filter(prp => prp.key === 'fileFormat')[0];
                        const avroIndex = fileTypeProperty.options.findIndex(p => p.key === 'dataTypeAvro');
                        let codecPropertyIndex = fileTypeProperty.options[avroIndex].controlSet.findIndex(ctrl => ctrl.key === 'compressionCodec');
                        element.options = fileTypeProperty.options[avroIndex].controlSet[codecPropertyIndex]['events']['onChange']['dataConfig']['deflate']['values'];
                        element.disabled = false;
                    } else {
                        element.options = [];
                        element.disabled = true;
                    }
                    break;
                case 'fileTypeXML': element.value = metadata.fileFormat.fileTypeXML; break;
                case 'joinRowTags': element.value = metadata.fileFormat.joinRowTags; break;
                case 'compression': element.value = metadata.fileFormat.compression; break;
                case 'rootTag': element.value = metadata.fileFormat.rootTag; break;
                case 'rowTags': element.value = metadata.fileFormat.rowTags; break;
                case 'path': element.value = metadata.fileFormat.path; break;
                case 'query': element.value = metadata.query; break;
                case 'limit': element.value = metadata.limit; break;
                case 'pushdown': element.value = metadata.fileFormat.pushdown; break;
            }
        });
        if (optionIndex !== -1) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties;
    }

    private azureReader(properties, obj) {
        const metadata = obj.componentMetaData;
        let idx = properties.findIndex((prop) => prop.key === 'fileFormat');
        const fileKey = this.fileTypes.find(key => key in metadata.fileFormat);
        let optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
        let newControlSet = [];
        if (optionIndex !== -1 && properties[idx].options[optionIndex]['controlSet']) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        idx = properties.findIndex((prop) => prop.key === 'readDir');
        let optionIndex2 = properties[idx].options.findIndex(o => o.key === metadata.readDir);
        let newControlSet_dir = [];
        if (optionIndex2 !== -1 && !metadata.readDir) {
            newControlSet_dir = properties[idx].options[optionIndex2]['controlSet'];
            properties.splice(idx, 0, ...newControlSet_dir);
        }
        idx = properties.findIndex((prop) => prop.key === 'readUsing');
        let optionIndex3 = properties[idx].options.findIndex(o => o.key === metadata.readUsing);
        let newControlSet_readUsing = [];
        if (optionIndex3 !== -1) {
            newControlSet_readUsing = properties[idx].options[optionIndex3]['controlSet'];
            properties.splice(idx, 0, ...newControlSet_readUsing);
        }
        const headerIdx = properties.findIndex(p => p.key === 'header')
        if (headerIdx > -1 && !metadata.fileFormat.header) {
            const headerOptionIndex = properties[headerIdx].options.findIndex(o => o.key === properties[headerIdx].value)
            const headerControlSet = properties[headerIdx].options[headerOptionIndex]['controlSet'];
            properties.splice(headerIdx, 0, ...headerControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'readUsing': element.value = metadata.readUsing; break;
                case 'accountName': element.value = metadata.accountName; break;
                case 'clientID': element.value = metadata.clientID; break;
                case 'tenantID': element.value = metadata.tenantID; break;
                case 'accountKey': element.value = metadata.accountKey; break;
                case 'sasToken': element.value = metadata.sasToken; break;
                case 'container': element.value = metadata.container; break;
                case 'blobName': element.value = metadata.blobName; break;
                case 'readDir': element.value = metadata.readDir; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
                case 'fileFormat': element.value = fileKey; break;
                case 'separator': element.value = metadata.separator; break;
                case 'header': element.value = metadata.fileFormat.header; break;
                case 'customHeader': element.value = metadata.fileFormat.customHeader; break;
                case 'inferSchema': element.value = metadata.fileFormat.inferSchema; break;
                case 'multiline': element.value = (metadata.fileFormat.multiline === 'true' ? true : false); break;
                case 'charset': element.value = metadata.fileFormat.charset; break;
                case 'compressionCodec': element.value = metadata.fileFormat.compressionCodec; break;
                case 'compressionLevel': element.value = metadata.fileFormat.compressionLevel;
                    if (metadata.fileFormat.compressionCodec === 'deflate') {
                        let fileTypeProperty = properties.filter(prp => prp.key === 'fileFormat')[0];
                        const avroIndex = fileTypeProperty.options.findIndex(p => p.key === 'dataTypeAvro');
                        let codecPropertyIndex = fileTypeProperty.options[avroIndex].controlSet.findIndex(ctrl => ctrl.key === 'compressionCodec');
                        element.options = fileTypeProperty.options[avroIndex].controlSet[codecPropertyIndex]['events']['onChange']['dataConfig']['deflate']['values'];
                        element.disabled = false;
                    } else {
                        element.options = [];
                        element.disabled = true;
                    }
                    break;
                    break;
                case 'fileTypeXML': element.value = metadata.fileFormat.fileTypeXML; break;
                case 'joinRowTags': element.value = metadata.fileFormat.joinRowTags; break;
                case 'compression': element.value = metadata.fileFormat.compression; break;
                case 'rootTag': element.value = metadata.fileFormat.rootTag; break;
                case 'rowTags': element.value = metadata.fileFormat.rowTags; break;
                case 'path': element.value = metadata.fileFormat.path; break;
                case 'query': element.value = metadata.query; break;
                case 'limit': element.value = metadata.limit; break;
            }
        });
        if (optionIndex !== -1) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        if (optionIndex3 !== -1) {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet_readUsing,
                'order': properties.length,
            };
        }
        return properties;
    }

    private azureDockerReader(properties, obj) {
        const metadata = obj.componentMetaData;
        let idx = properties.findIndex((prop) => prop.key === 'fileFormat');
        const fileKey = this.fileTypes.find(key => key in metadata.fileFormatDocker);
        let optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
        let newControlSet = [];
        if (optionIndex !== -1 && properties[idx].options[optionIndex]['controlSet']) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        idx = properties.findIndex((prop) => prop.key === 'readDir');
        let optionIndex2 = properties[idx].options.findIndex(o => o.key === metadata.readDirDocker);
        let newControlSet_dir = [];
        if (optionIndex2 !== -1 && !metadata.readDirDocker) {
            newControlSet_dir = properties[idx].options[optionIndex2]['controlSet'];
            properties.splice(idx, 0, ...newControlSet_dir);
        }
        idx = properties.findIndex((prop) => prop.key === 'readUsingDocker');
        let optionIndex3 = properties[idx].options.findIndex(o => o.key === metadata.readUsingDocker);
        let newControlSet_readUsing = [];
        if (optionIndex3 !== -1) {
            newControlSet_readUsing = properties[idx].options[optionIndex3]['controlSet'];
            properties.splice(idx, 0, ...newControlSet_readUsing);
        }
        const headerIdx = properties.findIndex(p => p.key === 'header')
        if (headerIdx > -1 && !metadata.fileFormatDocker.header) {
            const headerOptionIndex = properties[headerIdx].options.findIndex(o => o.key === properties[headerIdx].value)
            const headerControlSet = properties[headerIdx].options[headerOptionIndex]['controlSet'];
            properties.splice(headerIdx, 0, ...headerControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'readUsingDocker': element.value = metadata.readUsingDocker; break;
                case 'accountName': element.value = metadata.accountNameDocker; break;
                case 'clientID': element.value = metadata.clientIDDocker; break;
                case 'tenantID': element.value = metadata.tenantIDDocker; break;
                case 'accountKey': element.value = metadata.accountKeyDocker; break;
                case 'sasToken': element.value = metadata.sasTokenDocker; break;
                case 'container': element.value = metadata.containerDocker; break;
                case 'blobName': element.value = metadata.blobNameDocker; break;
                case 'readDir': element.value = metadata.readDirDocker; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
                case 'fileFormat': element.value = fileKey; break;
                case 'separator': element.value = metadata.separator; break;
                case 'header': element.value = metadata.fileFormatDocker.header; break;
                case 'customHeader': element.value = metadata.fileFormatDocker.customHeader; break;
                case 'inferSchema': element.value = metadata.fileFormatDocker.inferSchema; break;
                case 'multiline': element.value = (metadata.fileFormatDocker.multiline === 'true' ? true : false); break;
                case 'charset': element.value = metadata.fileFormatDocker.charset; break;
                case 'compressionCodec': element.value = metadata.fileFormatDocker.compressionCodec; break;
                case 'compressionLevel': element.value = metadata.fileFormatDocker.compressionLevel;
                    if (metadata.fileFormatDocker.compressionCodec === 'deflate') {
                        let fileTypeProperty = properties.filter(prp => prp.key === 'fileFormat')[0];
                        const avroIndex = fileTypeProperty.options.findIndex(p => p.key === 'dataTypeAvro');
                        let codecPropertyIndex = fileTypeProperty.options[avroIndex].controlSet.findIndex(ctrl => ctrl.key === 'compressionCodec');
                        element.options = fileTypeProperty.options[avroIndex].controlSet[codecPropertyIndex]['events']['onChange']['dataConfig']['deflate']['values'];
                        element.disabled = false;
                    } else {
                        element.options = [];
                        element.disabled = true;
                    }
                    break;
                case 'path': element.value = metadata.fileFormatDocker.path; break;
            }
        });
        if (optionIndex !== -1) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        if (optionIndex3 !== -1) {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet_readUsing,
                'order': properties.length,
            };
        }
        return properties;
    }

    private gcsSparkWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'gcsPrivateFile': element.value = metadata.gcsPrivateFile; break;
                case 'gcsFileName': element.value = metadata.gcsFileName; break;
                case 'gcsPath': element.value = metadata.gcsPath; break;
                case 'gcsBucketName': element.value = metadata.gcsBucketName; break;
                case 'gcsFileFormat': element.value = metadata.gcsFileFormat; break;
                case 'gcsSaveMode': element.value = metadata.gcsSaveMode; break;
                case 'gcsWriterSchema': element.value = metadata.gcsWriterSchema; break;
                case 'gcsWriterSchemaFileName': element.value = metadata.gcsWriterSchemaFileName; break;
                case 'gcsSelectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'gcsSelectedColumns')[0], metadata, 'gcsSelectedColumns'); break;
                case 'gcsPartitionKey':
                    let pcObject = [];
                    metadata.gcsPartitionKey.forEach(pc => {
                        if (typeof (metadata.gcsPartitionKey[0]) === 'object') {
                            pcObject.push(pc);
                        } else {
                            pcObject.push({ name: pc })
                        }
                    });
                    metadata.gcsPartitionKey = pcObject;
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'gcsPartitionKey')[0], metadata, 'gcsPartitionKey'); break;
            }
        });
        return properties;
    }

    private pysparkWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'gcsPrivateFile': element.value = metadata.gcsPrivateFile; break;
                case 'gcsFileName': element.value = metadata.gcsFileName; break;
                case 'gcsPath': element.value = metadata.gcsPath; break;
                case 'gcsBucketName': element.value = metadata.gcsBucketName; break;
                case 'gcsFileFormat': element.value = metadata.gcsFileFormat; break;
                case 'gcsSaveMode': element.value = metadata.gcsSaveMode; break;
                case 'gcsWriterSchema': element.value = metadata.gcsWriterSchema; break;
                case 'gcsWriterSchemaFileName': element.value = metadata.gcsWriterSchemaFileName; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'gcsSelectedColumns'); break;
                case 'gcsPartitionKey':
                    let pcObject = [];
                    metadata.gcsPartitionKey.forEach(pc => {
                        if (typeof (metadata.gcsPartitionKey[0]) === 'object') {
                            pcObject.push(pc);
                        } else {
                            pcObject.push({ name: pc })
                        }
                    });
                    metadata.gcsPartitionKey = pcObject;
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'gcsPartitionKey')[0], metadata, 'gcsPartitionKey'); break;
            }
        });
        return properties;
    }

    private azureWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        let idx = properties.findIndex((prop) => prop.key === 'writeUsing');
        let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.writeUsing);
        let newControlSet_writeUsing = [];
        if (optionIndex !== -1) {
            newControlSet_writeUsing = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet_writeUsing);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'accountName': element.value = metadata.accountName; break;
                case 'accountKey': element.value = metadata.accountKey; break;
                case 'writeUsing': element.value = metadata.writeUsing; break;
                case 'clientID': element.value = metadata.clientID; break;
                case 'tenantID': element.value = metadata.tenantID; break;
                case 'connectionString': element.value = metadata.connectionString; break;
                case 'container': element.value = metadata.container; break;
                case 'blobName': element.value = metadata.blobName; break;
                case 'format': element.value = metadata.format; break;
                case 'saveMode': element.value = metadata.saveMode; break;
                case 'azureWriterSchema': element.value = metadata.azureWriterSchema; break;
                case 'azureWriterSchemaFileName': element.value = metadata.azureWriterSchemaFileName; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
                case 'azurePartitionKey':
                    let pcObject = [];
                    metadata.azurePartitionKey.forEach(pc => {
                        if (typeof (metadata.azurePartitionKey[0]) === 'object') {
                            pcObject.push(pc);
                        } else {
                            pcObject.push({ name: pc })
                        }
                    });
                    metadata.azurePartitionKey = pcObject;
                    element = this.setIterableProperties(properties.filter(prp => prp.key === 'azurePartitionKey')[0], metadata, 'azurePartitionKey'); break;
            }
        });
        if (optionIndex !== -1) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet_writeUsing,
                'order': properties.length,
            };
        }
        return properties;
    }

    private azureMetadataReader(properties, obj) {
        const metadata = obj.componentMetaData;
        let idx = properties.findIndex((prop) => prop.key === 'readUsing');
        let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.readUsing);
        let newControlSet = [];
        if (optionIndex !== -1) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'readUsing': element.value = metadata.readUsing; break;
                case 'clientID': element.value = metadata.clientID; break;
                case 'tenantID': element.value = metadata.tenantID; break;
                case 'accountName': element.value = metadata.accountName; break;
                case 'accountKey': element.value = metadata.accountKey; break;
                case 'container': element.value = metadata.container; break;
                case 'path': element.value = metadata.path; break;
                case 'pathData': element.value = metadata.pathData; break;
            }
        });
        if (optionIndex !== -1) {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties;
    }

    private azureCosmosdbReader(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'endpoint': element.value = metadata.endpoint; break;
                case 'masterKey': element.value = metadata.masterKey; break;
                case 'databaseName': element.value = metadata.databaseName; break;
                case 'containerName': element.value = metadata.containerName; break;
                case 'limit': element.value = metadata.limit; break;
                case 'query': element.value = metadata.query; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
            }
        });

        return properties;
    }

    private azureCosmosdbWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'endpoint': element.value = metadata.endpoint; break;
                case 'masterKey': element.value = metadata.masterKey; break;
                case 'databaseName': element.value = metadata.databaseName; break;
                case 'containerName': element.value = metadata.containerName; break;
                case 'partitionKey': element.value = metadata.partitionKey; break;
                case 'saveMode': element.value = metadata.saveMode; break;
                case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
            }
        });
        return properties;
    }

    private eventhubSubscriber(properties, obj) {
        const metadata = obj.componentMetaData;
        let dateString;
        let idx = properties.findIndex((prop) => prop.key === 'readUsing');
        let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.readUsing);
        let newControlSet = [];
        if (optionIndex !== -1) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        let newControlSet1 = [];
        let id = properties.findIndex((prop) => prop.key === 'enqueuedTime');
        let optionTimeIndex = properties[id].options.findIndex(o => o.key === metadata.enqueuedTime);
        let newControlSetTime = [];
        if (optionTimeIndex !== -1 && optionTimeIndex === 0) {
            newControlSet1 = properties[id].options[optionTimeIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet1);
        }
        // if (metadata.enqueuedTime && metadata.enqueuedTime !== '') {
        //     let utcSeconds = metadata.enqueuedTime;
        //     let d = new Date(parseInt(utcSeconds));
        //     //dateString = d.toString();
        //     dateString = d.toLocaleString('en-GB', { hour12: false });
        // }
        properties.forEach(element => {
            switch (element.key) {
                case 'readUsing': element.value = metadata.readUsing; break;
                case 'connectionString': element.value = metadata.connectionString; break;
                case 'clientSecret': element.value = metadata.clientSecret; break;
                case 'consumerGroup': element.value = metadata.consumerGroup; break;
                case 'eventHubName': element.value = metadata.eventHubName; break;
                case 'storageConnectionString': element.value = metadata.storageConnectionString; break;
                case 'checkpointLocation': element.value = metadata.checkpointLocation; break;
                case 'clientID': element.value = metadata.clientID; break;
                case 'tenantID': element.value = metadata.tenantID; break;
                case 'nameSpace': element.value = metadata.nameSpace; break;
                case 'enqueuedTimeStamp': element.value = metadata.enqueuedTimeStamp; break;
                case 'enqueuedTime': element.value = metadata.enqueuedTime; break;
            }
        });
        if (optionIndex !== -1) {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        if (optionTimeIndex !== -1 && optionTimeIndex === 0) {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        return properties;
    }

    private eventhubPublisher(properties, obj) {
        const metadata = obj.componentMetaData;
        let idx = properties.findIndex((prop) => prop.key === 'readUsing');
        let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.readUsing);
        let newControlSet = [];
        if (optionIndex !== -1) {
            newControlSet = properties[idx].options[optionIndex]['controlSet'];
            properties.splice(idx, 0, ...newControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'readUsing': element.value = metadata.readUsing; break;
                case 'publisherConnectionString': element.value = metadata.publisherConnectionString; break;
                case 'publisherConsumerGroup': element.value = metadata.publisherConsumerGroup; break;
                case 'publisherEventHubName': element.value = metadata.publisherEventHubName; break;
                case 'publisherCheckpointLocation': element.value = metadata.publisherCheckpointLocation; break;
                case 'clientID': element.value = metadata.clientID; break;
                case 'tenantID': element.value = metadata.tenantID; break;
                case 'publisherNameSpace': element.value = metadata.publisherNameSpace; break;
            }
        });
        if (optionIndex !== -1) {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties;
    }

    private eventgridProducer(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'endpoint': element.value = metadata.endpoint; break;
                case 'key': element.value = metadata.key; break;
            }
        });
        return properties;
    }

    private alertComponent(properties, obj) {
        const metadata = obj.componentMetaData;
        let newControlSet = [];
        if (metadata.channel) {
            const idx1 = properties.findIndex((prop) => prop.key === 'channel');
            const optionIndex1 = properties[idx1].options.findIndex(o => o.key === metadata.channel);
            newControlSet = properties[idx1].options[optionIndex1]['controlSet'];
            properties.splice(idx1, 0, ...newControlSet);
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'webhookurl': element.value = metadata.webhookurl; break;
                case 'threshold': element.value = metadata.threshold; break;
                case 'time_interval': element.value = metadata.time_interval; break;
                case 'channel': element.value = metadata.channel; break;
                case 'messageType': element.value = metadata.messageType; break;
                case 'themeColor': element.value = metadata.themeColor; break;
                case 'sections': {
                    element = this.setNestedIterableProperties(properties.filter(prp => prp.key === 'sections')[0], metadata, 'sections');
                    break;
                }
                case 'attachments': {
                    element = this.setNestedIterableProperties(properties.filter(prp => prp.key === 'attachments')[0], metadata, 'attachments');
                    break;
                }
            }
        });
        if (metadata.channel) {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties;
    }

    private dbSyncEvent(properties, metadata) {
        let newControlSet = [];
        let newControlSet1 = [];
        if (metadata.saveMode === 'upsert') {
            let idx1 = properties.findIndex((prop) => prop.key === 'saveMode');
            let optionIndex1 = properties[idx1].options.findIndex(o => o.key === 'upsert');
            newControlSet1 = properties[idx1].options[optionIndex1]['controlSet'];
            properties.splice(idx1, 0, ...newControlSet1);
        }
        if (metadata.driver !== 'clickhouse' && metadata.driver !== 'mongodb') {
            let idx = properties.findIndex((prop) => prop.key === 'driver');
            let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.driver);
            if (properties[idx].options[optionIndex] && properties[idx].options[optionIndex].controlSet) {
                newControlSet = properties[idx].options[optionIndex]['controlSet'];
                properties.splice(idx, 0, ...newControlSet);
            }
        }
        properties.forEach(element => {
            switch (element.key) {
                case 'databaseName': element.value = metadata.databaseName; break;
                case 'primaryKey': element.value = metadata.primaryKey; break;
                case 'tableName': element.value = metadata.tableName; break;
                case 'driver': element.value = metadata.driver; break;
                case 'saveMode': element.value = metadata.saveMode; break;
                case 'compositeKey': element.value = metadata.compositeKey; break;
                case 'selectedCols':
                    if (metadata.selectedCols) {
                        element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedCols')[0], metadata, 'selectedCols');
                    }
                    break;
            }
        });
        if (metadata.saveMode === 'upsert') {
            properties[properties.length] = {
                'isTempControl1': true,
                'data': newControlSet1,
                'order': properties.length,
            };
        }
        if (metadata.driver !== 'clickhouse' && metadata.driver !== 'mongodb') {
            properties[properties.length] = {
                'isTempControl': true,
                'data': newControlSet,
                'order': properties.length,
            };
        }
        return properties;
    }

    private pinotReader(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'pinot_query': element.value = metadata.pinot_query; break;
                case 'pinot_table': element.value = metadata.pinot_table; break;
                case 'pinot_port': element.value = metadata.pinot_port; break;
                case 'pinot_host': element.value = metadata.pinot_host; break;
                case 'fetchSize': element.value = Number(metadata.fetchSize); break;
            }
        })
        return properties;
    }

    private pinotWriter(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'pinot_table': element.value = metadata.pinot_table; break;
                case 'pinot_port': element.value = metadata.pinot_port; break;
                case 'pinot_host': element.value = metadata.pinot_host; break;
                case 'pinot_saveMode': element.value = metadata.pinot_saveMode; break;
                case 'pinot_schema': element.value = metadata.pinot_schema; break;
                case 'pinot_schema_fileName': element.value = metadata.pinot_schema_fileName; break;
            }
        })
        return properties;
    }



    private agent(properties, obj) {
        const metadata = obj.componentMetaData;
        properties.forEach(element => {
            switch (element.key) {
                case 'role': element.value = metadata.role; break;
                case 'enableTool': metadata.projectId ? true : false; break;
                case 'projectId': element.value = metadata.projectId; break;
                case 'outEvent': element.value = metadata.outEvent; break;
                case 'description': element.value = metadata.description; break;
                case 'outputs': element.value = metadata.outputs; break;
                case 'outputsConfiguration': {
                    if (element.properties.length === 1) {
                        if (metadata.outputsConfiguration) {
                            element = this.setIterableProperties(properties.filter(prp => prp.key === 'outputsConfiguration')[0], metadata, 'outputsConfiguration');
                        }
                    } else {
                        element = this.setFixedIterable(properties.filter(prp => prp.key === 'outputsConfiguration')[0], metadata, 'outputsConfiguration');
                    }
                    break;
                }
            }
        })
        return properties;
    }

    getDataSetList(element, cType) {
        let request = element.dynamicOption.request;
        request.path = '/datamanagement/getAllDataSet';
        request.body = { isPublished: 0, type: cType };
        this.editorService.getAllDataSet(request).subscribe(result => {
            let datasetIdx = result.findIndex(res => res.serviceId === parseInt(element.value));
            element.value = result[datasetIdx].queryName;
            let gaSourcesList = [];
            result.forEach(opt => gaSourcesList.push({
                key: opt.serviceId,
                value: opt.queryName
            }));
            element.options = gaSourcesList;
        });
    }

    generate(id, prop, formdata) {
        const metadata = formdata.data.data;

        const components = {
            'comp_15318102569555531': () => this.esReader(prop, metadata),
            'comp_15318104637884144': () => this.esWriter(prop, metadata),
            'comp_15597187649008920': () => this.videoWriter(prop, metadata),
            'comp_15318102542939136': () => this.jdbcReader(prop, metadata),
            'comp_15318103848991875': () => this.jdbcWriter(prop, metadata),
            'comp_15318102463459898': () => this.cassandraReader(prop, metadata),
            'comp_15318104535157444': () => this.cassandraWriter(prop, metadata),
            'comp_15317536254503819': () => this.sftpReader(prop, metadata),
            'comp_15561908980819715': () => this.videoStreamConsumer(prop, metadata),
            'comp_15615312626152154': () => this.opcUaConsumer(prop, metadata),
            'comp_15523161517076118': () => this.sftpStreamReader(prop, metadata),
            'comp_15514269309566784': () => this.mqttConsumer(prop, metadata),
            'comp_15319949792766270': () => this.sftpMonitor(prop, metadata),
            'comp_15318104820833663': () => this.replaceText(prop, metadata),
            'comp_15317537372623480': () => this.hdfsReader(prop, metadata),
            'comp_16673643773836002': () => this.restAPIComponent(prop, metadata),
            'comp_15318104457935889': () => this.hdfsWriter(prop, metadata),
            'comp_15317537306302889': () => this.s3Reader(prop, metadata),
            'comp_17091158138578061': () => this.athenaReader(prop, metadata),
            'comp_15318103578744668': () => this.s3Writer(prop, metadata),
            'comp_15106536254503819': () => this.scheduler(prop, metadata),
            'comp_15318104765801242': () => this.splitComponent(prop, metadata),
            'comp_15318104715064503': () => this.aggregation(prop, metadata),
            'comp_15329651466817038': () => this.queryComponent(prop, metadata),
            'comp_16177135746554789': () => this.pandasQueryComponent(prop, metadata),
            'comp_15319949762978899': () => this.apiServerIngestion(prop, metadata),
            'comp_16188590124008978': () => this.apiServerIngestionPython(prop, metadata),
            'comp_16219384459566347': () => this.webhookListener(prop, metadata),
            'comp_15472114211486644': () => this.awsSnsMonitor(prop, metadata),
            'comp_16155148334872675': () => this.awsKinesis(prop, metadata),
            'comp_15475320479332786': () => this.gcsMonitor(prop, metadata),
            'comp_15475345756755614': () => this.gcsReader(prop, metadata),
            'comp_15713826869805998': () => this.emailComponent(prop, metadata),
            'comp_15319949855262299': () => this.websocketProducer(prop, metadata),
            'comp_15319949819295806': () => this.websocketListener(prop, metadata),
            'comp_16317758033245659': () => this.tcpListener(prop, metadata),
            'comp_15318104958938863': () => this.dateFormatter(prop, metadata),
            'comp_15319949641608234': () => this.rModel(prop, metadata),
            'comp_15318105046662284': () => this.join(prop, metadata),
            'comp_15357252306661056': () => this.sqoop(prop, metadata),
            'comp_15478186197712307': () => this.customScript(prop, metadata),
            'comp_15464936690991417': () => this.customPythonScript(prop, metadata),
            'comp_15599026697223307': () => this.streamerComponent(prop, metadata),
            'comp_15607616233097688': () => this.notificationPublisher(prop, metadata),
            'comp_15623306287126431': () => this.notificationSubscriber(prop, metadata),
            'comp_16424008887458903': () => this.sandboxWriter(prop, metadata),
            'comp_16449201586344539': () => this.dslabRunner(prop, metadata),
            'comp_17501547932814032': () => this.dsLabCustomCode(prop, metadata),
            'comp_16675412095199783': () => this.autoMLRunner(prop, metadata),
            'comp_17043510388024738': () => this.jobTrigger(prop, metadata),
            'comp_16498468817701655': () => this.dlpComponent(prop, metadata),
            'comp_16502673664861011': () => this.rabbitMQConsumer(prop, metadata),
            'comp_16504342449773474': () => this.rabbitMQProducer(prop, metadata),
            'comp_15477932762561956': () => this.customScalaScript(prop, metadata),
            'comp_15319949680635820': () => this.sparkModel(prop, metadata),
            'comp_15415736045820945': () => this.pythonModel(prop, metadata),
            'comp_154157360458209451': () => this.pythonVideoModel(prop, metadata),
            'comp_154157360458209459': () => this.custompythonModel(prop, metadata), //python custom script for ITC.
            'comp_15397756183951040': () => this.dataPrepRunner(prop, metadata),
            'comp_16660814752246403': () => this.dataPreparation(prop, metadata),
            'comp_15429708103189102': () => this.fileSplitter(prop, metadata),
            'comp_15596271157114932': () => this.apiConnectors(prop, metadata),
            'comp_15456250333401748': () => this.ruleSplitter(prop, metadata),
            'comp_16926234005728078': () => this.alertComponent(prop, metadata),
            'comp_15458157747552150': () => this.storedProcedureRunner(prop, metadata),
            'comp_15615313728119513': () => this.flattenJson(prop, metadata),
            'comp_15317537306300903': () => this.mongoDBReader(prop, metadata),
            'comp_16496682602539790': () => this.mongoDBChangeStream(prop, metadata),
            'comp_16497625128304504': () => this.kafkaConsumer(prop, metadata),
            'comp_16577009148928117': () => this.kafkaProducer(prop, metadata),
            'comp_16497571506419526': () => this.mongoDBAggregation(prop, metadata),
            'comp_16189203547484122': () => this.mongoDBPythonReader(prop, metadata),
            'comp_16576228771485847': () => this.clickhouseProducer(prop, metadata),
            'comp_16577972728791416': () => this.clickhouseWriter(prop, metadata),
            'comp_16232387581854257': () => this.mongoDBPythonWriter(prop, metadata),
            'comp_16208848405744220': () => this.enrichmentComponent(prop, metadata),
            'comp_15451165139667573': () => this.mongoDBWriter(prop, metadata),
            'comp_15568858118113450': () => this.twitterScrapper(prop, metadata),
            'comp_15837406714346233': () => this.azureReader(prop, metadata),
            'comp_16266709797858383': () => this.azureDockerReader(prop, metadata),
            'comp_15837406714346200': () => this.azureMetadataReader(prop, metadata),
            'comp_15850510422115436': () => this.azureWriter(prop, metadata),
            'comp_15851222749607466': () => this.azureCosmosdbReader(prop, metadata),
            'comp_15851224029109783': () => this.azureCosmosdbWriter(prop, metadata),
            'comp_15958462550714816': () => this.eventhubSubscriber(prop, metadata),
            'comp_16110864826607933': () => this.eventhubPublisher(prop, metadata),
            'comp_16221054938327658': () => this.eventgridProducer(prop, metadata),
            'comp_16738668355077191': () => this.schemaValidation(prop, metadata),
            'comp_17385927532235290': () => this.schemaValidation(prop, metadata),
            'comp_16763555854324801': () => this.sandBoxReader(prop, metadata),
            'comp_16807661150324312': () => this.dataGenerator(prop, metadata),
            'comp_17182791090952225': () => this.gcsSparkReader(prop, metadata),
            'comp_17192215773462123': () => this.pySparkReader(prop, metadata),
            'comp_17186193483737459': () => this.gcsSparkWriter(prop, metadata),
            'comp_17199176465546235': () => this.pysparkWriter(prop, metadata),
            'comp_17223247132412538': () => this.pysaprkScript(prop, metadata),
            'comp_17248291043644198': () => this.bigQeuryReader(prop, metadata),
            'comp_17276943594572924': () => this.bigSparkQeuryReader(prop, metadata),
            'comp_17440953566979071': () => this.pinotReader(prop, metadata),
            'comp_17440962999474407': () => this.pinotWriter(prop, metadata),
            'comp_17361568916223939': () => this.agent(prop, metadata),
            'comp_17580923344224224': () => this.datalakeReader(prop, metadata),
            'comp_17580923582235263': () => this.datalakeWriter(prop, metadata),
            'comp_17689098882203565': () => this.deltaReader(prop, metadata),
            'comp_dbsync': () => this.dbSyncEvent(prop, metadata)
        };

        if (components.hasOwnProperty(id)) {
            const response = components[id]();
            return { success: true, data: response };
        } else if (formdata.data.uiJson.data.type.componentGroup === 'Custom') {
            const response = this.customComponent(prop, metadata);
            return { success: true, data: response };
        }
        return { success: false };
    }


}
