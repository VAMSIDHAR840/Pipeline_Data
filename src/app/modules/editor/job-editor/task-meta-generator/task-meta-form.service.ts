import { Injectable } from '@angular/core';
import { JobEditorService } from '../job-editor.service';

@Injectable()
export class TaskMetaFormService {

  constructor(private jobEditorService: JobEditorService) { }

  fileTypes = ['fileTypeCSV', 'dataTypeJson', 'fileTypeParquet', 'dataTypeAvro', 'fileTypeXML', 'fileTypeORC']

  /**
      * Set property values to the iterable data
      * @param propertyObj
      * @param metadata
      * @param key
      */
  private setIterableProperties(propertyObj, metadata, key) {
    if (metadata[key]) {
      for (let i = 0; i < metadata[key].length - 1; i++) {
        const propertyArray = JSON.stringify({ properties: propertyObj.properties[0] });
        propertyObj.properties.push(JSON.parse(propertyArray).properties);
      }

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
  }

  // Azure Blob Reader
  private azureBlobReader(properties, obj) {
    const metadata = obj.taskMetaData;
    let newControlSet = [];
    const idx = properties.findIndex((prop) => prop.key === 'fileFormat');
    const fileKey = this.fileTypes.find(key => key in metadata.fileFormat);
    let optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
    if (optionIndex !== -1) {
      newControlSet = properties[idx].options[optionIndex]['controlSet'];
      properties.splice(idx, 0, ...newControlSet);
    }
    const idx1 = properties.findIndex((prop) => prop.key === 'readDir');
    let optionIndex2 = properties[idx1].options.findIndex(o => o.key === metadata.readDir);
    let newControlSet_dir = [];
    if (optionIndex2 !== -1 && !metadata.readDir) {
      newControlSet_dir = properties[idx1].options[optionIndex2]['controlSet'];
      properties.splice(idx1, 0, ...newControlSet_dir);
    }
    const idx3 = properties.findIndex((prop) => prop.key === 'readUsing');
    let optionIndex3 = properties[idx3].options.findIndex(o => o.key === metadata.readUsing);
    let newControlSet_readUsing = [];
    if (optionIndex3 !== -1) {
      newControlSet_readUsing = properties[idx3].options[optionIndex3]['controlSet'];
      properties.splice(idx3, 0, ...newControlSet_readUsing);
    }
    const headerIdx = properties.findIndex(p => p.key === 'header')
    if (headerIdx > -1 && !metadata.fileFormat.header && properties[headerIdx]) {
      const headerOptionIndex = properties[headerIdx]?.options?.findIndex(o => o.key === properties[headerIdx]?.value)
      if (headerOptionIndex > -1) {
        const headerControlSet = properties[headerIdx].options[headerOptionIndex]['controlSet'];
        properties.splice(headerIdx, 0, ...headerControlSet);
      }
    }
    properties.forEach(element => {
      switch (element.key) {
        case 'readUsing': element.value = metadata.readUsing; break;
        case 'accountName': element.value = metadata.accountName; break;
        case 'clientID': element.value = metadata.clientID; break;
        case 'tenantID': element.value = metadata.tenantID; break;
        case 'accountKey': element.value = metadata.accountKey; break;
        case 'container': element.value = metadata.container; break;
        case 'blobName': element.value = metadata.blobName; break;
        case 'readDir': element.value = metadata.readDir; break;
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
        case 'fileFormat': element.value = metadata.fileFormat ? fileKey : metadata.fileFormat; break;
        // CSV
        case 'header': element.value = metadata.fileFormat?.header; break;
        case 'separator': element.value = metadata.separator; break;
        case 'customHeader': element.value = metadata.fileFormat?.customHeader; break;
        case 'inferSchema': element.value = metadata.fileFormat?.inferSchema; break;
        // JSON
        case 'multiline': element.value = (metadata.fileFormat?.multiline === 'true' ? true : false); break;
        case 'charset': element.value = metadata.fileFormat?.charset; break;
        // AVRO
        case 'compressionCodec': element.value = metadata.fileFormat?.compressionCodec;
          break;
        case 'compressionLevel': element.value = metadata.fileFormat?.compressionLevel;
          if (metadata.fileFormat?.compressionCodec === 'deflate') {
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
        case 'fileTypeXML': element.value = metadata.fileFormat?.fileTypeXML; break;
        case 'joinRowTags': element.value = metadata.fileFormat?.joinRowTags; break;
        case 'compression': element.value = metadata.fileFormat?.compression; break;
        case 'rootTag': element.value = metadata.fileFormat?.rootTag; break;
        case 'rowTags': element.value = metadata.fileFormat?.rowTags; break;
        // ALL CASE PATH NEEDED
        case 'path': element.value = metadata.fileFormat?.path; break;
        case 'query': element.value = metadata.query; break;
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

  // hdfs Reader
  private hdfsReader(properties, obj) {
    const metadata = obj.taskMetaData;
    let newControlSet = [];
    let fileKey;
    if (metadata.fileFormat) {
      fileKey = this.fileTypes.find(key => key in metadata.fileFormat);
      const idx = properties.findIndex((prop) => prop.key === 'fileFormat');
      fileKey = this.fileTypes.find(key => key in metadata.fileFormat);
      const optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
      if (optionIndex !== -1) {
        newControlSet = properties[idx].options[optionIndex]['controlSet'];
        properties.splice(idx, 0, ...newControlSet);
      }
    }
    const headerIdx = properties.findIndex(p => p.key === 'header')
    if (headerIdx > -1 && !metadata.fileFormat.header && properties[headerIdx]) {
      const headerOptionIndex = properties[headerIdx]?.options?.findIndex(o => o.key === properties[headerIdx]?.value)
      if (headerOptionIndex > -1) {
        const headerControlSet = properties[headerIdx].options[headerOptionIndex]['controlSet'];
        properties.splice(headerIdx, 0, ...headerControlSet);
      }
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
          if (metadata.partitionColumns && metadata.partitionColumns.length > 0) {
            metadata.partitionColumns.forEach(pc => {
              if (typeof (metadata.partitionColumns[0]) === 'object') {
                pcObject.push(pc);
              } else {
                pcObject.push({ name: pc })
              }
            });
          }
          metadata.partitionColumns = pcObject;
          element = this.setIterableProperties(properties.filter(prp => prp.key === 'partitionColumns')[0], metadata, 'partitionColumns'); break;
        case 'fileFormat': element.value = metadata.fileFormat ? fileKey : metadata.fileFormat; break;
        // CSV
        case 'header': element.value = metadata.fileFormat?.header; break;
        case 'separator': element.value = metadata.separator; break;
        case 'customHeader': element.value = metadata.fileFormat?.customHeader; break;
        case 'inferSchema': element.value = metadata.fileFormat?.inferSchema; break;
        // JSON
        case 'multiline': element.value = (metadata.fileFormat?.multiline === 'true' ? true : false); break;
        case 'charset': element.value = metadata.fileFormat?.charset; break;
        // AVRO
        case 'compressionCodec': element.value = metadata.fileFormat?.compressionCodec; break;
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
        case 'fileTypeXML': element.value = metadata.fileFormat?.fileTypeXML; break;
        case 'joinRowTags': element.value = metadata.fileFormat?.joinRowTags; break;
        case 'compression': element.value = metadata.fileFormat?.compression; break;
        case 'rootTag': element.value = metadata.fileFormat?.rootTag; break;
        case 'rowTags': element.value = metadata.fileFormat?.rowTags; break;
        // ORC
        case 'pushdown': element.value = metadata.fileFormat?.pushdown; break;
        // ALL CASE PATH NEEDED
        case 'path': element.value = metadata.fileFormat?.path; break;
        case 'query': element.value = metadata.query; break;
      }
    });
    properties[properties.length] = {
      'isTempControl': true,
      'data': newControlSet,
      'order': properties.length,
    };
    return properties;
  }

  private gcsWriter(properties, obj) {
    const metadata = obj.taskMetaData;
    properties.forEach(element => {
      switch (element.key) {
        case 'gcsPrivateFile': element.value = metadata.gcsPrivateFile; break;
        case 'gcsFileName': element.value = metadata.gcsFileName; break;
        case 'gcsWriterSchema': element.value = metadata.gcsWriterSchema; break;
        case 'gcsWriterSchemaFileName': element.value = metadata.gcsWriterSchemaFileName; break;
        case 'gcsSaveMode': element.value = metadata.gcsSaveMode; break;
        case 'gcsPath': element.value = metadata.gcsPath; break;
        case 'gcsBucketName': element.value = metadata.gcsBucketName; break;
        case 'gcsFileFormat': element.value = metadata.gcsFileFormat; break;
        case 'partitionColumns':
          let pcObject = [];
          if (metadata.partitionColumns && metadata.partitionColumns.length > 0) {
            metadata.partitionColumns.forEach(pc => {
              if (typeof (metadata.partitionColumns[0]) === 'object') {
                pcObject.push(pc);
              } else {
                pcObject.push({ name: pc })
              }
            });
          }
          metadata.partitionColumns = pcObject;
          element = this.setIterableProperties(properties.filter(prp => prp.key === 'partitionColumns')[0], metadata, 'partitionColumns'); break;
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
      }
    });
    return properties;
  }

  private bigQueryReader(properties, obj) {
    const metadata = obj.taskMetaData;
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

  private gcsReader(properties, obj) {
    const metadata = obj.taskMetaData;
    let fileKey;
    let idx = properties.findIndex((prop) => prop.key === 'fileFormat');
    fileKey = this.fileTypes.find(key => key in metadata.fileFormat);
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
        case 'gcsPrivateFile': element.value = metadata.gcsPrivateFile; break;
        case 'gcsFileName': element.value = metadata.gcsFileName; break;
        case 'gcsPath': element.value = metadata.gcsPath; break;
        case 'gcsBucketName': element.value = metadata.gcsBucketName; break;
        // case 'fileFormat': element.value = metadata.fileFormat; break;
        case 'limit': element.value = metadata.limit; break;
        case 'readDir': element.value = metadata.readDir; break;
        case 'query': element.value = metadata.query; break;
        case 'partitionColumns':
          let pcObject = [];
          if (metadata.partitionColumns && metadata.partitionColumns.length > 0) {
            metadata.partitionColumns.forEach(pc => {
              if (typeof (metadata.partitionColumns[0]) === 'object') {
                pcObject.push(pc);
              } else {
                pcObject.push({ name: pc })
              }
            });
          }
          metadata.partitionColumns = pcObject;
          element = this.setIterableProperties(properties.filter(prp => prp.key === 'partitionColumns')[0], metadata, 'partitionColumns'); break;
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
        case 'fileFormat': element.value = metadata.fileFormat ? fileKey : metadata.fileFormat; break;
        // CSV
        case 'header': element.value = metadata.fileFormat?.header; break;
        case 'inferSchema': element.value = metadata.fileFormat?.inferSchema; break;
        case 'delimiter': element.value = metadata.fileFormat?.delimiter; break;
        case 'customHeader': element.value = metadata.fileFormat?.customHeader; break;
        // JSON
        case 'multiline': element.value = (metadata.fileFormat?.multiline === 'true' ? true : false); break;
        case 'charset': element.value = metadata.fileFormat?.charset; break;
        // AVRO
        case 'compressionCodec': element.value = metadata.fileFormat?.compressionCodec;
          break;
        case 'compressionLevel': element.value = metadata.fileFormat?.compressionLevel;
          if (metadata.fileFormat?.compressionCodec === 'deflate') {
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
        case 'fileTypeXML': element.value = metadata.fileFormat?.fileTypeXML; break;
        case 'joinRowTags': element.value = metadata.fileFormat?.joinRowTags; break;
        case 'compression': element.value = metadata.fileFormat?.compression; break;
        case 'rootTag': element.value = metadata.fileFormat?.rootTag; break;
        case 'rowTags': element.value = metadata.fileFormat?.rowTags; break;
        // ORC
        case 'pushdown': element.value = metadata.fileFormat?.pushdown; break;
      }
    });
    properties[properties.length] = {
      'isTempControl': true,
      'data': newControlSet,
      'order': properties.length,
    };
    return properties;
  }

  // Mongodb Reader
  private mongoDBReader(properties, obj) {
    const metadata = obj.taskMetaData;
    let newControlSet = [];
    let idx = properties.findIndex((prop) => prop.key === 'connectionType');
    let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.connectionType);
    newControlSet = properties[idx].options[optionIndex]['controlSet'];
    properties.splice(idx, 0, ...newControlSet);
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
        case 'mongodbReaderSchema': element.value = metadata.mongodbReaderSchema; break;
        case 'mongodbReaderSchemaFileName': element.value = metadata.mongodbReaderSchemaFileName; break;
        case 'mongodbReaderPartitionColumn': element.value = metadata.mongodbReaderPartitionColumn; break;
        case 'isClusterSharded': element.value = metadata.isClusterSharded ? metadata.isClusterSharded : false; break;
        case 'params': element.value = metadata.params; break;
        case 'mongoReaderConnectionString': element.value = metadata.mongoReaderConnectionString; break;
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

  private rdbmsReader(properties, obj) {
    const metadata = obj.taskMetaData;
    let newControlSet = [];
    let newControlSetPC = [];
    let newControlSetSF = [];
    if (metadata.createPartition) {
      let idx = properties.findIndex((prop) => prop.key === 'createPartition');
      let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.createPartition); //createPartition is true
      newControlSet = properties[idx].options[optionIndex]['controlSet'];
      properties.splice(idx, 0, ...newControlSet);
      if (metadata.partitionBy === 'Index') {
        let optionIndexPC = newControlSet[0].options.findIndex(k => k.key === 'Index');
        newControlSetPC = newControlSet[0].options[optionIndexPC]['controlSet'];
        properties.splice(idx, 0, ...newControlSetPC);
      }
    }
    if (metadata.driver === 'snowflake') {
      const idx2 = properties.findIndex((prop) => prop.key === 'driver');
      const optionIndex2 = properties[idx2].options.findIndex(o => o.key === 'snowflake');
      newControlSetSF = properties[idx2].options[optionIndex2]['controlSet'];
      properties.splice(idx2, 0, ...newControlSetSF);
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
        case 'createPartition': element.value = metadata.createPartition; break;
        case 'partitionBy': element.value = metadata.partitionBy; break;
        case 'partitionColumn': element.value = metadata.partitionColumn; break;
        case 'fetchSize': element.value = metadata.fetchSize; break;
        case 'executeOnServer': element.value = metadata.executeOnServer; break;
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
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
    return properties;
  }

  private s3Reader(properties, obj) {
    const metadata = obj.taskMetaData;
    let newControlSet = [];
    let fileKey;
    if (metadata.fileFormat) {
      let idx = properties.findIndex((prop) => prop.key === 'fileFormat');
      fileKey = this.fileTypes.find(key => key in metadata.fileFormat);
      let optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
      if (optionIndex !== -1) {
        newControlSet = properties[idx].options[optionIndex]['controlSet'];
        if (newControlSet) {
          properties.splice(idx, 0, ...newControlSet);
        }
      }
    }
    const idx = properties.findIndex((prop) => prop.key === 'snsTrigger');
    const optionIndex = properties[idx]?.options.findIndex(o => o.key === metadata?.snsTrigger);
    let newControlSet_sns = [];
    if (optionIndex !== -1 && !metadata.snsTrigger && properties[idx]) {
      newControlSet_sns = properties[idx].options[optionIndex]['controlSet'];
      properties.splice(idx, 0, ...newControlSet_sns);
    }
    const headerIdx = properties.findIndex(p => p.key === 'header')
    if (headerIdx > -1 && !metadata.fileFormat.header && properties[headerIdx]) {
      const headerOptionIndex = properties[headerIdx]?.options?.findIndex(o => o.key === properties[headerIdx]?.value)
      if (headerOptionIndex > -1) {
        const headerControlSet = properties[headerIdx].options[headerOptionIndex]['controlSet'];
        properties.splice(headerIdx, 0, ...headerControlSet);
      }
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
          if (metadata.partitionColumns && metadata.partitionColumns.length > 0) {
            metadata.partitionColumns.forEach(pc => {
              if (typeof (metadata.partitionColumns[0]) === 'object') {
                pcObject.push(pc);
              } else {
                pcObject.push({ name: pc })
              }
            });
          }
          metadata.partitionColumns = pcObject;
          element = this.setIterableProperties(properties.filter(prp => prp.key === 'partitionColumns')[0], metadata, 'partitionColumns'); break;
        case 'fileFormat': element.value = metadata.fileFormat ? fileKey : metadata.fileFormat; break;
        // CSV
        case 'header': element.value = metadata.fileFormat?.header; break;
        case 'inferSchema': element.value = metadata.fileFormat?.inferSchema; break;
        case 'delimiter': element.value = metadata.fileFormat?.delimiter; break;
        case 'customHeader': element.value = metadata.fileFormat?.customHeader; break;
        // JSON
        case 'multiline': element.value = (metadata.fileFormat?.multiline === 'true' ? true : false); break;
        case 'charset': element.value = metadata.fileFormat?.charset; break;
        // AVRO
        case 'compressionCodec': element.value = metadata.fileFormat?.compressionCodec;
          break;
        case 'compressionLevel': element.value = metadata.fileFormat?.compressionLevel;
          if (metadata.fileFormat?.compressionCodec === 'deflate') {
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
        case 'fileTypeXML': element.value = metadata.fileFormat?.fileTypeXML; break;
        case 'joinRowTags': element.value = metadata.fileFormat?.joinRowTags; break;
        case 'compression': element.value = metadata.fileFormat?.compression; break;
        case 'rootTag': element.value = metadata.fileFormat?.rootTag; break;
        case 'rowTags': element.value = metadata.fileFormat?.rowTags; break;
        // ORC
        case 'pushdown': element.value = metadata.fileFormat?.pushdown; break;
        // ALL CASE PATH NEEDED
        case 'path': element.value = metadata.fileFormat?.path; break;
        case 'query': element.value = metadata.query; break;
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

  private esReader(properties, obj) {
    const metadata = obj.taskMetaData;
    properties.forEach(element => {
      switch (element.key) {
        case 'host': element.value = metadata?.host ? metadata.host : metadata.esNode['0'].host; break;
        case 'port': element.value = metadata?.port ? metadata.port : metadata.esNode['0'].port; break;
        case 'esIndexId': element.value = metadata.esIndexId; break;
        case 'esResourceType': element.value = metadata.esResourceType; break;
        case 'isDateRichTrue': element.value = metadata.isDateRichTrue; break;
        case 'esReaderUser': element.value = metadata.esReaderUser; break;
        case 'esReaderPassword': element.value = metadata.esReaderPassword; break;
        case 'query': element.value = metadata.query; break;
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
      }
    });
    return properties;
  }

  private azureWriter(properties, obj) {
    const metadata = obj.taskMetaData;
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
        case 'container': element.value = metadata.container; break;
        case 'blobName': element.value = metadata.blobName; break;
        case 'format': element.value = metadata.format; break;
        case 'saveMode': element.value = metadata.saveMode; break;
        case 'AzureWriteTaskSchema': element.value = metadata.AzureWriteTaskSchema; break;
        case 'AzureWriteTaskSchemaFileName': element.value = metadata.AzureWriteTaskSchemaFileName; break;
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
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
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

  // Es writer 
  private esWriter(properties, obj) {
    const metadata = obj.taskMetaData;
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
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
      }
    });
    return properties;
  }

  // Hdfs writer 
  private hdfsWriter(properties, obj) {
    const metadata = obj.taskMetaData;
    properties.forEach(element => {
      switch (element.key) {
        case 'host': element.value = metadata.host; break;
        case 'port': element.value = metadata.port; break;
        case 'table': element.value = metadata.table; break;
        case 'zone': element.value = metadata.zone; break;
        case 'hdfsWriterSchema': element.value = metadata.hdfsWriterSchema; break;
        case 'hdfsWriterSchemaFileName': element.value = metadata.hdfsWriterSchemaFileName; break;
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
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
      }
    });
    return properties;
  }

  // Mongo Writer
  private mongoDBWriter(properties, obj) {
    const metadata = obj.taskMetaData;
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
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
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

  // RDBMS Writer
  private rdbmsWriter(properties, obj) {
    const metadata = obj.taskMetaData;
    let newControlSet1 = [];
    let newControlSet2 = [];
    if (metadata.saveMode === 'Upsert') {
      const idx1 = properties.findIndex((prop) => prop.key === 'saveMode');
      const optionIndex1 = properties[idx1].options.findIndex(o => o.key === 'Upsert');
      newControlSet1 = properties[idx1].options[optionIndex1]['controlSet'];
      properties.splice(idx1, 0, ...newControlSet1);
    }
    if (metadata.driver === 'snowflake') {
      const idx2 = properties.findIndex((prop) => prop.key === 'driver');
      const optionIndex2 = properties[idx2].options.findIndex(o => o.key === 'snowflake');
      newControlSet2 = properties[idx2].options[optionIndex2]['controlSet'];
      properties.splice(idx2, 0, ...newControlSet2);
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
        case 'ddlQuery': element.value = metadata.ddlQuery; break;
        case 'compositeKey': element.value = metadata.compositeKey; break;
        case 'sortColumn': element.value = metadata.sortColumn; break;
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
    if (metadata.driver === 'snowflake') {
      properties[properties.length] = {
        'isTempControl': true,
        'data': newControlSet2,
        'order': properties.length,
      };
    }
    return properties;
  }

  // S3 writer
  private s3Writer(properties, obj) {
    const metadata = obj.taskMetaData;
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
        case 'writerFileType': element.value = metadata.writerFileType; break;
        case 'writerSaveMode': element.value = metadata.writerSaveMode; break;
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
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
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

  private dateFormatter(properties, obj) {
    const metadata = obj.taskMetaData;
    properties.forEach(element => {
      switch (element.key) {
        case 'dateColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'dateColumns')[0], metadata, 'dateColumns'); break;
      }
    });
    return properties;
  }

  private alterColumns(properties, obj) {
    const metadata = obj.taskMetaData;
    properties.forEach(element => {
      switch (element.key) {
        case 'alterColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'alterColumns')[0], metadata, 'alterColumns'); break;
      }
    });
    return properties;
  }

  private selectColumns(properties, obj) {
    const metadata = obj.taskMetaData;
    properties.forEach(element => {
      switch (element.key) {
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
      }
    });
    return properties;
  }

  private aggregationTask(properties, obj) {
    const actualControls = JSON.stringify(properties[1].properties[0]);
    const metadata = obj.taskMetaData;
    metadata.aggregation.forEach((column, ind) => {
      const copyControl = Object.assign([], JSON.parse(actualControls));
      if (ind !== 0) {
        properties[1].properties.push(copyControl);
      } else {
        properties[1].properties[0][0].value = column.fieldName;
        properties[1].properties[0][1].value = column.operation;
        properties[1].properties[0][2].value = column.alias;
      }
      copyControl[0].value = column.fieldName;
      copyControl[1].value = column.operation;
      copyControl[2].value = column.alias;
      if (column.operation === 'count greater than' || column.operation === 'count greater than equal to' || column.operation === 'count less than' ||
        column.operation === 'count less than equal to' || column.operation === 'count equal to' || column.operation === 'count not equal to' ||
        column.operation === 'sum greater than' || column.operation === 'sum greater than equal to' || column.operation === 'sum less than' ||
        column.operation === 'sum less than equal to' || column.operation === 'sum equal to' || column.operation === 'sum not equal to') {
        const idx = copyControl[1].options.findIndex(prop => prop.key === column.operation)
        const newcontrolSet = copyControl[1].options[idx].controlSet;
        newcontrolSet.forEach(nc => {
          switch (nc.key) {
            case 'compareValue': nc.value = column.compareValue; break;
            case 'dataType': nc.value = column.dataType; break;
          }
        });
        properties[1].properties[ind].splice(properties[1].properties[ind].length - 1, 0, ...newcontrolSet);
        properties[1].properties[ind][properties[1].properties[ind].length] = {
          'isTempControl': true,
          'data': newcontrolSet,
          'order': newcontrolSet.length
        };
      }
    })
    properties.forEach(element => {
      switch (element.key) {
        case 'groupByColumns': element.value = metadata.groupByColumns; break;
        case 'aggregation': element = properties.aggregation; break;
      }
    });
    return properties;
  }

  private formulaTask(properties, obj) {
    const actualControls = JSON.stringify(properties[0].properties[0]);
    obj.taskMetaData.formula.forEach((column, ind) => {
      let newcontrolSet;
      const copyControl = Object.assign([], JSON.parse(actualControls));
      if (ind !== 0) {
        properties[0].properties.push(copyControl);
      } else {
        properties[0].properties[0][0].value = column.fieldName;
        properties[0].properties[0][1].value = column.formulaType;
        properties[0].properties[0][2].value = column.outputFieldName;
      }
      copyControl[0].value = column.fieldName;
      copyControl[1].value = column.formulaType;
      copyControl[2].value = column.outputFieldName;
      switch (column.formulaType) {
        case 'Math':
          newcontrolSet = copyControl[1].options[copyControl[1].options.findIndex(prop => prop.key === 'Math')].controlSet;
          newcontrolSet.forEach(nc => {
            switch (nc.key) {
              case 'operation': nc.value = column.operation;
                if (column.operation == 'pow(x,y)' || column.operation == 'round(x,y)') {
                  const nestedControl_ = newcontrolSet[0].options[newcontrolSet[0].options.findIndex(o => o.key === column.operation)].controlSet;
                  nestedControl_.forEach(ctrl => {
                    switch (ctrl.key) {
                      case 'secondArgs': ctrl.value = column.secondArgs; break;
                    }
                  });
                  newcontrolSet.splice(newcontrolSet.length, 0, ...nestedControl_);
                  newcontrolSet[newcontrolSet.length] = {
                    'isTempControl1': true,
                    'data': nestedControl_,
                    'order': newcontrolSet.length
                  };
                }
                properties[0].properties[ind].splice(properties[0].properties[ind].length - 1, 0, ...newcontrolSet);
                properties[0].properties[ind][properties[0].properties[ind].length] = {
                  'isTempControl': true,
                  'data': newcontrolSet,
                  'order': newcontrolSet.length
                };
                break;
            }
          });
          break;
        case 'String':
          newcontrolSet = copyControl[1].options[copyControl[1].options.findIndex(prop => prop.key === 'String')].controlSet;
          newcontrolSet.forEach(nc => {
            switch (nc.key) {
              case 'operation': nc.value = column.operation;
                if (column.operation == 'firstOccurence(x,y)' || column.operation == 'replace(x,y,z)' || column.operation == 'substring(x,y,z)' || column.operation == 'lpad(x,y,z)' || column.operation == 'rpad(x,y,z)') {
                  const nestedControl_ = newcontrolSet[0].options[newcontrolSet[0].options.findIndex(o => o.key === column.operation)].controlSet;
                  if (column.operation == 'firstOccurence(x,y)') {
                    nestedControl_.forEach(ctrl => {
                      switch (ctrl.key) {
                        case 'secondArgs': ctrl.value = column.secondArgs; break;
                      }
                    });
                  }
                  else {
                    nestedControl_.forEach(ctrl => {
                      switch (ctrl.key) {
                        case 'secondArgs': ctrl.value = column.secondArgs; break;
                        case 'thirdArgs': ctrl.value = column.thirdArgs; break;
                      }
                    });
                  }
                  newcontrolSet.splice(newcontrolSet.length, 0, ...nestedControl_);
                  newcontrolSet[newcontrolSet.length] = {
                    'isTempControl1': true,
                    'data': nestedControl_,
                    'order': newcontrolSet.length
                  };
                }
                properties[0].properties[ind].splice(properties[0].properties[ind].length - 1, 0, ...newcontrolSet);
                properties[0].properties[ind][properties[0].properties[ind].length] = {
                  'isTempControl': true,
                  'data': newcontrolSet,
                  'order': newcontrolSet.length
                };
                break;
            }
          });
          break;
        case 'Bitwise':
          newcontrolSet = copyControl[1].options[copyControl[1].options.findIndex(prop => prop.key === 'Bitwise')].controlSet;
          newcontrolSet.forEach(nc => {
            switch (nc.key) {
              case 'operation': nc.value = column.operation;
                if (column.operation == 'shiftLeft(x,y)' || column.operation == 'shiftRight(x,y)') {
                  const nestedControl_ = newcontrolSet[0].options[newcontrolSet[0].options.findIndex(o => o.key === column.operation)].controlSet;
                  nestedControl_.forEach(ctrl => {
                    switch (ctrl.key) {
                      case 'secondArgs': ctrl.value = column.secondArgs; break;
                    }
                  });
                  newcontrolSet.splice(newcontrolSet.length, 0, ...nestedControl_);
                  newcontrolSet[newcontrolSet.length] = {
                    'isTempControl1': true,
                    'data': nestedControl_,
                    'order': newcontrolSet.length
                  };
                }
                properties[0].properties[ind].splice(properties[0].properties[ind].length - 1, 0, ...newcontrolSet);
                properties[0].properties[ind][properties[0].properties[ind].length] = {
                  'isTempControl': true,
                  'data': newcontrolSet,
                  'order': newcontrolSet.length
                };
                break;
            }
          });
          break;
        default: break;
      }

    })
    return properties;
  }

  private queryTask(properties, obj) {
    const metadata = obj.taskMetaData;
    properties.forEach(element => {
      switch (element.key) {
        case 'query': element.value = metadata.query; break;
        case 'tableName': element.value = metadata.tableName; break;
        case 'schemaFileName': element.value = metadata.schemaFileName; break;
        case 'schema': element.value = metadata.schema; break;
      }
    });
    return properties;
  }

  private joinTask(properties, obj) {
    const metadata = obj.taskMetaData;
    let metadataValue = {
      joinColumns: []
    };
    const idx = properties.findIndex(p => p.key == 'joinColumns');
    if (idx > -1) {
      const iterableFormProp = properties[properties.findIndex(p => p.key === 'joinColumns')]?.properties;
      const formkey = iterableFormProp[0][0].key;
      const formvalue = iterableFormProp[0][1].key;
      if (metadata.leftColumns.length > 0 && metadata.rightColumns.length > 0) {
        metadata.leftColumns.forEach((item, idx) => {
          let dataObj = {}
          dataObj[formkey] = item
          dataObj[formvalue] = metadata.rightColumns[idx]
          metadataValue.joinColumns.push(dataObj);
        })
      }
    }
    properties.forEach(element => {
      switch (element.key) {
        case 'joinType': element.value = metadata.joinType; break;
        case 'joinColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'joinColumns')[0], metadataValue, 'joinColumns'); break;
      }
    });
    return properties;
  }

  private filterTask(properties, obj) {
    const actualControls = JSON.stringify(properties[0].properties[0]);
    const metadata = obj.taskMetaData;
    metadata.filters.forEach((column, ind) => {
      const copyControl = Object.assign([], JSON.parse(actualControls));
      if (ind !== 0) {
        properties[0].properties.push(copyControl);
      } else {
        properties[0].properties[0][0].value = column.fieldName;
        properties[0].properties[0][1].value = column.condition;
        properties[0].properties[0][2].value = column.logicalCondition;
      }
      copyControl[0].value = column.fieldName;
      copyControl[1].value = column.condition;
      copyControl[2].value = column.logicalCondition;
      if (column.condition === 'greater than' || column.condition === 'greater than equal to' || column.condition === 'less than' ||
        column.condition === 'less than equal to' || column.condition === 'equals' || column.condition === 'not equals') {
        const idx = copyControl[1].options.findIndex(prop => prop.key === column.condition)
        const newcontrolSet = copyControl[1].options[idx].controlSet;
        newcontrolSet.forEach(nc => {
          switch (nc.key) {
            case 'compareValue': nc.value = column.compareValue; break;
            case 'dataType': nc.value = column.dataType; break;
          }
        });
        properties[0].properties[ind].splice(properties[0].properties[ind].length - 1, 0, ...newcontrolSet);
        properties[0].properties[ind][properties[0].properties[ind].length] = {
          'isTempControl': true,
          'data': newcontrolSet,
          'order': newcontrolSet.length
        };
      }
    })
    return properties;
  }

  // Custom Task
  private customTask(properties, obj) {
    const metadata = obj.taskMetaData;
    properties.forEach(element => {
      switch (element.key) {
        case 'componentName': element.value = metadata.componentName; break;
        case 'componentData': element.value = JSON.stringify(metadata.componentData); break;
      }
    });
    return properties;
  }

  private sortTask(properties, obj) {
    const metadata = obj.taskMetaData;
    let metadataValue = {
      colsToSortWithOrder: []
    };
    const idx = properties.findIndex(p => p.key == 'colsToSortWithOrder');
    if (idx > -1) {
      const iterableFormProp = properties[properties.findIndex(p => p.key === 'colsToSortWithOrder')]?.properties;
      const formkey = iterableFormProp[0][0].key;
      const formvalue = iterableFormProp[0][1].key;
      if (metadata.colsToSortWithOrder) {
        const keys = Object.keys(metadata.colsToSortWithOrder);
        for (const key of keys) {
          let dataObj = {}
          dataObj[formkey] = key
          dataObj[formvalue] = metadata.colsToSortWithOrder[key]
          metadataValue.colsToSortWithOrder.push(dataObj);
        }
      }
    }
    properties.forEach(element => {
      switch (element.key) {
        case 'colsToSortWithOrder': element = this.setIterableProperties(properties.filter(prp => prp.key === 'colsToSortWithOrder')[0], metadataValue, 'colsToSortWithOrder'); break;
      }
    });
    return properties;
  }


  private kafkaProducer(properties, obj) {
    const metadata = obj.taskMetaData;
    let newControlSet1 = [];
    let newControlSet2 = [];
    if (metadata.securityType === 'ssl') {
      let idx = properties.findIndex((prop) => prop.key === 'securityType');
      let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.securityType);
      newControlSet2 = properties[idx].options[optionIndex]['controlSet'];
      properties.splice(idx, 0, ...newControlSet2);
    }
    if (metadata.isExternal) {
      let idx = properties.findIndex((prop) => prop.key === 'isExternal');
      let optionIndex = properties[idx].options.findIndex(o => o.key === metadata.isExternal);
      newControlSet1 = properties[idx].options[optionIndex]['controlSet'];
      properties.splice(idx, 0, ...newControlSet1);
    }
    properties.forEach(element => {
      switch (element.key) {
        case 'config': element.value = metadata.config; break;
        case 'topicName': element.value = metadata.topicName; break;
        case 'isExternal': element.value = metadata.isExternal; break;
        case 'bootstrapServers': element.value = metadata.bootstrapServers; break;
        case 'securityType': element.value = metadata.securityType; break;
        case 'trustStoreLocation': element.value = metadata.trustStoreLocation; break;
        case 'trustStorePassword': element.value = metadata.trustStorePassword; break;
        case 'keyStoreLocation': element.value = metadata.keyStoreLocation; break;
        case 'keyStorePassword': element.value = metadata.keyStorePassword; break;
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
    if (metadata.securityType === 'ssl') {
      properties[properties.length] = {
        'isTempControl1': true,
        'data': newControlSet2,
        'order': properties.length,
      };
    }
    return properties;
  }

  private sandboxWriter(properties, obj) {
    const metadata = obj.taskMetaData;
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
        case 'sandboxWriterDisplayName': element.value = metadata.sandboxWriterDisplayName; break;
        case 'sandboxWriterSchemaFileName': element.value = metadata.sandboxWriterSchemaFileName; break;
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

  private sandboxReader(properties, obj) {
    const metadata = obj.taskMetaData;
    let newControlSet1 = [];
    let newControlSet2 = [];
    let fileKey
    const storageIdx = properties.findIndex((prop) => prop.key === 'sandboxReaderStorageType');
    if (storageIdx > -1 && properties[storageIdx] && properties[storageIdx].isContainsNestedControl) {
      const ind = properties[storageIdx].options.findIndex(p => p.key === metadata.sandboxReaderStorageType);
      newControlSet1 = properties[storageIdx].options[ind]['controlSet'];
      properties.splice(0, 0, ...newControlSet1);
    }
    const idx = properties.findIndex((prop) => prop.key === 'fileFormat');
    if (idx > -1) {
      fileKey = this.fileTypes.find(key => key in metadata.fileFormat);
      const optionIndex = properties[idx].options.findIndex(o => o.key === fileKey);
      if (optionIndex !== -1) {
        newControlSet2 = properties[idx].options[optionIndex]['controlSet'];
        if (newControlSet2) {
          properties.splice(idx, 0, ...newControlSet2);
        }
      }
    }
    const headerIdx = properties.findIndex(p => p.key === 'header')
    if (headerIdx > -1 && !metadata.fileFormat.header && properties[headerIdx]) {
      const headerOptionIndex = properties[headerIdx]?.options?.findIndex(o => o.key === properties[headerIdx]?.value)
      if (headerOptionIndex > -1) {
        const headerControlSet = properties[headerIdx].options[headerOptionIndex]['controlSet'];
        properties.splice(headerIdx, 0, ...headerControlSet);
      }
    }
    properties.forEach(element => {
      switch (element.key) {
        case 'sandboxReaderStorageType': element.value = metadata.sandboxReaderStorageType; break;
        case 'sandboxReader3BucketName': element.value = metadata.sandboxReader3BucketName; break;
        case 'sandboxReaderZone': element.value = metadata.sandboxReaderZone; break;
        case 'sandboxReadTaskId': element.value = metadata.sandboxReadTaskId; break;
        case 'sandboxReaderTable': element.value = metadata.sandboxReaderTable; break;
        case 'sandboxReaderNetworkPath': element.value = metadata.sandboxReaderNetworkPath; break;
        case 'fileFormat': element.value = metadata.fileFormat ? fileKey : metadata.fileFormat; break;
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
        // case 'sandboxReaderPartitionColumns':
        //   let pcObject = [];
        //   metadata.sandboxReaderPartitionColumns.forEach(pc => {
        //     if (typeof (metadata.sandboxReaderPartitionColumns[0]) === 'object') {
        //       pcObject.push(pc);
        //     } else {
        //       pcObject.push({ name: pc })
        //     }
        //   });
        //   metadata.sandboxReaderPartitionColumns = pcObject;
        //   element = this.setIterableProperties(properties.filter(prp => prp.key === 'sandboxReaderPartitionColumns')[0], metadata, 'sandboxReaderPartitionColumns'); break;
        // CSV
        case 'header': element.value = metadata.fileFormat?.header; break;
        case 'sandboxReaderSeparator': element.value = metadata.sandboxReaderSeparator; break;
        case 'customHeader': element.value = metadata.fileFormat.customHeader; break;
        case 'inferSchema': element.value = metadata.fileFormat?.inferSchema; break;
        // JSON
        case 'multiline': element.value = (metadata.fileFormat?.multiline === 'true' ? true : false); break;
        case 'charset': element.value = metadata.fileFormat?.charset; break;
        // AVRO
        case 'compressionCodec': element.value = metadata.fileFormat?.compressionCodec;
          break;
        case 'compressionLevel': element.value = metadata.fileFormat?.compressionLevel;
          if (metadata.fileFormat?.compressionCodec === 'deflate') {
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
        case 'fileTypeXML': element.value = metadata.fileFormat?.fileTypeXML; break;
        case 'joinRowTags': element.value = metadata.fileFormat?.joinRowTags; break;
        case 'compression': element.value = metadata.fileFormat?.compression; break;
        case 'rootTag': element.value = metadata.fileFormat?.rootTag; break;
        case 'rowTags': element.value = metadata.fileFormat?.rowTags; break;
        // ORC
        case 'pushdown': element.value = metadata.fileFormat?.pushdown; break;
        // ALL CASE PATH NEEDED
        case 'path': element.value = metadata.fileFormat?.path; break;

        case 'sandboxReaderS3AccessKey': element.value = metadata.sandboxReaderS3AccessKey; break;
        case 'sandboxReaderS3SecretKey': element.value = metadata.sandboxReaderS3SecretKey; break;
        case 'sandboxReaderQuery': element.value = metadata.sandboxReaderQuery; break;
      }
    });
    if (metadata.sandboxReaderStorageType) {
      properties[properties.length] = {
        'isTempControl': true,
        'data': newControlSet1,
        'order': properties.length,
      };
    }
    if (metadata.fileFormat) {
      properties[properties.length] = {
        'isTempControl1': true,
        'data': newControlSet2,
        'order': properties.length,
      };
    }
    return properties;
  }

  private pySparkTask(properties, obj) {
    const metadata = obj.taskMetaData;
    properties.forEach(element => {
      switch (element.key) {
        case 'pySparkProjectId': element.value = metadata.pySparkProjectId; break;
        case 'pySparkScriptId': element.value = metadata.pySparkScriptId; break;
        case 'pySparkScript': element.value = metadata.pySparkScript; break;
        case 'pySparkExternalLibrary': element.value = metadata.pySparkExternalLibrary; break;
        case 'pySparkFunctionName': element.value = metadata.pySparkFunctionName; break;
        case 'pySparkInputData': let tempMetadata = Object.assign({}, metadata);
          tempMetadata.pySparkInputData = JSON.parse(tempMetadata.pySparkInputData);
          element = this.setIterableProperties(properties.filter(prp => prp.key === 'pySparkInputData')[0], tempMetadata, 'pySparkInputData'); break;
      }
    });
    return properties;
  }

  private scriptExcecutorTask(properties, obj) {
    const metadata = obj.taskMetaData;
    let newControlSet;
    if (metadata.git_conf === 'Personal') {
      let ind = properties[0].options.findIndex(p => p.key === metadata.git_conf);
      newControlSet = properties[0].options[ind]['controlSet'];
      properties.splice(0, 0, ...newControlSet);
    }
    properties.forEach(element => {
      switch (element.key) {
        case 'git_conf': element.value = metadata.git_conf; break;
        case 'script_type': element.value = metadata.script_type; break;
        case 'start_script': element.value = metadata.start_script; break;
        case 'start_function': element.value = metadata.start_function; break;
        case 'repository': element.value = metadata.repository; break;
        case 'git_url': element.value = metadata.git_url; break;
        case 'userName': element.value = metadata.userName; break;
        case 'token': element.value = metadata.token; break;
        case 'branch': element.value = metadata.branch; break;
        case 'argumemnts': let tempMetadata = Object.assign({}, metadata);
          tempMetadata.argumemnts = JSON.parse(tempMetadata.argumemnts);
          element = this.setIterableProperties(properties.filter(prp => prp.key === 'argumemnts')[0], tempMetadata, 'argumemnts'); break;
      }
    });
    properties[properties.length] = {
      'isTempControl': true,
      'data': newControlSet,
      'order': properties.length,
    };

    return properties;
  }

  // Athena reader 
  private athenaReader(properties, obj) {
    const metadata = obj.taskMetaData;
    properties.forEach(element => {
      switch (element.key) {
        case 'athenaAccessKey': element.value = metadata.athenaAccessKey; break;
        case 'athenaSecretKey': element.value = metadata.athenaSecretKey; break;
        case 'athenaTableName': element.value = metadata.athenaTableName; break;
        case 'athenaDatabaseName': element.value = metadata.athenaDatabaseName; break;
        case 'zone': element.value = metadata.zone; break;
        case 'athenaQuery': element.value = metadata.athenaQuery; break;
        case 'queryLocation': element.value = metadata.queryLocation; break;
        case 'dataSource': element.value = metadata.dataSource; break;
        case 'workGroup': element.value = metadata.workGroup; break;
        case 'limit': element.value = metadata.limit; break;
      }
    });
    return properties;
  }

  private datalakeWriter(properties, obj) {
    const metadata = obj.taskMetaData;
    properties.forEach(element => {
      switch (element.key) {
        case 'schema': element.value = metadata.schema; break;
        case 'writerFileType': element.value = metadata.writerFileType; break;
        case 'writerSaveMode': element.value = metadata.writerSaveMode; break;
        case 'lakeWriterSchema': element.value = metadata.lakeWriterSchema; break;
        case 'lakeWriterSchemaFileName': element.value = metadata.lakeWriterSchemaFileName; break;
        case 'table': element.value = metadata.table; break;
        case 'dbName': element.value = metadata.dbName; break;
        case 'selectedColumns': element = this.setIterableProperties(properties.filter(prp => prp.key === 'selectedColumns')[0], metadata, 'selectedColumns'); break;
        case 'hudiWriteOperation': element.value = metadata.hudiWriteOperation; break;
        case 'hudiRecordKey': element.value = metadata.hudiRecordKey; break;
        case 'hudiPreCombineKey': element.value = metadata.hudiPreCombineKey; break;
        case 'hudiTableWriteType': element.value = metadata.hudiTableWriteType; break;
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
    return properties
  }

  private datalakeReader(properties, obj) {
    const metadata = obj.taskMetaData;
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

  // Task Generator
  generate(id, prop, formdata) {
    const metadata = formdata.data.data;
    const tasks = {
      'task_16722208319337300': () => this.hdfsReader(prop, metadata), // HDFS Reader
      'task_16722237978536342': () => this.mongoDBReader(prop, metadata), // Mongo Reader
      'task_16722243226854614': () => this.rdbmsReader(prop, metadata), // RDBMS Reader
      'task_16722260008056727': () => this.s3Reader(prop, metadata), // S3 Reader
      'task_16722315045651978': () => this.esReader(prop, metadata), // ES Reader
      'task_16749730293616676': () => this.sandboxReader(prop, metadata), // Azure Blob Reader
      'task_16722275102116714': () => this.azureBlobReader(prop, metadata), // Azure Blob Reader
      'task_17096156336328786': () => this.athenaReader(prop, metadata), // Athena Reader
      'task_17409959737472397': () => this.gcsReader(prop, metadata), // GCS Reader
      'task_17410110696087037': () => this.bigQueryReader(prop, metadata), // Big Query Reader
      'task_17727237977537347': () => this.datalakeReader(prop, metadata), // Big Query Reader

      'task_16722346154233076': () => this.azureWriter(prop, metadata), // Azure Writer
      'task_16722350906501698': () => this.esWriter(prop, metadata), // ES Writer
      'task_16722885073219185': () => this.hdfsWriter(prop, metadata), // HDFS Writer
      'task_16722889300219724': () => this.mongoDBWriter(prop, metadata), // Mongo Writer
      'task_16722905053795209': () => this.rdbmsWriter(prop, metadata), // RDBMS Writer
      'task_16722910931521137': () => this.s3Writer(prop, metadata), // S3 Writer
      'task_16749735282983302': () => this.sandboxWriter(prop, metadata), // Sandbox Writer
      'task_16749753509486823': () => this.kafkaProducer(prop, metadata), // S3 Writer
      'task_17409960534877210': () => this.gcsWriter(prop, metadata), // GCS Writer
      'task_17479767574777277': () => this.datalakeWriter(prop, metadata), // GCS Writer

      'task_16739611075653423': () => this.alterColumns(prop, metadata), // Alter Columns
      'task_16739612412695457': () => this.selectColumns(prop, metadata), // Select Columns
      'task_16739622871191806': () => this.dateFormatter(prop, metadata), // Date formatter
      'task_16740418505223969': () => this.queryTask(prop, metadata), // Query Task
      'task_16740463586382286': () => this.filterTask(prop, metadata), // Filter Task
      'task_16741035664679525': () => this.joinTask(prop, metadata), // Join Task
      'task_16741291102997552': () => this.aggregationTask(prop, metadata), // Aggregation Task
      'task_16740726915517104': () => this.formulaTask(prop, metadata), // Formula Task
      'task_16747998512838783': () => this.sortTask(prop, metadata), // Formula Task
      'task_16783408734227114': () => this.pySparkTask(prop, metadata), // Formula Task
      'task_17077248286398152': () => this.scriptExcecutorTask(prop, metadata), // Formula Task

    };

    if (tasks.hasOwnProperty(id)) {
      const response = tasks[id]();
      return { success: true, data: response };
    } else if (metadata.componentType === 'custom') {
      const response = this.customTask(prop, metadata);
      return { success: true, data: response };
    }
    return { success: false };
  }
}
