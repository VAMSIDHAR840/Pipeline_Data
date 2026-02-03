import { Component, HostListener, Inject, Input, OnInit, QueryList, ViewChild, ViewChildren, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EditorService } from '../editor/workflow-editor/editor.service';
import { SnackBarService } from '../../core/helper/snack-bar.service';
import { TestingService } from '../service/testing.service';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { AppDialogComponent } from '../settings/modal-dialog/dialog';
import { PipelineService } from '../service/pipeline.service';
import * as _ from "lodash";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { SelectionModel } from '@angular/cdk/collections';
import { TranslatePipeService } from '../../core/services/translate-service/translate-pipe.service';
import { ReportViewerComponent } from './report-viewer/report-viewer.component';
let WebSocketinit: any = null;

@Component({
  selector: 'app-testing',
  templateUrl: './testing.component.html',
  animations: [
    trigger('detailExpand', [
      state('collapsed,void', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
  styleUrls: ['./testing.component.css']
})

export class TestingComponent implements OnInit {
  @Input("componentData") componentData = null;
  @ViewChild("deleteTesting") deleteTesting!: TemplateRef<any>;
  pipelineId: any;
  queryParams: any;
  pipelineComponents: any = [];
  pipelineInfo: any;
  originalPipelineComponents: Array<Object> = [];
  systemComponents: Array<Object>;
  selectedComponent: any;
  loaderSpinner: boolean = false;
  testCaseData: Array<Object> = [];
  testCaseForm: UntypedFormGroup;
  loaderTestSpinner1: boolean = false;
  loaderTestOuterSpinner1: boolean = false;
  loaderTestSpinner2: boolean = false;
  loaderTestOuterSpinner2: boolean = false;
  loaderTestOuterSpinner3: boolean = false;
  loaderTestOuterSpinner4: boolean = false;
  loaderTestSpinner3: boolean = false;
  comparisonLogicList: Object = {};
  reportData: Array<Object> = [];
  reportDataAll: Array<Object> = [];
  logList: Array<object> = [];
  dupLogList: any[] = [];
  selTab: Number = 0;
  selTestTab: Number = 0;
  selectAllTestCases: boolean = true;
  showSchemaButtons: boolean = false;
  showOutputRemove: boolean = false;
  isRunning: boolean = false;
  allOptions: string[] = [];
  inputExpand: boolean = true;
  outputExpand: boolean = true;
  expandAllAdvanceLogs: boolean = true;
  advanceLogs: Array<Object> = [];
  selectedComponentTestStatueses: Array<Object>;
  socketCall: boolean = false;
  allTestCases: Array<any> = [];
  searchAdvanceLogs: string = '';
  classPrimary: string = "biz-btn-primary"

  dataSource = [];
  columnsToDisplay = ['testName', 'testDesc', 'createdOn', 'action'];
  columnsToDisplayWithExpand = ['select', ...this.columnsToDisplay];
  expandedElement: any;
  selection = new SelectionModel<any>(true, []);

  @ViewChildren('expandpanelid') expansionPanels: QueryList<any>;

  logPanelStates() {
    const data = this.expansionPanels.filter(panel => panel.expanded);
    if (!data.length) {
      this.expandAllAdvanceLogs = false;
    }
  }

  constructor(private router: Router, private route: ActivatedRoute,
    private snackBarService: SnackBarService,
    private fb: UntypedFormBuilder,
    private pipelineService: PipelineService,
    private testingService: TestingService,
    private editorService: EditorService,
    public dialog: MatDialog,
    private TranslatePipeService: TranslatePipeService) { }

  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.length;
    return numSelected === numRows;
  }

  toggleAllRows() {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }
    this.selection.select(...this.dataSource);
  }

  checkboxLabel(row?: any): string {
    if (!row) {
      return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.position + 1}`;
  }

  goBack() {
    this.router.navigateByUrl('/pipelines')
  }

  navigate(type: string = '') {
    let path: string = "";
    let requireID: boolean = true;
    switch (type) {
      case "edit": {
        path = "/editor";
        break;
      }
      case 'failure': {
        path = '/failure';
        break;
      }
      case 'monitoring': {
        path = '/monitoring';
        break;
      }
    }
    if (requireID) {
      path += `?id=${this.pipelineId}`;
    }
    this.router.navigateByUrl(path);
  }

  applyFilter(filterValue) {
    this.pipelineComponents = this.originalPipelineComponents;
    filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase()
    this.pipelineComponents = this.pipelineComponents.filter(list => {
      return list.displayName.toLowerCase().includes(filterValue)
    })
  }

  ngOnInit() {
    if (this.componentData) {
      this.pipelineId = this.componentData.pipelineId ? this.componentData.pipelineId : '';
    } else {
      this.queryParams = this.route.queryParams.subscribe((params) => {
        this.pipelineId = params.id ? params.id : '';
      });
    }
    this.getComponentIcons();
    this.createTestForm();
    this.getPipelineForTesting();
    this.socketCall = true;
    WebSocketinit = new WebSocket(window['bizviz_camelwebsocket'] || parent.window['bizviz_camelwebsocket']);
  }

  createTestForm() {
    this.testCaseForm = this.fb.group({
      testCaseId: ['', [Validators.required]],
      testName: ['', [Validators.required]],
      testDesc: '',
      inputData: '',
      outputData: '',
      outputSchema: '',
      schemaFileName: '',
      sortColumn: '',
      inputDataType: ['', [Validators.required]],
      comparisonLogic: ['', [Validators.required]],
      assertionMethod: ['', [Validators.required]],
    });
  }

  getComponentIcons() {
    this.editorService.getAllComponentIcons().subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success) {
          this.systemComponents = result.data;
        }
      },
      error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
      }
    );
  }

  getPipelineForTesting() {
    this.pipelineComponents = []
    this.originalPipelineComponents = []
    this.loaderSpinner = true;
    this.pipelineService.getPipelineById(this.pipelineId, true).subscribe(
      res => {
        if (res && res.hasOwnProperty('success') && res['success']) {
          this.pipelineInfo = res.data;
          if (!this.pipelineInfo.components.length) {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.components_are_not_testable`), 'Redirecting to pipeline!', { type: 'error' });
            setTimeout(() => {
              this.router.navigateByUrl(`${"/editor"}?id=${this.pipelineId}`);
            }, 2000);
            return false;
          } else {
            this.pipelineComponents = this.pipelineInfo.components || []
            this.originalPipelineComponents = this.pipelineInfo.components || []
            this.selectTestingComponent(this.selectedComponent ? this.selectedComponent : this.pipelineComponents[0]);
          }
          this.loaderSpinner = false;
        } else {
          this.loaderSpinner = false;
          this.snackBarService.open(res.data, 'Try again!', { type: 'error' });
        }
      }, err => {
        this.loaderSpinner = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.unable_to_get_pipeline`), 'Try again!', { type: 'error' });
      })
  }

  selectTestingComponent(comp) {
    this.selectedComponent = comp;
    this.loaderTestOuterSpinner1 = true;
    this.selTab = 0;
    this.selection.clear();
    this.dataSource = this.testCaseData = this.selectedComponentTestStatueses = []

    this.testingService.getComparisonLogic(this.selectedComponent.componentId).subscribe(result => {
      if (result && result.success) {
        this.comparisonLogicList = result.data;
      }
    });
    this.testingService.getTestCasesStatus(this.selectedComponent.componentInstanceId).subscribe(result => {
      if (result && result.data && !!result.data.length) {
        this.selectedComponentTestStatueses = result.data;
        this.isRunning = (result.data[0].status === 'Running') ? true : false;
        this.allTestCases = _.unionBy(this.allTestCases, result.data, 'testCaseId');
      }
    });
    this.testingService.getTestCases(this.selectedComponent.componentInstanceId).subscribe(result => {
      if (result && result.data) {
        this.loaderTestOuterSpinner1 = false;
        this.testCaseData = result.data;
        result['data'].forEach(tcase => {
          const data = this.selectedComponent.componentInstanceId + '_' + tcase.testCaseId;
          this.WebsocketConnectORreConnect(data);
        });
        this.dataSource = this.testCaseData || []
        this.selection.select(...this.dataSource);
      }
    },
      error => {
        this.loaderTestOuterSpinner1 = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
      });
  }

  WebsocketConnectORreConnect(data?): void {
    if (this.socketCall) {
      WebSocketinit = new WebSocket(window['bizviz_camelwebsocket'] || parent.window['bizviz_camelwebsocket']);
      this.websocketcall(data);
    } else {
      if (WebSocketinit) WebSocketinit.close();
    }
  }

  websocketcall(data?: any) {
    try {
      if (this.socketCall) {
        let socketcfg: any = {};
        socketcfg = {
          "key": data,
          "type": "add",
          "token": window.localStorage.bvz_token,
          "userinfo": window.sessionStorage.bvz_userid,
          "data": {}
        }

        WebSocketinit.onopen = function (event) {
          const handleSend = () => {
            if (WebSocketinit.readyState === WebSocket.OPEN) {
              WebSocketinit.send(JSON.stringify(socketcfg));
            } else {
              setTimeout(() => { handleSend() }, 1000)
            }
          };
          handleSend();
        };

        WebSocketinit.onmessage = (async (event) => {
          let datas = JSON.parse(event.data);
          let testCase = this.selectedComponentTestStatueses.find(sc => sc['testCaseId'] === datas.key.split('_').slice(-2).join('_'));
          if (!(testCase && testCase['status'])) {
            testCase = this.allTestCases.find(sc => sc['testCaseId'] === datas.key.split('_').slice(-2).join('_'));
          }
          testCase['status'] = datas.status;
          let displayMsg = testCase['testName'] +
            (testCase['status'] === 'Running' ? ' started successfully' : (testCase['status'] === 'Inactive' ? ' completed successfully' : ' failed'));
          this.snackBarService.open(displayMsg, '', {
            type: 'success'
          });
          if (displayMsg === testCase['testName'] + ' completed successfully' && datas.key.includes(this.selectedComponent.componentInstanceId)) {
            this.isRunning = false;
          }
        });

        WebSocketinit.onclose = (async (evt) => {
          this.WebsocketConnectORreConnect(data);
        });
      }
    } catch (err) {
    }
  }

  runAllTests() {
    this.testingService.runAll(this.pipelineId).subscribe(result => {
      if (result && result.success) {
        this.isRunning = result.success
        this.snackBarService.open(result.message, '', {
          type: 'success'
        });
      }
    },
      error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
      }
    )
  }

  createNewTestCase() {
    const dialogRef = this.dialog.open(TestCaseDialog, {
      width: '800px',
      data: {
        comparisonLogicList: this.comparisonLogicList,
        assertionMethod: 'equals',
        inputDataType: 'json',
        schemaFileName: ''
      },
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(testData => {
      if (testData) {
        delete testData.comparisonLogicList;
        testData.pipelineId = this.pipelineId;
        testData.componentInstId = this.selectedComponent.componentInstanceId
        testData.testCaseId = '';
        this.testingService.uploadData(testData).subscribe(
          result => {
            if (result && result.success) {
              this.snackBarService.open(result.message, '', {
                type: 'success'
              });
              this.selectTestingComponent(this.selectedComponent);
            }
          },
          error => {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
              type: 'error'
            });
          });
      }
    });
  }

  stopLaunchComponent() {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: '350px',
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.stop_Test`) + (this.selection.selected.length === 1 ? this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.dialogConfig.case`) : this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.dialogConfig.cases`)),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_stop_selected_Test`) + (this.selection.selected.length === 1 ? this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.dialogConfig.case`) : this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.dialogConfig.cases`)),
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.stop`),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.cancel`)
      },
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result === this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.dialogConfig.stop`)) {
        let testCaseList = [];
        this.selection.selected.forEach(element => {
          testCaseList.push(element.testCaseId)
        });
        let data = {
          pipelineId: this.pipelineId,
          componentInstId: this.selectedComponent.componentInstanceId,
          data: testCaseList
        };
        this.testingService.launchComponent(data).subscribe(result => {
          if (result && result.data) {
            this.isRunning = !result.success
            this.snackBarService.open(result.data, '', {
              type: 'success'
            });
          }
        },
          error => {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
              type: 'error'
            });
          }
        )
      }
    });
  }

  launchComponent(launchType) {
    let dialogRef
    if (launchType === true) {
      dialogRef = this.dialog.open(AppDialogComponent, {
        width: '350px',
        data: {
          header: 'Run Test ' + (this.selection.selected.length === 1 ? 'Case' : 'Cases'),
          body: 'Do you want to run selected Test ' + (this.selection.selected.length === 1 ? 'Case?' : 'Cases?'),
          optionPositive: 'RUN',
          optionNegative: 'CANCEL'
        },
        disableClose: true
      });
    } else {
      dialogRef = this.dialog.open(AppDialogComponent, {
        width: '350px',
        data: {
          header: 'Stop Test ' + (this.selection.selected.length === 1 ? 'Case' : 'Cases'),
          body: 'Do you want to stop selected Test ' + (this.selection.selected.length === 1 ? 'Case?' : 'Cases?'),
          optionPositive: 'STOP',
          optionNegative: 'CANCEL'
        },
        disableClose: true
      });
    }
    dialogRef.afterClosed().subscribe(result => {
      if (result === "RUN" || result === "STOP") {
        let testCaseList = [];
        this.selection.selected.forEach(element => {
          testCaseList.push(element.testCaseId)
        });
        let data = {
          pipelineId: this.pipelineId,
          componentInstId: this.selectedComponent.componentInstanceId,
          testCaseIds: testCaseList,
          isRunning: launchType
        };
        this.testingService.launchComponent(data).subscribe(result => {
          if (result && result.success) {
            this.isRunning = result.message === 'Test cases activated sucessfully' ? result.success : !result.success;
            this.snackBarService.open(result.message, '', {
              type: 'success'
            });
          }
        },
          error => {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
              type: 'error'
            });
          }
        )
      }
    });
  }

  parentTabChange(tab) {
    switch (tab.index) {
      case 1: this.getAllReport();
        break;
      case 2: this.getComponentLogs();
        break;
      case 3: this.getComponentAdvancedLogs();
        break;
      default: break;
    }
  }

  getAllReport() {
    this.logList = [];
    this.loaderTestOuterSpinner4 = true;
    this.reportDataAll = [];
    this.testingService.getAllReports(this.selectedComponent.componentInstanceId).subscribe(
      res => {
        this.loaderTestOuterSpinner4 = false;
        if (res && res.success) {
          res.data.forEach(report => {
            report.testDescription.forEach(description => {
              let text = description['testName'];
              let sentenceCase = text.replace(/([A-Z])/g, " $1");
              description['testName'] = sentenceCase.charAt(0).toUpperCase() + sentenceCase.slice(1);
            })
          })
          this.reportDataAll = res.data;
        }
      },
      error => {
        this.loaderTestOuterSpinner4 = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
      });
  }

  getComponentLogs() {
    this.logList = [];
    this.loaderTestOuterSpinner2 = true;
    this.pipelineService.getLogsByComponentId(this.selectedComponent.componentInstanceId).subscribe(
      res => {
        if (res && res.success) {
          this.loaderTestOuterSpinner2 = false;
          if (res.success && res.data) {
            let logs = res.data;
            logs.forEach(log => {
              this.logList.push({
                logType: log['logType'],
                message: log['message'],
                timestamp: log['timestamp']
              });
            });
            this.dupLogList = this.logList;
          }
        }
      },
      error => {
        this.loaderTestOuterSpinner2 = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
      });
  }

  getComponentAdvancedLogs() {
    this.logList = [];
    this.loaderTestOuterSpinner3 = true;
    let data = {
      pipelineId: this.pipelineId,
      componentInstId: this.selectedComponent.componentInstanceId
    }
    this.pipelineService.getAdvancedLogs(data).subscribe(
      res => {
        if (res && res.hasOwnProperty('success') && res['success']) {
          this.advanceLogs = JSON.parse(res.data);
          this.advanceLogs = this.advanceLogs.map(log => {
            log['status'] = JSON.parse(log['status']);
            return log;
          });
        }
        this.loaderTestOuterSpinner3 = false;
        this.advanceLogs.forEach((log) => {
          if (log && log['status'].conditions && log['status'].conditions.length > 0) {
            log['status'].conditions.forEach(logCond => {
              if (logCond.status === 'False') {
                log['status']['conditionError'] = true;
              }
            });
          }
        })
      },
      error => {
        this.loaderTestOuterSpinner3 = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
      });
  }

  deleteTest(test) {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: '350px',
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.delete_Test_Case`),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_delete_this_test_case`),
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.delete`),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.cancel`)
      },
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result === 'DELETE') {
        let testdata = {
          compInstId: this.selectedComponent.componentInstanceId,
          testId: test.testCaseId
        };
        this.testingService.deleteTestCase(testdata).subscribe(
          result => {
            if (result && result.success) {
              this.snackBarService.open(result.message, '', {
                type: 'success'
              });
              this.selectTestingComponent(this.selectedComponent);
            }
          },
          error => {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
              type: 'error'
            });
          });
      }
    });
  }

  getCompRunStatus(testcase) {
    if (this.selectedComponentTestStatueses.find(sc => sc['testCaseId'] === testcase.testCaseId) !== undefined) {
      return this.selectedComponentTestStatueses.find(sc => sc['testCaseId'] === testcase.testCaseId)['status']
    }
  }

  expandRow(testcase) {
    this.expandedElement = this.expandedElement === testcase ? null : testcase;
    if (this.expandedElement) {
      this.testCaseForm.reset();
      this.selTestTab = 0;
      if (typeof testcase.comparisonLogic === "string") {
        testcase['comparisonLogic'] = JSON.parse(testcase.comparisonLogic)
      }
      this.testCaseForm.patchValue(testcase);
      this.showSchemaButtons = testcase.outputSchema ? true : false;
    }
  }

  ViewReport(data) {
    let testdata = {
      componentInstanceId: data.componentInstId,
      testCaseId: data.testCaseId
    };
    this.reportData = [];
    this.testingService.getReport(testdata).subscribe(
      result => {
        if (result.success) {
          result.data.forEach(report => {
            report.testDescription.forEach(description => {
              let text = description['testName'];
              let sentenceCase = text.replace(/([A-Z])/g, " $1");
              description['testName'] = sentenceCase.charAt(0).toUpperCase() + sentenceCase.slice(1);
            })
          })
          this.reportData = result.data;
        }
        const dialogRef = this.dialog.open(ReportViewerComponent, {
            width: '600px',
            data: {
              data: this.reportData
            },
            disableClose: true,
            panelClass: ["animate__animated", "animate__slideInRight", "alert-drawer"],
            position: { right: '0%', top: '0' },
            minWidth: '33rem',
            height: 'calc(100vh - 40px)'
          });
          dialogRef.afterClosed().subscribe(result => {
            if (result) {
            }
          })
        this.loaderTestSpinner3 = false;
      },
      error => {
        this.loaderTestSpinner3 = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
      });

  }

  tabChange(tab, testcase) {
    if (testcase.testCaseId === this.testCaseForm.value.testCaseId) {
      let testdata = {
        componentInstId: testcase.componentInstId,
        testCaseId: testcase.testCaseId
      };
      let testdata1 = {
        componentInstanceId: testcase.componentInstId,
        testCaseId: testcase.testCaseId
      };
      switch (tab.index) {
        case 1:
          this.loaderTestSpinner1 = true;
          this.testingService.viewInputData(testdata).subscribe(result => {
            if (result.success && !!result.data.length) {
              this.testCaseForm.controls['inputData'].setValue(result.data);
            } else {
              this.testCaseForm.controls['inputData'].setValue([]);
            }
            this.loaderTestSpinner1 = false;
          },
            error => {
              this.loaderTestSpinner1 = false;
              this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
                type: 'error'
              });
            }
          )
          break;
        case 2:
          this.loaderTestSpinner2 = true;
          this.testingService.getExpectedOutput(testdata).subscribe(
            result => {
              if (result.success && result.data.length) {
                this.showOutputRemove = true;
                this.testCaseForm.controls['outputData'].setValue(result.data);
              } else {
                this.showOutputRemove = false;
                this.testCaseForm.controls['outputData'].setValue([]);
              }
              this.loaderTestSpinner2 = false;
            },
            error => {
              this.loaderTestSpinner2 = false;
              this.showOutputRemove = false;
              this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
                type: 'error'
              });
            });
          break;
        case 3:
          this.loaderTestSpinner3 = true;
          this.reportData = [];
          this.testingService.getReport(testdata1).subscribe(
            result => {
              if (result.success) {
                result.data.forEach(report => {
                  report.testDescription.forEach(description => {
                    let text = description['testName'];
                    let sentenceCase = text.replace(/([A-Z])/g, " $1");
                    description['testName'] = sentenceCase.charAt(0).toUpperCase() + sentenceCase.slice(1);
                  })
                })
                this.reportData = result.data;
              }
              this.loaderTestSpinner3 = false;
            },
            error => {
              this.loaderTestSpinner3 = false;
              this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
                type: 'error'
              });
            });
          break;
        default: break;
      }
    }
  }

  onChangeFile(ev) {
    const file: File = ev.target.files[0];
    const myReader: FileReader = new FileReader();
    myReader.onloadend = (e) => {
      try {
        const result = <string>myReader.result;
        JSON.parse(atob(result.substr(result.indexOf('base64,') + 7)));
        this.showSchemaButtons = true;
        this.testCaseForm.controls['schemaFileName'].setValue(file.name);
        this.testCaseForm.controls['outputSchema'].setValue(result.substr(result.indexOf('base64,') + 7));
      } catch (e) {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.uploaded_JSON_is_invalid`), 'Try Again!', {
          type: 'error'
        });
      }
    };
    myReader.readAsDataURL(file);
  }

  onclickFileUpload(event) {
    event.target.value = '';
  }

  viewSchema() {
    this.dialog.open(SchemaViewer, {
      data: {
        schema: JSON.parse(atob(this.testCaseForm.controls['outputSchema'].value)),
        fileName: this.testCaseForm.controls['schemaFileName'].value
      },
      autoFocus: false
    });
  }

  viewInputSchema(data, type) {
    let jsonData = ""
    jsonData = JSON.stringify(type === 'input' ? data.inputData : data.outputData)
    const base64String = btoa(jsonData);
    this.dialog.open(SchemaViewer, {
      data: {
        schema: JSON.parse(atob(base64String)),
        fileName: ''
      },
      autoFocus: false
    });
  }

  removeFile() {
    this.showSchemaButtons = false;
    this.testCaseForm.controls['schemaFileName'].setValue('');
    this.testCaseForm.controls['outputSchema'].setValue('');
  }


  update(testcase, type?) {
    const formValue = this.testCaseForm.value
    let data = {
      pipelineId: testcase.pipelineId,
      componentInstId: testcase.componentInstId,
      testCaseId: formValue.testCaseId,
      testName: formValue.testName,
      testDesc: formValue.testDesc,
      outputSchema: formValue.outputSchema,
      schemaFileName: formValue.schemaFileName,
      inputDataType: formValue.inputDataType,
      sortColumn: formValue.sortColumn,
      comparisonLogic: formValue.comparisonLogic,
      assertionMethod: formValue.assertionMethod,
      inputData: formValue.inputData,
      outputData: formValue.outputData
    };
    if (type) {
      data[type] = formValue[type]
    }
    this.updateTestCase(data, type);
  }

  updateTestCase(data, type) {
    this.testingService.updateTestCase(data).subscribe(
      result => {
        if (result && result.data) {
          this.snackBarService.open(result.message, '', {
            type: 'success'
          });
          if (!type) {
            this.selectTestingComponent(this.selectedComponent);
          }
        }
      },
      error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
      }
    )
  }

  uploadIOFile(ev, element, type) {
    const file: File = ev.target.files[0];
    const myReader: FileReader = new FileReader();
    myReader.onloadend = (e) => {
      try {
        const result = <string>myReader.result;
        const fileValue = JSON.parse(atob(result.substr(result.indexOf('base64,') + 7)));
        if (Array.isArray(fileValue)) {
          if (fileValue.length > 10) {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.upload_data_limit_upto_10_records`), 'Try Again!', {
              type: 'error'
            });
            return false;
          }
        } else {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.please_upload_data_in_array_format`), 'Try Again!', {
            type: 'error'
          });
          return false;
        }
        this.testCaseForm.controls[type].setValue(fileValue);
        this.update(element, type);
      } catch (e) {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.uploaded_data_is_invalid`), 'Try Again!', {
          type: 'error'
        });
      }
    };
    myReader.readAsDataURL(file);
  }

  removeIO(element, type) {
    this.testCaseForm.controls[type].setValue([]);
    element[type] = []
    // this.update(element, type);
  }

  openFailureReport(report, ind) {
    const dialogRef = this.dialog.open(FailureReportViewer, {
      width: '700px',
      height: '92%',
      data: {
        expectedOutput: report.outputData,
        actualOutput: report.actualOutputData,
        testname: report.testDescription[ind].testName,
        failReason: report.testDescription[ind].failureReason
      },
      autoFocus: false
    });
  }

  filterAdvanceLog(value) {
    this.searchAdvanceLogs = value.toLowerCase();
  }

  filterLog(filterValue: string) {
    const logs = [...this.dupLogList]
    this.logList = logs.filter(log => log && log.message && log.message.toLowerCase().includes(filterValue.toLowerCase()));
  }

  filteredAdvanceLogs(log, value) {
    return JSON.stringify(log).toLowerCase().includes(value)
  }

  ngOnDestroy() {
    this.socketCall = false;
    this.WebsocketConnectORreConnect();
  }
}

