import { Injectable } from '@angular/core';
import { HttpRequestService } from '../../core/http/request.service';

@Injectable()
export class DBSyncService {
    private static url: string = window['base_url'];
    constructor(private http: HttpRequestService) {
    }

    getSettings() {
        const spacekey = sessionStorage['bvz_spacekey'];
        return this.http.invoke({
            method: 'GET',
            url: DBSyncService.url,
            path: ``,
            serviceName:"getAllDBSyncSettings",
            consumerName:"BIZVIZPIPELINE",
            body:{},
            byPassPlugin:true
        });
    }

    getSettingById(id) {
        // http://10.10.28.19:31629/api/v1/dbysnc/getSettings/dbsync16539144070926430
        const spacekey = sessionStorage['bvz_spacekey'];
        return this.http.invoke({
            method: 'GET',
            url: DBSyncService.url,
            path: `api/v1/dbysnc/getSettings/${id}`,
            byPassPlugin:true,
            serviceName:"getSettingsByConnectionId",
            consumerName:"BIZVIZPIPELINE",
            body:{"connectionId":id}
        });
    }
    toggleConnection(data) {
        data['spaceKey'] = sessionStorage.getItem('bvz_spacekey')
        return this.http.invoke({
            method: 'POST',
            url: DBSyncService.url,
            path: 'api/v1/dbysnc/sendSyncSettings',
            body: data,
            serviceName:"sendSyncSettings",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true
        });
    }

    updateSettings(data) {
        data['spaceKey'] = sessionStorage['bvz_spacekey'];
        data['createdBy'] = sessionStorage['bvz_userid'];
        return this.http.invoke({
            method: 'PUT',
            url: DBSyncService.url,
            path: 'api/v1/dbysnc/update',
            body: data,
            serviceName:"updateDBSync",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            headers:{"docid": data.pipelineId}
        });
    }

    createSettings(data) {
        data['spaceKey'] = sessionStorage['bvz_spacekey'];
        data['createdBy'] = sessionStorage['bvz_userid'];
        return this.http.invoke({
            method: 'POST',
            url: DBSyncService.url,
            path: 'api/v1/dbysnc/saveSettings',
            body: data,
            byPassPlugin:true,
            serviceName:"saveSyncSettings",
            consumerName:"BIZVIZPIPELINE"
        });
    }

    deleteSetting(id) {
        return this.http.invoke({
            method: 'DELETE',
            url: DBSyncService.url,
            path: `api/v1/dbysnc/deleteSettings/${id}`,
            body:{"connectionId":id},
            serviceName:"deleteDBSyncSettings",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true
        });
    }

    deletePod(id) {
        return this.http.invoke({
            method: 'DELETE',
            url: DBSyncService.url,
            path: `api/v1/pipeline/deletePod/${id}`
        });
    }

    getPipelinesUsingDBSync() {
        return this.http.invoke({
            method: "GET",
            url: DBSyncService.url,
            path: `/api/v1/dbysnc/getDbSyncPipelines/${sessionStorage['bvz_spacekey']}`,
            serviceName:"getDbSyncPipelines",
            consumerName:"BIZVIZPIPELINE",
            byPassPlugin:true,
            body:{}
        })
    }
    
    getSslCertificateFolder() {
        return this.http.invoke({
            method: 'POST',
            path: '/settings/getSecretSettings',
            body: { "type": "211" },
            byPassGateway: true,
            consumerName: 'BIZVIZSETTINGS',
            serviceName: 'getSettings',
        });
    }
}
