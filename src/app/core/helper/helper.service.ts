
import { Injectable } from '@angular/core';
import { SnackBarService } from './snack-bar.service';

@Injectable()
export class HelperService {

    constructor(private snackbar: SnackBarService) { }

    removeKeyFromObject(data: any, key: string) {
        Object.keys(data).forEach(_key => _key === key ? delete data[key] : '');
        return data;
    }

    removeUndefinedFromObject(data: any) {
        Object.keys(data).forEach(_key => {
            if (data[_key] && typeof (data[_key]) === 'object') {
                this.removeUndefinedFromObject(data[_key]);
            } else {
                data[_key] === undefined ? delete data[_key] : '';
            }
        });
        return data;
    }

    removeUndefinedFromObjectArray(data: any) {
        data.forEach(d => {
            Object.keys(d).forEach(_key => {
                if (typeof (d[_key]) === 'object') {
                    this.removeUndefinedFromObject(d[_key]);
                } else {
                    d[_key] === undefined ? delete d[_key] : '';
                }
            });
        })
        return data;
    }

    getUniqueId() {
        return 'xxxx-xxxx-4xxx-yxxx-xxxx'.replace(/[xy]/g, function (c) {
            const r = Math.random() * 16 | 0,
                v = c === 'x' ? r : r & 0x3 | 0x8;
            return v.toString(16);
        });
    }

    /** Filter valid object based on required keys */
    filterItems(data: Array<any>, requiredKeys: Array<string>) {
        const result = [];
        data.forEach(sc => {
            let isObjectValid = true;
            for (const key of requiredKeys) {
                if (!sc[key]) {
                    isObjectValid = false;
                    break;
                }
            }
            if (isObjectValid) {
                result.push(sc);
            }
        });
        return result;
    }

    filterSortTask(data: Array<any>) {
        const result = {};
        data.forEach(d => {
            if (d.order && d.sortKey) {
                result[d.sortKey] = d.order
            }
        })
        return result;
    }

    filterJoinTask(data: Array<any>) {
        const result = {
            leftColumn: [],
            rightColumn: []
        }
        if (data.length > 0) {
            for (const item of data) {
                result.leftColumn.push(item.leftColumns)
                result.rightColumn.push(item.rightColumns)
            }
        }
        return result;
    }

    filterIterable(data: Array<any>, keys: Array<string>) {
        let flag = true;
        const result = [];
        if (data && data.length > 0) {
            data.forEach((sc) => {
                if (sc.hasOwnProperty('pyw_name')) {
                    if (!(sc['pyw_aliasName'] === '' && sc['pyw_name'] === '' && sc['pyw_colType'] === '') &&
                        !(sc['pyw_aliasName'] === null && sc['pyw_name'] === null && sc['pyw_colType'] === null)) {
                        result.push(sc);
                        for (const key of keys) {
                            if (sc[key] === "" || sc[key] === null) {
                                const missingKey = ((key === 'pyw_name') ? 'Name' : ((key === 'pyw_aliasName') ? 'Alias Name' : 'Column Type'));
                                this.snackbar.open('Specify ' + missingKey + ' in Selected Columns', 'Try Again!', { type: 'error' });
                                flag = false;
                                return;
                            }
                        }
                    }
                }
                else if (sc.hasOwnProperty('ip')) {
                    if (!(sc['ip'] === '' && sc['hostnames'] === '') &&
                        !(sc['ip'] === null && sc['hostnames'] === null)) {
                        result.push(sc);
                        for (const key of keys) {
                            if (sc[key] === "" || sc[key] === null) {
                                const missingKey = ((key === 'ip') ? 'IP' : 'Host Names');
                                this.snackbar.open('Specify ' + missingKey + ' in Host Aliases', 'Try Again!', { type: 'error' });
                                flag = false;
                                return;
                            }
                        }
                    }
                }
                else if (sc.hasOwnProperty('paramKey')) {
                    if (!(sc['paramKey'] === '' && sc['paramValue'] === '') &&
                        !(sc['paramKey'] === null && sc['paramValue'] === null)) {
                        result.push(sc);
                        for (const key of keys) {
                            if (sc[key] === "" || sc[key] === null) {
                                const missingKey = ((key === 'paramKey') ? 'Key' : 'Value');
                                this.snackbar.open('Specify ' + missingKey + ' in Params', 'Try Again!', { type: 'error' });
                                flag = false;
                                return;
                            }
                        }
                    }
                }
                else if (sc.hasOwnProperty('headerKey')) {
                    if (!(sc['headerKey'] === '' && sc['headerValue'] === '') &&
                        !(sc['headerKey'] === null && sc['headerValue'] === null)) {
                        result.push(sc);
                        for (const key of keys) {
                            if (sc[key] === "" || sc[key] === null) {
                                const missingKey = ((key === 'headerKey') ? 'Key' : 'Value');
                                this.snackbar.open('Specify ' + missingKey + ' in Headers', 'Try Again!', { type: 'error' });
                                flag = false;
                                return;
                            }
                        }
                    }
                }
                else if (sc.hasOwnProperty('body_key')) {
                    if (!(sc['body_key'] === '' && sc['body_value'] === '') &&
                        !(sc['body_key'] === null && sc['body_value'] === null)) {
                        result.push(sc);
                        for (const key of keys) {
                            if (sc[key] === "" || sc[key] === null) {
                                const missingKey = ((key === 'body_key') ? 'Key' : 'Value');
                                this.snackbar.open('Specify ' + missingKey + ' in Data', 'Try Again!', { type: 'error' });
                                flag = false;
                                return;
                            }
                        }
                    }
                }
                else if (!(sc['aliasName'] === '' && sc['name'] === '' && sc['colType'] === '') &&
                    !(sc['aliasName'] === null && sc['name'] === null && sc['colType'] === null)) {
                    result.push(sc);
                    for (const key of keys) {
                        if (sc[key] === "" || sc[key] === null) {
                            const missingKey = ((key === 'name') ? 'Name' : ((key === 'aliasName') ? 'Alias Name' : 'Column Type'));
                            this.snackbar.open('Specify ' + missingKey + ' in Selected Columns', 'Try Again!', { type: 'error' });
                            flag = false;
                            return;
                        }
                    }
                }
            });
        }
        return flag ? result : ['false'];
    }