export interface TestCaseData {
  action: string;
  branchname?: string;
  commitMessage: string;
  commitData?: object;
  testName: string;
  testDesc?: string;
  inputData: Array<object>;
  outputData: Array<object>;
  outputSchema: string;
  schemaFileName: string;
  inputDataType: string;
  sortColumn: string;
  comparisonLogic: Array<string>;
  comparisonLogicList: Object;
  assertionMethod: string;
}

@Component({
  selector: 'test-case-dialog',
  templateUrl: 'testCase.html',
  styleUrls: ['./testing.component.css']
})
export class TestCaseDialog {
  inputFileName: String = '';
  outputFileName: String = '';
  constructor(
    public dialogRef: MatDialogRef<TestCaseDialog>,
    private snackBarService: SnackBarService,
    private TranslatePipeService: TranslatePipeService,
    @Inject(MAT_DIALOG_DATA) public data: TestCaseData) {
    this.data.comparisonLogic = Object.keys(this.data.comparisonLogicList);
  }

  onNoClick(): void {
    this.dialogRef.close();
  }
  onclickFileUpload(event) {
    event.target.value = '';
  }

  onInput(ev, key) {
    const file: File = ev.target.files[0];
    this.inputFileName = (key === 'inputData') ? file.name : this.inputFileName;
    this.outputFileName = (key === 'outputData') ? file.name : this.outputFileName;
    const myReader: FileReader = new FileReader();
    myReader.onloadend = (e) => {
      try {
        const result = <string>myReader.result;
        this.data[key] = JSON.parse(atob(result.substr(result.indexOf('base64,') + 7)));
        if (Array.isArray(this.data[key])) {
          if (this.data[key].length > 10) {
            this.removeFile(key);
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.upload_data_limit_upto_10_records`), 'Try Again!', {
              type: 'error'
            });
          }
        } else {
          this.removeFile(key);
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.please_upload_data_in_array_format`), 'Try Again!', {
            type: 'error'
          });
        }
      } catch (e) {
        this.removeFile(key);
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.uploaded_data_is_invalid`), 'Try Again!', {
          type: 'error'
        });
      }
    };
    myReader.readAsDataURL(file);
  }

  onSchemaUpload(ev) {
    const file: File = ev.target.files[0];
    const myReader: FileReader = new FileReader();
    myReader.onloadend = (e) => {
      try {
        const result = <string>myReader.result;
        JSON.parse(atob(result.substr(result.indexOf('base64,') + 7)));
        this.data['schemaFileName'] = file.name;
        this.data['outputSchema'] = result.substr(result.indexOf('base64,') + 7);
      } catch (e) {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.uploaded_JSON_is_invalid`), 'Try Again!', {
          type: 'error'
        });
      }
    };
    myReader.readAsDataURL(file);
  }

  removeFile(input) {
    switch (input) {
      case 'inputData': this.inputFileName = '';
        this.data['inputData'] = [];
        break;
      case 'outputData': this.outputFileName = '';
        this.data['outputData'] = [];
        break;
      case 'schema':
        this.data['outputSchema'] = '';
        this.data['schemaFileName'] = '';
        break;
      default: break;
    }
  }
}

