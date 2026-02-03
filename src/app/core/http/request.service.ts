import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { Base64Service } from '../../shared/service/base64.service';

@Injectable()
export class HttpRequestService {
    isDevMode: boolean = true;
    constructor(private http: HttpClient, private base64service: Base64Service) {
        this.isDevMode = !environment.production;
    }

    /**
     * Invoke function should be able to handle any HTTP request based on the @params
     */
    invoke(params): Observable<any> {
        if (params) {
            const method = this.isDevMode ? params.method.toLowerCase() : params.method.toUpperCase();
            const { url, path, body, headers, query } = params;
            const requestURL = `${url}/${path}`;
            let request;
            let requestParams = new HttpParams();
            let contentType = (headers && headers.hasOwnProperty('Content-Type')) ? headers['Content-Type'] : 'application/json';
            //FOR PLATFORM SERVICE CALL...
            if (!this.isDevMode) {
                let requestHeaders = {};
                let bvz = window['BIZVIZ'];
                contentType = bvz ? 'application/x-www-form-urlencoded' : contentType;
                let base_url = window.parent['base_url'] || window['base_url'];
                let appRootPath = window.parent['appRootPath'] || window['appRootPath'];
                const req_url = window['req_url'];
                let reqServiceURL = '';
                let reqParams = {};
                if (!sessionStorage.bvz_token) {
                    contentType = 'application/x-www-form-urlencoded';
                    //  base_url = 'https://datacenter.labs.bdb.ai/cxf';
                    bvz = {
                        SDK: {
                            getAuthInfo: function () {
                                // return { "success": true, "user": { "id": 10026867, "userName": "Vamsidhar", "emailID": "vamsidhar.reddy@bdb.ai", "userType": 1, "uniqueId": "vamsidhar.reddy@bdb.ai", "fullName": "Vamsidhar Reddy G", "status": 1, "createdDate": 1766390953000, "lastUpdatedDate": 1766390953000, "spaceKey": "5349", "customproperties": "[]", "apiToken": "885fb8cace84a162d7516ba91a91e5d25349", "apiTokenUpdatedDate": 1766399470677, "noOfLoginFailure": 0, "passwordUpdatedDate": 1766390953802, "lastLoginDate": 1769075635374, "createdEmail": "6356958", "lite": false }, "status": 0, "noOfCores": 80, "spaceKey": "5349", "authType": "ep", "authToken": "eyJzZXNpb25WYWxpZGF0ZSI6IiIsImRhdGUiOiIiLCJ1c2VyIjoiMTAwMjY4NjdfMSIsImFjdGl2ZVNlc3Npb24iOjMsInNwYWNlIjoiNTM0OSIsInVzZXJTZXNzaW9uIjoxLCJhbGciOiJIUzI1NiIsInppcCI6IkdaSVAifQ.H4sIAAAAAAAAADXSt5KrSABA0X9RvEzhzWYNSEALYdRDI0gorPBmcIJX7993kr3hjc-fS71Ul38vFEnSvMgLEXX55zKvye_KD1gmWlrZFTS806CsypiNfhxTxeCNJosRBlXhfunsbID_u9PeQQvJQ5ZvEYt_DARafsW4OpA5rI0aW5TV7Niqn2vVKpWL5U0VTYkJ7ws96k9fdfclV0QuZWMkcAJ1Nlm7kcD49Hhe_EwFDrEGaO7sK2FOVRmmCyKEfnzfuetupd86yUK5ppOhDRJmflhUP7c8vXHPJbfthB-ssW-9viF1xouA1Xxe6xBosvIexCybQ6C1uHtZ4mGoE5Tw2tF4DhaEB58VyhmzblB8lMnsxoy1FHGqkuS5kIQkBvKZQM9qTJAX2mq7ezxLLyo6mbHZ5rzudeuD7FBZy-9jxGCRoW6Vt1uI5F3mWMMVBx-Z1GQSzesn4kMJJ2-9kJk4e2o5-y6Gcm0PSPhL3df1qqZRGkXm4XW9MdJx-nZ7PYQAWUapuE_YQOMaewOv5Z2bKC2XfFrYh7rXTMjnTAqmJQfPyoJx27lq3TnQLiCR94l-haTgF9sDaNU7t6OI1u5tNzOZcw3i1Zl0A4Z7PTLh-SRByspzj_OdY4QgmU7KbB2a3voPN-Bvqero-Ci4zN82pqXK794TLP5dxN4ja0JbhPTBk8ujrq_3fFNe2TQwYohws6unc3P8dZFOXdsqLtklP7s6qVqLICUSmet72QXgy6Htgi7fx8b-oBW0KEBeud20QQuAR3T8DesMygiiYAry13E1z7-OOYaVLn__AwzujwvpAgAA.2shyI_bpURQ4DAmOhEpTPYpyTPjaIqkiqnOcyaaXAxk", "preference": { "id": 12345, "userID": { "id": 10026867, "userName": "Vamsidhar", "emailID": "vamsidhar.reddy@bdb.ai", "userType": 1, "uniqueId": "vamsidhar.reddy@bdb.ai", "fullName": "Vamsidhar Reddy G", "status": 1, "createdDate": 1766390953000, "lastUpdatedDate": 1766390953000, "spaceKey": "5349", "apiTokenUpdatedDate": 1766399470677, "noOfLoginFailure": 0, "passwordUpdatedDate": 1766390953802, "lastLoginDate": 1769075635374, "createdEmail": "6356958", "lite": false }, "themeID": { "id": 1340800, "title": "Default Theme", "headerBGColor": "#535454", "headerTextAndIconColor": "Rgba(255, 255, 255, 0.8)", "headerTextAndIconHoverColor": "#f6f6f6", "headerTextAndIconBGHoverColor": "#f6f6f6", "navBarBGColor": "#a9a9a9", "navBarTextAndIconColor": "#777", "navBarTextAndIconHoverColor": "#f6f6f6", "navBarTextAndIconBGHoverColor": "Rgba(0, 0, 0, 0.1)", "menuPanelBGColor": "#a9a9a9", "menuPanelTextAndIconColor": "#555555", "menuPanelTextAndIconHoverColor": "#222", "menuPanelTextAndIconBGHoverColor": "#f9f9f9", "contextMenuBGColor": "#ffffff", "contextMenuTextAndIconColor": "#444444", "contextMenuTextAndIconHoverColor": "#f9f9f9", "contextMenuTextAndIconBGHoverColor": "#3c8dbc", "treeSlideBarColor": "5px solid rgba(192,192,192,1)", "folderTextColor": "#000000", "spaceKey": "5349", "status": 0 } }, "licenceCount": 0, "isValidCoreLicense": true, "notificationCount": 0, "permissions": [{ "id": 1111034, "name": "Admin", "description": "Administration Permissions", "createdDate": 1766387677000, "remarks": "Administration Permissions", "permissionCategory": "ADMIN_MODULE", "nameId": "administration", "parentId": 0, "url": "../../modules/admin/admin.html#/", "spaceKey": "5349", "menuName": "Admin", "subMenu": "Administration", "menuDisplayType": 1, "icon": 998315, "pKey": 10005, "status": 1 }, { "id": 5633334864, "name": "Admin", "description": "Administration Permissions", "createdDate": 1767877372000, "remarks": "Administration Permissions", "permissionCategory": "ADMIN_MODULE", "nameId": "administration", "parentId": 0, "url": "../../modules/admin/admin.html#/", "spaceKey": "5349", "menuName": "Admin", "subMenu": "Administration", "menuDisplayType": 1, "icon": 998315, "pKey": 10005, "status": 1 }, { "id": 1107992, "name": "User", "description": "User Management", "createdDate": 1766387677000, "remarks": "User Management", "permissionCategory": "USER_MODULE", "nameId": "userManagement", "parentId": 0, "url": "../../modules/user-mgmt/user-mgmt.html#/", "spaceKey": "5349", "menuName": "User", "subMenu": "User Management", "menuDisplayType": 1, "icon": 898305, "pKey": 10001, "status": 1 }, { "id": 5633331852, "name": "User", "description": "User Management", "createdDate": 1767877372000, "remarks": "User Management", "permissionCategory": "USER_MODULE", "nameId": "userManagement", "parentId": 0, "url": "../../modules/user-mgmt/user-mgmt.html#/", "spaceKey": "5349", "menuName": "User", "subMenu": "User Management", "menuDisplayType": 1, "icon": 898305, "pKey": 10001, "status": 1 }, { "id": 1273139, "name": "BDB Form", "description": "BDB Form", "createdDate": 1766387678000, "remarks": "BDB Form", "permissionCategory": "BDDFORM_MODULE", "nameId": "bdbForm", "parentId": 0, "url": "../../forms/index.html", "spaceKey": "5349", "menuName": "BDB Form", "subMenu": "BDB Form", "menuDisplayType": 1, "icon": 829590, "pKey": 10195, "status": 1 }, { "id": 5633516567, "name": "BDB Form", "description": "BDB Form", "createdDate": 1767877373000, "remarks": "BDB Form", "permissionCategory": "BDDFORM_MODULE", "nameId": "bdbForm", "parentId": 0, "url": "../../forms/index.html", "spaceKey": "5349", "menuName": "BDB Form", "subMenu": "BDB Form", "menuDisplayType": 1, "icon": 829590, "pKey": 10195, "status": 1 }, { "id": 1127169, "name": "Data Pipeline", "description": "Data Pipeline", "createdDate": 1766387677000, "remarks": "Data Pipeline", "permissionCategory": "DATAPIPELINE_MODULE", "nameId": "datapipeline", "parentId": 0, "url": "../../datapipeline", "spaceKey": "5349", "menuName": "Data Pipeline", "subMenu": "Data Pipeline", "menuDisplayType": 1, "icon": 798406, "pKey": 10075, "status": 1 }, { "id": 5633351928, "name": "Data Pipeline", "description": "Data Pipeline", "createdDate": 1767877372000, "remarks": "Data Pipeline", "permissionCategory": "DATAPIPELINE_MODULE", "nameId": "datapipeline", "parentId": 0, "url": "../../datapipeline", "spaceKey": "5349", "menuName": "Data Pipeline", "subMenu": "Data Pipeline", "menuDisplayType": 1, "icon": 798406, "pKey": 10075, "status": 1 }, { "id": 1109019, "name": "Data Center", "description": "Data Center", "createdDate": 1766387677000, "remarks": "Data Center", "permissionCategory": "DATASOURCE_MODULE", "nameId": "dataManagement", "parentId": 0, "url": "../../modules/data-center/data-center.html", "spaceKey": "5349", "menuName": "Data Center", "subMenu": "Data Center", "menuDisplayType": 1, "icon": 798306, "pKey": 10002, "status": 1 }, { "id": 5633332856, "name": "Data Center", "description": "Data Center", "createdDate": 1767877372000, "remarks": "Data Center", "permissionCategory": "DATASOURCE_MODULE", "nameId": "dataManagement", "parentId": 0, "url": "../../modules/data-center/data-center.html", "spaceKey": "5349", "menuName": "Data Center", "subMenu": "Data Center", "menuDisplayType": 1, "icon": 798306, "pKey": 10002, "status": 1 }, { "id": 1113049, "name": "Designer", "description": "Dashboard Designer", "createdDate": 1766387677000, "remarks": "Dashboard Designer", "permissionCategory": "HTML5DESIGNER_MODULE", "nameId": "designer", "parentId": 0, "url": "../../views/designer/designhome.html", "spaceKey": "5349", "menuName": "Designer", "subMenu": "Dashboard Designer", "menuDisplayType": 1, "icon": 498314, "pKey": 10008, "status": 1 }, { "id": 5633336871, "name": "Designer", "description": "Dashboard Designer", "createdDate": 1767877372000, "remarks": "Dashboard Designer", "permissionCategory": "HTML5DESIGNER_MODULE", "nameId": "designer", "parentId": 0, "url": "../../views/designer/designhome.html", "spaceKey": "5349", "menuName": "Designer", "subMenu": "Dashboard Designer", "menuDisplayType": 1, "icon": 498314, "pKey": 10008, "status": 1 }, { "id": 1129190, "name": "Monitoring", "description": "Monitoring", "createdDate": 1766387677000, "remarks": "Monitoring", "permissionCategory": "MONITORING_MODULE", "nameId": "monitoring", "parentId": 0, "spaceKey": "5349", "menuName": "Monitoring", "subMenu": "Monitoring", "menuDisplayType": 1, "icon": 98408, "pKey": 101152, "status": 1 }, { "id": 5633353935, "name": "Monitoring", "description": "Monitoring", "createdDate": 1767877372000, "remarks": "Monitoring", "permissionCategory": "MONITORING_MODULE", "nameId": "monitoring", "parentId": 0, "spaceKey": "5349", "menuName": "Monitoring", "subMenu": "Monitoring", "menuDisplayType": 1, "icon": 98408, "pKey": 101152, "status": 1 }, { "id": 1128182, "name": "Data Agent", "description": "Data Agent", "createdDate": 1766387677000, "remarks": "Data Agent", "permissionCategory": "DATA_AGENT", "nameId": "dataagent", "parentId": 0, "spaceKey": "5349", "menuName": "Data Agent", "subMenu": "Data Agent", "menuDisplayType": 1, "icon": 98407, "pKey": 101145, "status": 1 }, { "id": 5633352932, "name": "Data Agent", "description": "Data Agent", "createdDate": 1767877372000, "remarks": "Data Agent", "permissionCategory": "DATA_AGENT", "nameId": "dataagent", "parentId": 0, "spaceKey": "5349", "menuName": "Data Agent", "subMenu": "Data Agent", "menuDisplayType": 1, "icon": 98407, "pKey": 101145, "status": 1 }, { "id": 1116075, "name": "Survey", "description": "Survey", "createdDate": 1766387677000, "remarks": "Survey", "permissionCategory": "SURVEY_MODULE", "nameId": "survey", "parentId": 0, "url": "../../views/survey/index.html#/", "spaceKey": "5349", "menuName": "Survey", "subMenu": "Survey", "menuDisplayType": 1, "icon": 98323, "pKey": 10013, "status": 1 }, { "id": 1125153, "name": "Data Science Labs", "description": "Data Science Labs", "createdDate": 1766387677000, "remarks": "Data Science Labs", "permissionCategory": "DATA_SCIENCE_LABS", "nameId": "Data Science Labs", "parentId": 0, "url": "../../datasciencelabs/index.html", "spaceKey": "5349", "menuName": "Data Science Labs", "subMenu": "Data Science Labs", "menuDisplayType": 1, "icon": 98317, "pKey": 1100113, "status": 1 }, { "id": 5633349920, "name": "Data Science Labs", "description": "Data Science Labs", "createdDate": 1767877372000, "remarks": "Data Science Labs", "permissionCategory": "DATA_SCIENCE_LABS", "nameId": "Data Science Labs", "parentId": 0, "url": "../../datasciencelabs/index.html", "spaceKey": "5349", "menuName": "Data Science Labs", "subMenu": "Data Science Labs", "menuDisplayType": 1, "icon": 98317, "pKey": 1100113, "status": 1 }], "spaces": [{ "spaceName": "devt-pipeline" }], "trees": [{ "isActive": 0, "active": 1, "id": 1352911, "parentId": { "isActive": 0, "active": 1, "favStatus": false, "isShared": true, "isScanned": 1, "docViewCount": 0, "isReportBurst": 0 }, "position": 2, "left": 1, "right": 14, "level": 0, "title": "My Documents", "type": "drive", "width": "1024", "height": "1024", "spaceKey": "5349", "status": 1, "favStatus": false, "mobileView": 0, "isShared": true, "isScanned": 0, "docViewCount": 0, "isReportBurst": 0 }, { "isActive": 0, "active": 1, "id": 1353923, "parentId": { "isActive": 0, "active": 1, "favStatus": false, "isShared": true, "isScanned": 1, "docViewCount": 0, "isReportBurst": 0 }, "position": 2, "left": 1, "right": 14, "level": 0, "title": "Public Documents", "type": "shared_folder", "width": "1024", "height": "1024", "spaceKey": "5349", "status": 1, "favStatus": false, "mobileView": 0, "isShared": true, "isScanned": 0, "docViewCount": 0, "isReportBurst": 0 }, { "isActive": 0, "active": 1, "id": 1354933, "parentId": { "isActive": 0, "active": 1, "favStatus": false, "isShared": true, "isScanned": 1, "docViewCount": 0, "isReportBurst": 0 }, "position": 2, "left": 1, "right": 14, "level": 0, "title": "System Documents", "type": "system", "width": "1024", "height": "1024", "spaceKey": "5349", "status": 1, "favStatus": false, "mobileView": 0, "isShared": true, "isScanned": 0, "docViewCount": 0, "isReportBurst": 0 }, { "isActive": 0, "active": 1, "id": 1355942, "parentId": { "isActive": 0, "active": 1, "favStatus": false, "isShared": true, "isScanned": 1, "docViewCount": 0, "isReportBurst": 0 }, "position": 2, "left": 1, "right": 14, "level": 0, "title": "Shared Documents", "type": "share_with_me", "width": "1024", "height": "1024", "spaceKey": "5349", "status": 1, "favStatus": false, "mobileView": 0, "isShared": true, "isScanned": 0, "docViewCount": 0, "isReportBurst": 0 }, { "isActive": 0, "active": 1, "parentId": { "isActive": 0, "active": 1, "favStatus": false, "isShared": true, "isScanned": 1, "docViewCount": 0, "isReportBurst": 0 }, "position": 2, "left": 1, "right": 14, "level": 0, "title": "System Documents", "type": "system", "width": "1024", "height": "1024", "spaceKey": "5349", "status": 1, "favStatus": false, "mobileView": 0, "isShared": true, "isScanned": 0, "docViewCount": 0, "isReportBurst": 0 }], "apiToken": false }
                            }
                        }
                    }
                    window.localStorage.bvz_token = bvz.SDK.getAuthInfo().authToken;
                    // window['appRootPath'] = 'https://datacenter.labs.bdb.ai/';
                    // window['bizviz_camelwebsocket'] = 'wss://datacenter.labs.bdb.ai/appws/bizviz-websocket';
                    window.sessionStorage.bvz_spacekey = bvz.SDK.getAuthInfo().spaceKey;
                    window.sessionStorage.bvz_userid = bvz.SDK.getAuthInfo().user.id;
                    // window.sessionStorage.bvz_authInfo = JSON.stringify(bvz.SDK.getAuthInfo());
                }
                if (req_url) {
                    reqServiceURL = base_url + req_url.datapipeline.datapipelineservice;
                } else {
                    if (body && (body.type === "googleanalyticsapiconnector" || body.type === "servicenowapiconnector" ||
                        body.hasOwnProperty('serviceId')) || (path &&
                            path.includes('loadPipelinePrivilege') || path.includes('sharepipelineservice')
                            || path.includes('loadJobPrivilege') || path.includes('shareJobService')
                            || path.includes('getusersfromgroups') || path.includes('getUsersList') || path.includes('/auth/logout') ||
                            path.includes('datamanagement/getAllDataSet') || path.includes('/files/getSandboxDatasetByType') || path.includes('/files/checkFileExists') || path.includes('/settings/getNodepools') || path.includes('/files/getAllDatasetHavingDataprep')
                            || path.includes('getprivilegedetails') || path.includes('getJobPrivilegeDetails') || path.includes('settings/getSecretSettings'))) {
                        reqServiceURL = base_url + path;
                    } else if (path.includes('files/getJobLogfile')) {
                        reqServiceURL = appRootPath + 'loadfiles/cxf' + path;
                    }
                    else {
                        reqServiceURL = params.byPassPlugsystem ? base_url + '/bizvizllm/llmService' : base_url + '/bizviz/pluginService';
                        // reqServiceURL = base_url + '/bizviz/pluginService'
                    }
                }
                if (bvz && bvz.SDK) {
                    const authDetails = bvz.SDK.getAuthInfo();
                    const workSpaceData = this.base64service.getWorkspace(authDetails);
                    if (authDetails) {
                        if ((headers?.docid && workSpaceData === undefined) || (headers?.docid && workSpaceData === '0_Default')) {
                            headers['docid'] = headers?.docid ? headers.docid?.split('_')[1] || '' : ''
                            requestHeaders = new HttpHeaders({
                                'Content-Type': contentType,
                                'authtoken': authDetails.authToken,
                                'docId': headers?.docid,
                                'spacekey': authDetails.spaceKey,
                                'userID': authDetails.user.id + '',
                            });
                        } else if ((headers?.docid && workSpaceData !== undefined) || (headers?.docid && workSpaceData !== '0_Default')) {
                            headers['docid'] = headers?.docid ? headers.docid?.split('_')[1] || '' : ''
                            requestHeaders = new HttpHeaders({
                                'Content-Type': contentType,
                                'authtoken': authDetails.authToken,
                                'docId': headers?.docid,
                                'spacekey': authDetails.spaceKey,
                                'userID': authDetails.user.id + '',
                                'workspacekey': workSpaceData.split('_')[0] + ''
                            });
                        } else if (workSpaceData === undefined || workSpaceData === '0_Default') {
                            requestHeaders = new HttpHeaders({
                                'Content-Type': contentType,
                                'authtoken': authDetails.authToken,
                                'spacekey': authDetails.spaceKey,
                                'userID': authDetails.user.id + ''
                            });
                        } else {
                            requestHeaders = new HttpHeaders({
                                'Content-Type': contentType,
                                'authtoken': authDetails.authToken,
                                'spacekey': authDetails.spaceKey,
                                'userID': authDetails.user.id + '',
                                'workspacekey': workSpaceData.split('_')[0] + ''
                            });
                        }
                        if (body && path.includes('/settings/getNodepools')) {
                            reqParams['data'] = JSON.stringify({ 'id': '', 'type': 166, 'status': 1, 'settings': '', });
                            reqParams['spacekey'] = authDetails.spaceKey
                            reqParams['serviceName'] = 'getSettings'
                            reqParams['consumerName'] = 'BIZVIZSETTINGS'
                        }
                        else if (body && (body.type === "googleanalyticsapiconnector" || body.type === "servicenowapiconnector"
                            || body.hasOwnProperty('serviceId') || path.includes('loadPipelinePrivilege') || path.includes('sharepipelineservice')
                            || path.includes('getusersfromgroups') || path.includes('getUsersList') || path.includes('/auth/logout')
                            || path.includes('loadJobPrivilege') || path.includes('shareJobService') || path.includes('getJobPrivilegeDetails') ||
                            path.includes('datamanagement/getAllDataSet') || path.includes('/files/getSandboxDatasetByType') || path.includes('/files/checkFileExists') || path.includes('/files/getAllDatasetHavingDataprep') ||
                            path.includes('getprivilegedetails'))) {
                            body.spacekey = authDetails.spaceKey;
                            reqParams = body;
                        } else if (path.includes('files/getJobLogfile')) { } else {
                            let reqBody = ''
                            if (params.byPassGateway) {
                                reqParams['isSecure'] = true;
                                reqParams['spacekey'] = authDetails.spaceKey;
                                reqBody = JSON.stringify(body);
                                reqParams['consumerName'] = params.consumerName ? params.consumerName : 'DATAPIPELINEAUTHENTICATION';
                                reqParams['serviceName'] = params.serviceName ? params.serviceName : 'datapipelinecall';
                                reqParams['loggedUser'] = authDetails.user.id
                            } else if (params.byPassPlugin) {
                                reqParams['consumerName'] = params.consumerName ? params.consumerName : 'DATAPIPELINEAUTHENTICATION';
                                reqParams['serviceName'] = params.serviceName ? params.serviceName : 'datapipelinecall';
                                reqParams['isSecure'] = true;
                                reqParams['spacekey'] = authDetails.spaceKey;
                                reqBody = JSON.stringify(body);
                                reqParams['loggedUser'] = authDetails.user.id
                            } else if (params.byPassPlugsystem) {
                                reqParams['serviceType'] = params.serviceType ? params.serviceType : 'datapipelinecall';
                                reqParams['spacekey'] = authDetails.spaceKey;
                                reqBody = JSON.stringify(body);
                            } else {
                                reqParams['consumerName'] = params.consumerName ? params.consumerName : 'DATAPIPELINEAUTHENTICATION';
                                reqParams['serviceName'] = params.serviceName ? params.serviceName : 'datapipelinecall';
                                reqParams['isSecure'] = true;
                                reqParams['spacekey'] = authDetails.spaceKey;
                                reqParams['url'] = '/bizviz/pluginService';
                                reqBody = JSON.stringify({
                                    'method': method,
                                    'path': path,
                                    'body': body || {}
                                });
                            }
                            reqParams['data'] = reqParams['serviceName'] === 'datapipelinecall' || reqParams['serviceName'] === 'updatePipelineWorkflow' || reqParams['serviceName'] === 'updatePipeline' || reqParams['serviceName'] === 'updateJobWorkflow' || reqParams['serviceName'] === 'updateJob' ? this.base64service.encode(reqBody) : reqBody;
                            reqParams['loggedUser'] = authDetails.user.id
                        }
                    }
                }
                if (query) {
                    for (const key in query) {
                        if (query.hasOwnProperty(key)) {
                            requestParams = requestParams.append(key, query[key]);
                        }
                    }
                }
                const requestOptions = {
                    headers: requestHeaders,
                    params: requestParams,
                };
                if (reqServiceURL && reqParams) {
                    request = this.http['post'](reqServiceURL, reqParams, requestOptions);
                }
                let requestBody = body; // application/x-www-form-urlencoded
                if (contentType === 'application/json') {
                    requestBody = JSON.stringify(body); // application/json
                }
                if (reqServiceURL && reqParams) {
                    request = this.http['post'](reqServiceURL, reqParams, requestOptions);
                } else if (method === 'get') {
                    request = this.http[method](requestURL, requestOptions);
                } else if (method === 'post' || method === 'put') {
                    request = this.http[method](
                        requestURL,
                        requestBody,
                        requestOptions,
                    );
                } else if (method === 'delete') {
                    request = this.http.request(method, requestURL, {
                        ...requestOptions,
                        body: requestBody,
                    });
                } else {
                    console.error('Unknown request method.');
                }
            }
            //FOR PIPELINE INTERNAL SERVICES... 
            else {
                let requestHeaders = new HttpHeaders();
                requestHeaders = requestHeaders.set('Content-Type', contentType);
                if (headers) {
                    for (const key in headers) {
                        if (headers.hasOwnProperty(key)) {
                            requestHeaders = requestHeaders.append(key, headers[key]);
                        }
                    }
                }
                if (query) {
                    for (const key in query) {
                        if (query.hasOwnProperty(key)) {
                            requestParams = requestParams.append(key, query[key]);
                        }
                    }
                }
                const requestOptions = {
                    headers: requestHeaders,
                    params: requestParams,
                };
                let requestBody = body; // application/x-www-form-urlencoded
                if (contentType === 'application/json') {
                    requestBody = JSON.stringify(body); // application/json
                }
                if (method === 'get') {
                    request = this.http[method](requestURL, requestOptions);
                } else if (method === 'post' || method === 'put') {
                    request = this.http[method](
                        requestURL,
                        requestBody,
                        requestOptions,
                    );
                } else if (method === 'delete') {
                    request = this.http.request(method, requestURL, {
                        ...requestOptions,
                        body: requestBody,
                    });
                } else {
                    console.error('Unknown request method.');
                }
            }
            return request;
        }
    }
}
