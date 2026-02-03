import { Injectable } from '@angular/core';
import { CanDeactivate } from '@angular/router';
import { Observable } from 'rxjs';
import { EditorComponent } from '../../modules/editor/workflow-editor/editor.component';
import { Base64Service } from '../service/base64.service';

@Injectable({
  providedIn: 'root'
})
export class PipelineEditorGuardGuard implements CanDeactivate<EditorComponent> {
  constructor(private base64Service: Base64Service) { }
  canDeactivate(component: EditorComponent): Observable<boolean> | boolean {
    const tempdata = sessionStorage.getItem('com.pipeline') || '';
    if (tempdata && tempdata !== 'null') {
      const dupData = JSON.parse(this.base64Service.decode(tempdata));
      const isSave = component.checkForSaveOldComponents(dupData);
      if (!isSave) {
        return false
      } else {
        if ((dupData && dupData.length !== component.pipelineInfo.components.length) || (component.compSaveDiff && component.compSaveDiff.length)) {
          return confirm('Are you sure you want to leave? Changes you made may not be saved.');
        } else {
          return true;
        }
      }
    } else {
      return true
    }
  }
}
