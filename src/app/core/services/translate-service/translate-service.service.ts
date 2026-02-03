import { Injectable } from '@angular/core'; 
import { HttpClient } from '@angular/common/http'; 

@Injectable({ 
  providedIn: 'root', 
}) 

export class TranslateServiceService {
  langDataObj: any = {}; 
  constructor(private http: HttpClient) {} 
  use(lang: string): Promise<{}> { 
    return new Promise<{}>((resolve, reject) => { 
      const langPath = require(`../../../../assets/i18n/${lang || 'en-US'}.json`); 
      const commonLangPath = require(`../../../../assets/i18n/${lang || 'en-US'}.json`); 
      this.langDataObj= Object.assign(JSON.parse(JSON.stringify(commonLangPath)), 	JSON.parse(JSON.stringify(langPath))); 
      resolve(this.langDataObj); 
    	}); 
  } 

} 