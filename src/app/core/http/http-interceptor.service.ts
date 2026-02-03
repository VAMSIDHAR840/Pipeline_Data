import { Injectable } from '@angular/core';
import {
    HttpEvent,
    HttpInterceptor,
    HttpHandler,
    HttpRequest,
    HttpResponse,
    HttpErrorResponse
} from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { map, throwError, Observable, catchError } from 'rxjs';
declare var tippy: any;

@Injectable()
export class HttpInterceptorService implements HttpInterceptor {

    private CryptoJS: any;
    private serverURL: string;
    isDevMode: boolean = true;
    authReq: HttpRequest<any>;

    constructor() {
        this.isDevMode = !environment.production;
        if (!this.isDevMode) {
            this.serverURL = parent.window['base_url'] || '';
            this.CryptoJS = parent.window['CryptoJS'] || window['CryptoJS'];
        }
    }

    getFormUrlEncoded(toConvert) {
        const formBody = [];
        for (const property in toConvert) {
            if (toConvert.hasOwnProperty(property)) {
                if (Array.isArray(toConvert[property])) {
                    const encodedKey = encodeURIComponent(property);
                    for (var ctr = 0, size = toConvert[property].length; ctr < size; ctr++) {
                        formBody.push(encodedKey + "[]=" + encodeURIComponent(toConvert[property][ctr]));
                    }
                } else {
                    const encodedKey = encodeURIComponent(property);
                    const encodedValue = encodeURIComponent(toConvert[property]);
                    formBody.push(encodedKey + '=' + encodedValue);
                }
            }
        }
        return formBody.join('&');
    }

    // code for encryption starts...

    private encryptText(data: any): any {
        let encryptedText: string;
        const secretKey: string = window.sessionStorage.getItem('bvz_encryptionKey');

        if (secretKey && data) {
            let key, encData;
            data = data.toString();
            try {
                key = this.CryptoJS.enc.Base64.parse(secretKey);
                encData = this.CryptoJS.TripleDES.encrypt(data, key, {
                    mode: this.CryptoJS.mode.ECB
                });
                encryptedText = encData.toString();
            } catch (err) {
                encryptedText = '{}';
            }
            return encryptedText;
        } else {
            return data;
        }
    }

    private getEncryptedObject(data: any): any {
        let encryptedText: string;
        const secretKey: string = window.sessionStorage.getItem('bvz_encryptionKey');

        data = this.getFormUrlEncoded(data);

        if (secretKey && data) {
            let key, encData;
            try {
                key = this.CryptoJS.enc.Base64.parse(secretKey);
                encData = this.CryptoJS.TripleDES.encrypt(data, key, {
                    mode: this.CryptoJS.mode.ECB
                });
                encryptedText = encData.toString();
            } catch (err) {
                encryptedText = '{}';
            }
            return encryptedText;
        } else {
            return data;
        }
    }

    private getDecryptedObject(response: any): any {
        let decryptedText: any;
        let resp: any;
        const secretKey: string = window.sessionStorage.getItem('bvz_encryptionKey');

        if (secretKey && response) {
            let key, decryptedData;
            let isString = false;
            try {
                if (typeof response === 'string') {
                    resp = JSON.parse(response);
                    isString = true;
                } else {
                    resp = response;
                }
                if (resp.data) {
                    key = this.CryptoJS.enc.Base64.parse(secretKey);
                    decryptedData = this.CryptoJS.TripleDES.decrypt(resp.data, key, {
                        mode: this.CryptoJS.mode.ECB
                    });
                    decryptedText = decryptedData.toString(this.CryptoJS.enc.Utf8);
                    if (!isString) {
                        decryptedText = JSON.parse(decryptedText);
                    }
                } else {
                    return resp;
                }
            } catch (err) {
                decryptedText = {};
            }
            return decryptedText;
        } else {
            return response;
        }
    }
    // code for encryption ends...

    private transformRequest(obj) {
        const str = [];
        for (const p in obj) {
            if (Array.isArray(obj[p])) {
                for (let ctr = 0, size = obj[p].length; ctr < size; ctr++) {
                    str.push(encodeURIComponent(p) + '[]=' + encodeURIComponent(obj[p][ctr]));
                }
            } else {
                str.push(encodeURIComponent(p) + '=' + encodeURIComponent(obj[p]));
            }
        }
        return str.join('&');
    }

    getRequestHeader(): any {
        const spacekey = this.encryptText(window.sessionStorage.getItem('bvz_spacekey'));
        const userid = this.encryptText(window.sessionStorage.getItem('bvz_userid'));

        return {
            authtoken: window.localStorage.getItem('bvz_token'),
            spacekey: spacekey,
            userID: userid,
            'Content-Type': 'application/x-www-form-urlencoded'
        };
    }

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        let body = req.body;
        if (this.isDevMode) {
            const contentType = req.headers.get('Content-Type');
            if (contentType && contentType === 'application/x-www-form-urlencoded') {
                body = this.getFormUrlEncoded(body);
            }
            this.authReq = req.clone({
                setHeaders: { Authorization: '' },
                body: body
            });
        } else {
            const method = req.method;
            let headers = {};
            if (!window.localStorage.getItem('bvz_token')) {
                parent.window.location.href = parent.window['appRootPath']
                    + 'home/#/signin?returnUrl='
                    + encodeURIComponent(parent.window.location.pathname + parent.window.location.hash)
                    + '&redirect=true';
            }
            if (method !== 'POST') {
                return next.handle(req);
            }
            headers = this.getRequestHeader();
            delete body['isSecure'];
            body = this.getEncryptedObject(body);
            this.authReq = req.clone({
                url: req.url,
                setHeaders: headers,
                body: body
            });
        }
        /* Pass on the cloned request instead of the original request. */
        return next.handle(this.authReq)
            .pipe(map((event: HttpEvent<any>) => {
                // return event;
                if (event instanceof HttpResponse && !this.isDevMode) {
                    const responseData = this.getDecryptedObject(event.body);
                    event = event.clone({
                        body: responseData
                    });
                }
                if(tippy){
                    tippy.hideAll();
                }
                return event;
            }),
            catchError((err: any, caught) => {
                if (err instanceof HttpErrorResponse && !this.isDevMode) {
                    switch (err.status) {
                        case 403:
                        case 500:
                        case 404:
                            console.log('Error !\nInternal Server Error!');
                            break;
                        case 304:
                            localStorage.clear();
                            alert('Session Expired Please Login Again');
                            parent.window.location.href = parent.window['appRootPath']
                                + 'home/#/signin?returnUrl='
                                + encodeURIComponent(parent.window.location.pathname + parent.window.location.hash)
                                + '&redirect=true';
                            break;
                        case 305:
                            alert('Access denied!\nYou do not have permission for the selected task.' +
                                ' Please, contact the administrator.');
                            break;
                        case 306:
                            alert('Access denied!\nUnsecured service: Permission denied.');
                            break;
                        case 0: break;
                    }
                }
                return throwError(err);
            }));
    }
}