    filterEmailInput(data: Array<any>, keys: Array<string>) {
        let flag = true;
        const result = [];
        data.forEach((sc) => {
            if (!(sc['path'] === '' && sc['inputVariable'] === '' && sc['dataType'] === '') &&
                !(sc['path'] === null && sc['inputVariable'] === null && sc['dataType'] === null)) {
                result.push(sc);
                for (const key of keys) {
                    if (sc[key] === "" || sc[key] === null) {
                        const missingKey = ((key === 'inputVariable') ? 'Input Variable' : ((key === 'path') ? 'Path' : 'Data Type'));
                        this.snackbar.open('Specify ' + missingKey + ' in Selected Columns', 'Try Again!', { type: 'error' });
                        flag = false;
                        return;
                    }
                }
            }
            else {
            }
        });
        return flag ? result : ['false'];
    }

    getGroupedData(arr, key) {
        return arr.reduce((h, a) => Object.assign(h, { [a[key]]: (h[a[key]] || []).concat(a) }), {});
    }

    trimObject(obj) {
        for (const key in obj) {
            if (obj[key] != null) {
                if (obj[key] != null && typeof (obj[key]) !== 'string' && obj[key].length > 0) {
                    this.trimArray(obj[key]);
                } else if (key != 'short' && key !== 'dataType' && key !== 'replacementData' && key !== 'reverseOrder' && key !== 'regEx' && key !== 'defaultValue') {
                    obj[key] = obj[key].trim();
                }
            }
        }
        return obj;
    }

    trimArray(array) {

        for (let i = 0; i < array.length; i++) {
            if (typeof (array[i]) === 'string') {
                array[i] = array[i].trim();
            } else {
                array[i] = this.trimObject(array[i]);
            }
        }
        return array;
    }

    trimData(data) {
        for (const key in data) {
            if (key !== 'zone') {
                if (typeof (data[key]) === 'string' && key !== 'zone') {
                    data[key] = data[key].trim();
                } else if (data[key]?.length > 0) {
                    data[key] = this.trimArray(data[key]);
                } else {
                    data[key] = this.trimObject(data[key]);
                }
            }
        }
        return data;
    }

    generateJsonSchema(data) {
        const schema: JSONSchema = {
            $schema: "schema",
            type: 'object',
            properties: {},
            required: []
        };
        for (const key in data[0]) {
            if (data[0].hasOwnProperty(key)) {
                const propertyValue = data[0][key];
                const propertyType = typeof propertyValue;
                let format = ''
                if (propertyType === 'string') {
                    const date = new Date(propertyValue)
                    if (!isNaN(date.getTime())) {
                        format = 'date'
                    }
                }
                const propertySchema: JSONSchema = {
                    type: '',
                };
                if (propertyType === 'string') {
                    propertySchema.type = 'string';
                    if (format === 'date')
                        propertySchema.format = 'date';
                } else if (propertyType === 'number') {
                    propertySchema.type = 'number';
                } else if (propertyType === 'boolean') {
                    propertySchema.type = 'boolean';
                } else if (propertyType === 'object' && Array.isArray(propertyValue)) {
                    propertySchema.type = 'array';
                    propertySchema.items = this.generateJsonSchema(propertyValue[0]);
                } else if (propertyType === 'object' && propertyValue) {
                    propertySchema.type = 'object';
                    propertySchema.properties = this.generateJsonSchema([propertyValue]);
                    propertySchema.required = Object.keys(propertyValue);
                } else if (propertyType === 'function') {
                    continue;
                }
                schema.properties[key] = propertySchema;
                if (!(propertyType === 'object' && Array.isArray(propertyValue))) {
                    schema.required?.push(key);
                }
            }
        }

        for (const key in schema.properties) {
            const enumvalue = []
            const numbers = [];
            for (let i = 0; i < data.length; i++) {
                const element = data[i];
                if (schema.properties[key].type === 'string') {
                    if (element[key]) {
                        const value = (typeof element[key] === 'string') ? element[key].trim() : element[key];
                        const idx = enumvalue.findIndex(v => v === value)
                        idx === -1 ? enumvalue.push(value) : enumvalue
                        if (schema.properties[key].format === 'date') {
                            const minDate = enumvalue.reduce((minDate, currentDate) => (currentDate < minDate ? currentDate : minDate));
                            const maxDate = enumvalue.reduce((maxDate, currentDate) => (currentDate > maxDate ? currentDate : maxDate));
                            schema.properties[key].minimum = minDate;
                            schema.properties[key].maximum = maxDate;
                        } else {
                            schema.properties[key].enum = enumvalue;
                        }
                    }
                } if (schema.properties[key].type === 'number') {
                    const idx = numbers.findIndex(v => v === element[key])
                    idx === -1 ? numbers.push(element[key]) : numbers
                    schema.properties[key].mininum = Math.min(...numbers);
                    schema.properties[key].maximum = Math.max(...numbers);
                }
            }
        }

        return schema;
    }
}

interface JSONSchema {
    $schema?: string;
    type: string;
    format?: string;
    mininum?: number;
    maximum?: number;
    enum?: string[];
    properties?: { [key: string]: any };
    items?: JSONSchema;
    required?: string[];
}