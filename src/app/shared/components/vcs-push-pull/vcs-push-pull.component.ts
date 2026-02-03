import {
  AfterViewInit,
  Component,
  EventEmitter,
  Inject,
  Input,
  OnChanges,
  OnInit,
  Optional,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatTabChangeEvent } from "@angular/material/tabs";
import { JobsService } from "../../../modules/service/jobs.service";
import { SnackBarService } from "../../../core/helper/snack-bar.service";
import { PipelineService } from "../../../modules/service/pipeline.service";
import { Router } from "@angular/router";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { EditorService } from "../../../modules/editor/workflow-editor/editor.service";
import { TranslatePipeService } from "../../../core/services/translate-service/translate-pipe.service";
import { SpinnerService } from "../../../modules/service/spinner.service";

@Component({
  selector: "app-vcs-push-pull",
  templateUrl: "./vcs-push-pull.component.html",
  styleUrls: ["./vcs-push-pull.component.css"],
})
export class VcsPushPullComponent implements OnInit, OnChanges , AfterViewInit {
  commitMessage: FormControl = new FormControl("", Validators.required);
  pullCommitMessage: FormControl = new FormControl(
    { value: "", disabled: true },
    Validators.required
  );
  pushType: FormControl = new FormControl("git");
  versionControl: FormControl = new FormControl("");
  loaderPush: boolean = false;
  loaderPullBtn: boolean = false;
  loaderPull: boolean = false;
  pullMsg: string = "";
  tabIndex: number = 0;
  commitData: Object = {
    versions: {},
    commits_time: {},
    commit_by: {},
    commits: {},
    commit_id: {},
  };
  tableColumns : any[] = []
  tableData : any[] = []
  selectedVersion: any;

  jobChainList: any[] = [];

  @Input("data") data;
  @Output("vcsAction") actionControl: EventEmitter<any> =
    new EventEmitter<any>();
    @ViewChild('radioButton') radioButton : TemplateRef<any>
    @ViewChild('version') version : TemplateRef<any>
    @ViewChild('commit_Data') commit_Data : TemplateRef<any>
    @ViewChild('commit_by') commit_by : TemplateRef<any>

  constructor(
    private jobService: JobsService,
    private router: Router,
    private _pipelineService: PipelineService,
    private editorService: EditorService,
    private snackbarservice: SnackBarService,
    private TranslatePipeService:TranslatePipeService,
    private spinnerService:SpinnerService,
    @Optional() public dialogRef: MatDialogRef<VcsPushPullComponent>,
    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: any
  ) {
    this.data = dialogData;
  }

  ngOnInit(): void {
    this.getLinkedJobs();
    if (this.data?.type === "Python" && this.data?.pushPullType === "Pull") {
        this.pullFromGit();
    }
  }

  ngAfterViewInit():void{
    this.tableColumns = [
      { columnDef: 'name', header: '', template: this.radioButton },
      { columnDef: 'versions', header: 'Version', template: this.version },
      { columnDef: 'commit_Data', header: 'Commit Date', template: this.commit_Data },
      { columnDef: 'commit_by', header: 'Committed By', template: this.commit_by }
    ]
  }

  vcsActionControl(event){
     this.pullCommitMessage.setValue(event.selectedRow.commit_message)
     this.selectedVersion = event.selectedRow.versions
     this.versionControl.setValue(this.selectedVersion)
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.getLinkedJobs();
    if (this.data?.type === "Python" && this.data?.pushPullType === "Pull") {
        this.pullFromGit();
    }
  }
  getLinkedJobs() {
    if (this.data && this.data.type === "Job") {
      this.jobService.getJobChain(this.data.data.jobId).subscribe((result) => {
        if (result.success) {
          this.jobChainList = result.data.filter(job => job.jobId !== this.data.data.jobId);
        }
      });
    }
  }

  navigateToJob(jobId: string) {
    this.router.navigateByUrl(`/job-editor?id=${jobId}`);
    this.dialogRef.close()
  }

  closeDrawer(data?) {
    this.tabIndex = 0;
    this.resetData();
    this.dialogData ? this.dialogRef.close(data) : this.actionControl.emit({ action: true });
  }

  onChange(event: MatTabChangeEvent) {
    this.resetData();
    this.tabIndex = event.index;
    if (event.index === 1) {
      this.pullFromGit();
    }
  }

