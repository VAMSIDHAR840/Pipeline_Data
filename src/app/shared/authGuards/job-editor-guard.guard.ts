import { Injectable } from '@angular/core';
import { CanDeactivate } from '@angular/router';
import { Observable } from 'rxjs';
import { JobEditorComponent } from '../../modules/editor/job-editor/job-editor.component';
import { Base64Service } from '../service/base64.service';

@Injectable({
  providedIn: 'root'
})
export class JobEditorGuardGuard implements CanDeactivate<JobEditorComponent> {
  constructor(private base64Service: Base64Service) { }
  canDeactivate(component: JobEditorComponent): Observable<boolean> | boolean {
    const tempdata = sessionStorage.getItem('com.job') || '';
    if (tempdata && tempdata !== 'null') {
      const dupData = JSON.parse(this.base64Service.decode(tempdata));
      const isSave = component.checkForSaveOldTasks(dupData);
      if (!isSave) {
        return false
      } else {
        if ((dupData && dupData.length !== component.jobInfo.tasks.length) || (component.compSaveDiff && component.compSaveDiff.length)) {
          return confirm('Are you sure you want to leave? Changes you made may not be saved.');
        } else {
          return true;
        }
      }
    } else {
      return true;
    }
  }
}
