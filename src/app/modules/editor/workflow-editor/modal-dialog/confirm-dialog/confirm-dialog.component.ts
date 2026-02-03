import { Component, HostListener, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslatePipeService } from '../../../../../core/services/translate-service/translate-pipe.service';

interface IDataButton {
  reset: string;
  ok: string;
}

interface IData {
  title: string;
  content: string;
  comment: string;
  action: string;
  actionType?: string;
  button: IDataButton;
  showClose: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.css']
})
export class ConfirmDialogComponent {
  defaultData = {
    action: '',
    button: {
      reset: this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.headers.no`),
      ok: this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.headers.yes`)
    },
    showClose: true
  };
  comment: string = '';

  constructor(
    private TranslatePipeService: TranslatePipeService,
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: IData) {
    this.data = { ...this.defaultData, ...this.data };
  }

  onNoClick(): void {
    const data = { success: false };
    this.dialogRef.close(data);
  }

  onReset(): void {
    let data;
    const action = this.data['reset'] || 'clear-editor';
    data = { success: true, action: action };
    this.data.actionType ? data.actionType = this.data.actionType : data;
    this.dialogRef.close(data);
  }

  onSubmit(): void {
    let data;
    data = { success: true, action: this.data.action };
    this.data.actionType ? data.actionType = this.data.actionType : data;
    this.data.comment ? data.comment = this.comment : data;
    this.dialogRef.close(data);
  }
  @HostListener('document:keydown.enter', ['$event'])
  onEnterKeyPress(event: KeyboardEvent): void {
    this.onSubmit()
    event.preventDefault();
  } @HostListener('document:keydown.escape', ['$event'])
  onEscapeKeyPress(event: KeyboardEvent): void {
    this.onReset()
    event.preventDefault();
  }
}