  pushIntoVCS() {
    this.spinnerService.requestStarted()
    this.loaderPush = true;
    if (this.data.type === "Job" && this.commitMessage.valid) {
      if (this.pushType.value === "vcs") {
        const jobData = {
          jobId: this.data.data.jobId,
          commitMsg: this.commitMessage.value,
          module: "Pipeline",
          type: "164",
        };
        this._pipelineService.pushjobVCS(jobData).subscribe(
          (resp) => {
            this.spinnerService.requestEnded()
            this.loaderPush = false;
            this.snackbarservice.open(resp.message, "", { type: (resp.success ? "success" : "error") });
            this.closeDrawer({ push: resp });
          },
          (error) => {
            this.spinnerService.requestEnded()
            this.loaderPush = false;
            this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.failed_to_push`)  , "Try Again!", {
              type: "error",
            });
          }
        );
      }else{
      const jobData = {
        JobId: this.data.data.jobId,
        moduleName: "Pipeline",
        commitMessage: this.commitMessage.value,
      };
      if (this.pushType.value === "git") {
        this.jobService.pushJobGit(jobData).subscribe(
          (result) => {
            this.spinnerService.requestEnded()
            this.loaderPush = false;
            this.snackbarservice.open(result.message, "", { type: (result.success ? "success" : "error") });
            this.closeDrawer({ push: result });
          },
          (err) => {
            this.spinnerService.requestEnded()
            this.loaderPush = false;
            this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.failed_to_push`)  , "Try Again!", {
              type: "error",
            });
          }
        );
      }
    }
    } else if (this.data.type === "Pipeline" && this.commitMessage.valid) {
      if (this.pushType.value === "vcs") {
        const pipelineData = {
          pipelineId: this.data.data.pipelineId,
          commitMsg: this.commitMessage.value,
          module: "Pipeline",
          type: "164",
        };
        this._pipelineService.pushpipelineVCS(pipelineData).subscribe(
          (resp) => {
            this.spinnerService.requestEnded()
            this.loaderPush = false;
            this.snackbarservice.open(resp.message, "", { type: (resp.success ? "success" : "error") });
            this.closeDrawer({ push: resp });
          },
          (error) => {
            this.spinnerService.requestEnded()
            this.loaderPush = false;
            this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.failed_to_push`)  , "Try Again!", {
              type: "error",
            });
          }
        );
      } else {
        let data = {
          pipelineId: this.data.data.pipelineId,
          commitMessage: this.commitMessage.value,
          moduleName: "Pipeline",
        };
        this._pipelineService.pushpipelineGit(data).subscribe(
          (resp) => {
            if (resp && resp.hasOwnProperty("success") && resp.success) {
              this.closeDrawer({ push: resp });
            }
            this.snackbarservice.open(resp.message, "", { type: (resp.success ? "success" : "error") });
            this.spinnerService.requestEnded()
            this.loaderPush = false;
          },
          (error) => {
            this.loaderPush = false;
            this.snackbarservice.open(
              this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.Oop_something_went_wrong`),
              "Try Again!",
              { type: "error" }
            );
          }
        );
      }
    } else if (this.data.type === "Python" && this.commitMessage.valid) {
      const data = {
        pipelineId: this.data.data.pipelineId,
        module: "pipeline",
        componentInstanceId: this.data.data.componentInstanceId,
        commitMsg: this.commitMessage.value,
        type: "164"
      }
      this.editorService.exportPipelineScriptForVersion(data).subscribe(
        resp => {
          this.snackbarservice.open(resp.message, "", { type: (resp.success ? "success" : "error") });
          this.loaderPush = false;
          this.spinnerService.requestEnded()
          this.closeDrawer({ push: resp });
        },
        error => {
          this.loaderPush = false;
          this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.failed_to_push`) , "Try Again!", {
            type: "error",
          });
        }
      );
    }
  }

  pullFromGit() {
    let data
    this.loaderPull = true;
    if (this.data.type === "Pipeline" || this.data.type === 'Job') {
      if(this.data.type === 'Pipeline'){ 
        data = {
        "pipelineId":  this.data.data.pipelineId ,
          "type": "164",
          "module": "pipeline"
      }}if(this.data.type === 'Job'){
        data = {
          "jobId": this.data.data.jobId,
            "type": "164",
            "module": "pipeline"
        }
      }
      this._pipelineService
        .fetchConfiguredBranch(data)
        .subscribe(
          (result) => {
            if (result && result.success) {
              this.tableData = result.data
              this.loaderPull = false;
              let versions = [];
              let ct: Object = {},
                cb: Object = {},
                cm: Object = {},
                cid: Object = {};
              result.data.forEach((d) => {
                versions.push(d.versions);
                ct[d.versions] = d.time;
                cb[d.versions] = d.committed_by;
                cm[d.versions] = d.commit_message;
                cid[d.versions] = d.commit_id;
              });
              this.commitData = {
                versions: versions,
                commits_time: ct,
                commit_by: cb,
                commits: cm,
                commit_id: cid,
              };
            } else {
              this.loaderPull = false;
              this.pullMsg = result.message;
              this.snackbarservice.open(this.pullMsg, "Try Again!", {
                type: "error",
              });
            }
          },
          (error) => {
            this.loaderPull = false;
            this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.Oop_something_went_wrong`) ,
              "Try Again!",
              { type: "error" }
            );
          }
        );
    } else if (this.data.type === "Python") {
      const data = {
        pipelineId: this.data.data.pipelineId,
        module: "pipeline",
        name: this.data.data.componentInstanceId
      };
      this.editorService.fetchComponentVersions(data).subscribe(
        resp => {
          if (resp && resp.success) {
            this.tableData = resp.data
            let versions = [];
            let ct: Object = {}, cb: Object = {}, cm: Object = {}, cid: Object = {};
            resp.data.forEach(d => {
              versions.push(d.versions);
              ct[d.versions] = d.time;
              cb[d.versions] = d.committed_by;
              cm[d.versions] = d.commit_message;
              cid[d.versions] = d.commit_id
            })
            this.commitData = {
              versions: versions,
              commits_time: ct,
              commit_by: cb,
              commits: cm,
              commit_id: cid,
            };
            this.loaderPull = false;
          } else {
            this.loaderPull = false;
            this.pullMsg = resp.errorMessage;
            this.snackbarservice.open(this.pullMsg, "Try Again!", {
              type: "error",
            });
          }
        },
        error => {
          this.loaderPull = false;
          this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`) ,
            "Try Again!",
            { type: "error" }
          );
        }
      );
    }
  }

  pullFromVCS() {
    if (this.versionControl.value) {
      this.loaderPullBtn = true;
      this.spinnerService.requestStarted()
      if (this.data.type === "Pipeline") {
        let data = {
          pipelineId: this.data.data.pipelineId,
          module: "pipeline",
          type: "164",
          commitId: this.commitData["commit_id"][this.versionControl.value],
        };
        this._pipelineService.pullpipelineVCS(data).subscribe(
          (resp) => {
            if (resp && resp.hasOwnProperty("success") && resp.success) {
              this.snackbarservice.open(resp.message, "", { type: "success" });
              this.closeDrawer({ pull: resp });
            } else {
              if (resp && resp.message) {
                this.snackbarservice.open(resp.message, "", { type: "error" });
              }
            }
            this.spinnerService.requestEnded()
            this.loaderPullBtn = false;
          },
          (error) => {
            this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`)  , "Try Again!", { type: "error" });
            this.closeDrawer();
            this.spinnerService.requestEnded()
            this.loaderPullBtn = false;
          }
        );
      }else if (this.data.type === "Job") {
        let data = {
          jobId: this.data.data.jobId,
          module: "pipeline",
          type: "164",
          commitId: this.commitData["commit_id"][this.versionControl.value],
        };
        this.jobService.pullJobVC(data).subscribe(
          (resp) => {
            if (resp && resp.hasOwnProperty("success") && resp.success) {
              this.snackbarservice.open(resp.message, "", { type: "success" });
              this.closeDrawer({ pull: resp });
            } else {
              if (resp && resp.message) {
                this.snackbarservice.open(resp.message, "", { type: "error" });
              }
            }
            this.spinnerService.requestEnded()
            this.loaderPullBtn = false;
          },
          (error) => {
            this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`)  , "Try Again!", { type: "error" });
            this.closeDrawer();
            this.spinnerService.requestEnded()
            this.loaderPullBtn = false;
          }
        );
      } else if (this.data.type === "Python") {
        let data = {
          pipelineId: this.data.data.pipelineId,
          module: "pipeline",
          componentInstnaceId: this.data.data.componentInstanceId,
          commitId: this.commitData["commit_id"][this.versionControl.value]
        };
        this.editorService.pullPipelineScript(data).subscribe(
          resp => {
            if (resp && resp.hasOwnProperty("success") && resp.success) {
              this.closeDrawer({ pull: resp });
            } else {
              if (resp && resp.message) {
                this.snackbarservice.open(resp.message, "", { type: "error" });
              }
            }
            this.spinnerService.requestEnded()
            this.loaderPullBtn = false;
          },
          error => {
            this.spinnerService.requestEnded()
            this.loaderPullBtn = false;
            this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', { type: 'error' });
          }
        );
      }
    }
  }

  versionChange() {
    this.pullCommitMessage.setValue(
      this.commitData["commits"][this.versionControl.value]
    );
  }

  resetData() {
    this.pullCommitMessage.reset("");
    this.commitMessage.reset("");
    this.pushType.reset("git");
    this.versionControl.reset("");
    this.pullMsg = "";
    this.commitData = {
      versions: {},
      commits_time: {},
      commit_by: {},
      commits: {},
      commit_id: {},
    };
  }
}
