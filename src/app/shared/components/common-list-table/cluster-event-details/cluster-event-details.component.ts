import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { ClusterTopicsService } from '../../../../modules/service/cluster-topics.service';
import { AppDialogComponent } from '../../../../modules/settings/modal-dialog/dialog';
import { Router } from '@angular/router';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-cluster-event-details',
  templateUrl: './cluster-event-details.component.html',
  styleUrls: ['./cluster-event-details.component.css']
})
export class ClusterEventDetailsComponent implements OnInit {
  @Input('data') data;
  selectedPipeline: any;
  @Output('action') action: EventEmitter<any> = new EventEmitter<any>();

  constructor(private clusterTopicsService: ClusterTopicsService,
    private snackbarService: SnackBarService,
    private router: Router,
    private dialog: MatDialog,
    private TranslatePipeService: TranslatePipeService) { }

  ngOnInit(): void {
    // this.selectedPipeline = this.data;
  }

  listData(event){
    this.data = event
    this.selectedPipeline = event
  }

  ngOnChanges(changes: SimpleChanges) {
    this.selectedPipeline = changes.data.currentValue
  }

  deleteAllEvent(id) {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: "350px",
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.delete_All_Events`),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_delete_all_events`),
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.delete`),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.cancel`),
      },
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === "DELETE") {
        this.clusterTopicsService.deleteAllTopics(id).subscribe(
          (resp) => {
            if (resp && resp.success) {
              this.snackbarService.open(resp.message, "", { type: "success" });
              this.action.emit('delete');
            }
          },
          (error) => {
            this.snackbarService.open(
              this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.Oop_something_went_wrong`),
              "Try Again!",
              { type: "error" }
            );
          }
        );
      }
    });
  }

  flushAllEvent(id) {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: "350px",
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.flush_Data`),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_flush_all_events_data`),
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.flush`),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.cancel`),
      },
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === "FLUSH") {
        this.clusterTopicsService.flushAllEvents(id).subscribe(
          (resp) => {
            if (resp && resp.success) {
              this.snackbarService.open(resp.message, "", {
                type: "success",
              });
            } else {
              this.snackbarService.open(resp.message, "", {
                type: "error",
              });
            }
          },
          (error) => {
            this.snackbarService.open(
              this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.Oop_something_went_wrong`),
              "Try Again!",
              {
                type: "error",
              }
            );
          }
        );
      }
    });
  }

  showEventDetails(event) {
    if (event.eventName) {
      this.router.navigateByUrl(`cannelClusterEvents?id=${event.eventName}`)
    }
  }
}