@Component({
  selector: 'schema-viewer',
  styleUrls: ['./testing.component.css'],
  template: `
  <style>
  .div-style {
    max-height: 515px;
    overflow: auto;
    width: 100%;
  }
  </style>
  <h1 mat-dialog-title>
  {{data.fileName}}
  <button mat-icon-button mattooltip1="Close" class="float-right margin-top-5_minus bizvizColor" (click)="onNoClick()">
      <mat-icon aria-label="Close Popup">close</mat-icon>
  </button>
</h1>
<div class="div-style">
  <ngx-json-viewer [json]="data.schema" [expanded]="false"></ngx-json-viewer>
</div>`,
})
export class SchemaViewer {
  constructor(
    public dialogRef: MatDialogRef<SchemaViewer>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  onNoClick(): void {
    this.dialogRef.close();
  }
}

@Component({
  selector: 'failure-report-viewer',
  styleUrls: ['./testing.component.css'],
  template: `<style>
  .div-style {
  max-height: 515px;
  overflow: auto;
  width: 100%;
  }
  .data-div {
  height: calc(90vh - 120px);
  padding: 0px 5px;
  }
  .data {
  overflow: auto;
  height: calc(90vh - 160px);
  width: 300px;
  }
  .comparisonDiv {
  padding: 0;
  margin: 0;
  overflow: hidden;
  }
  .font-14px {
  font-size: 14px;
  }
  .reasonContainer {
  height: calc(90vh - 120px);
  }
</style>
<h1 mat-dialog-title class="mb-0">
  {{data.testname}}
  <button mat-icon-button mattooltip1="Close" class="float-right margin-top-5_minus bizvizColor" (click)="onNoClick()">
     <mat-icon aria-label="Close Popup">close</mat-icon>
  </button>
</h1>
<mat-tab-group class="width-100">
  <mat-tab label="Failure Reason">
     <div class="container reasonContainer p-0">
        <ul style="list-style-type:square;">
           <li *ngFor="let log of data.failReason" class="text-danger">
              <span class="font-14px">{{log}}</span>
           </li>
        </ul>
     </div>
  </mat-tab>
  <mat-tab label="Output Comparison">
     <div class="container row comparisonDiv">
        <div class="col-6 data-div">
           <fieldset class="pb-0 pr-0">
              <legend>Expected Output</legend>
              <div class="data">
                 <ngx-json-viewer [json]="data.expectedOutput" [expanded]="true"></ngx-json-viewer>
              </div>
           </fieldset>
        </div>
        <div class="col-6 data-div">
           <fieldset class="pb-0 pr-0">
              <legend>Actual Output</legend>
              <div class="data">
                 <ngx-json-viewer [json]="data.actualOutput" [expanded]="true"></ngx-json-viewer>
              </div>
           </fieldset>
        </div>
     </div>
  </mat-tab>
</mat-tab-group>`,
})
export class FailureReportViewer {
  constructor(
    public dialogRef: MatDialogRef<FailureReportViewer>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  onNoClick(): void {
    this.dialogRef.close();
  }
}
