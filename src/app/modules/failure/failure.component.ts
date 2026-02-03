import {
  animate,
  state,
  style,
  transition,
  trigger,
} from "@angular/animations";
import { Component, EventEmitter, HostListener, Input, OnInit, Output } from "@angular/core";
import { MatChipInputEvent } from "@angular/material/chips";
import { ActivatedRoute, Router } from "@angular/router";
import { Subject } from "rxjs";
import { SnackBarService } from "../../core/helper/snack-bar.service";
import { EditorService } from "../editor/workflow-editor/editor.service";
import { PipelineService } from "../service/pipeline.service";
import { ENTER } from "@angular/cdk/keycodes";
import { MatTableDataSource } from "@angular/material/table";
import { MatDialog } from "@angular/material/dialog";
import { DrawerWrapper } from "../../shared/dialogs/drawer-wrapper/drawer-wrapper.component";
import { TranslatePipeService } from "../../core/services/translate-service/translate-pipe.service";

@Component({
  selector: "app-failure",
  templateUrl: "./failure.component.html",
  styleUrls: ["./failure.component.css"],
  animations: [
    trigger("detailExpand", [
      state("collapsed", style({ height: "0px", minHeight: "0" })),
      state("expanded", style({ height: "*" })),
      transition(
        "expanded <=> collapsed",
        animate("225ms cubic-bezier(0.4, 0.0, 0.2, 1)")
      ),
    ]),
  ],
})
export class FailureComponent implements OnInit {
  @Input("componentData") componentData = null;
  dataSource: any;
  columnsToDisplay = [];
  expandedElement: any;
  queryParams: any;
  pipelineId: any;
  selectedCompInstanceId: string;
  loaderSpinner: boolean = false;
  loaderSpinner1: boolean = false;
  pipelineInfo: Object = { isRunning: false, pipelineDefinition: { name: "" } };
  isPipelineRunning: boolean = false;
  pipelineComponents: any = [];
  systemComponents: Array<Object>;
  public keyUp = new Subject<string>();
  selectedComponent: Object;
  noData: boolean = false;
  originalPipelineComponents: Array<Object> = [];
  filter: Array<Object> = [];
  projection: Array<Object> = [{ pipelineId: 0 }, { _id: 0 }];
  readonly separatorKeysCodes = [ENTER] as const;
  sortKey: Number = -1;
  limit: string = "10";
  menuData: any;
  sortData: { key: string, value: Number }[] = [{ key: 'pipelineAllData.matOption.ascending', value: 1 }, { key: 'pipelineAllData.matOption.descending', value: -1 }]
  @Output('closeDrawer') action: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private pipelineService: PipelineService,
    private editorService: EditorService,
    private snackBarService: SnackBarService,
    private dialog: MatDialog,
    private TranslatePipeService: TranslatePipeService
  ) {
    this.editorService.getAllComponents().subscribe(
      (result) => {
        if (result && result.hasOwnProperty("success") && result.success) {
          this.systemComponents = result.data;
        }
      },
      (error) => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), "Try Again!", {
          type: "error",
        });
      }
    );
  }

  refreshFailure(){
    this.editorService.getAllComponents().subscribe(
      (result) => {
        if (result && result.hasOwnProperty("success") && result.success) {
          this.systemComponents = result.data;
        }
      },
      (error) => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), "Try Again!", {
          type: "error",
        });
      }
    );
    this.onLandingTime()
  }

  onLandingTime(){
    if (this.componentData) {
      this.pipelineId = this.componentData.pipelineId ? this.componentData.pipelineId : '';
      this.selectedCompInstanceId = this.componentData.instanceId ? this.componentData.instanceId : '';
    } else {
      this.queryParams = this.route.queryParams.subscribe((params) => {
        this.pipelineId = params.id ? params.id : '';
        this.selectedCompInstanceId = params.instanceId ? params.instanceId : '';
      });
    }
    this.loaderSpinner = true;
    this.pipelineService.getPipelineById(this.pipelineId).subscribe(
      (res) => {
        if (res && res.hasOwnProperty("success") && res["success"]) {
          this.pipelineInfo = res.data;
          this.isPipelineRunning = res["data"]["isRunning"];
          if (res.data.components && res.data.components.length) {
            this.pipelineComponents = res.data.components
            this.originalPipelineComponents = this.pipelineComponents;
            this.selectedCompInstanceId = this.selectedCompInstanceId ? this.selectedCompInstanceId : this.pipelineComponents[0].componentInstanceId;
            this.selectFailureComponent(this.selectedCompInstanceId);
          } else {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.no_components_found`), "Redirecting to pipeline!", { type: "error" }
            );
            setTimeout(() => {
              this.router.navigateByUrl(
                `${"/editor"}?id=${this.pipelineId}`
              );
              this.closeDrawer()
            }, 1500);
          }
          this.loaderSpinner = false;
        }
      },
      (error) => {
        this.loaderSpinner = false;
      }
    );
  }

  ngOnInit() {
    this.onLandingTime()
  }

  navigate(type: string = '') {
    let path: string = "";
    let requireID: boolean = true;
    switch (type) {
      case "edit":
        path = "/editor";
        break;

      case 'test':
        path = '/testing';
        break;

      case 'monitoring':
        path = '/monitoring';
        break;

      case 'list':
        path = '/pipelines';
        requireID = false;
        break;
    }
    if (requireID) {
      path += `?id=${this.pipelineId}`;
    }
    this.router.navigateByUrl(path);
  }

  closeDrawer() {
    this.action.emit({ action: true })
  }

  gotoCompMonitoring(tab) {
    this.dialog.open(DrawerWrapper, {
      data: {
        title: 'Pipeline Monitoring',
        component: 'monitoring',
        componentData: {
          pipelineId: this.pipelineId,
          tab,
          instanceId: this.menuData
        }
      },
      height: 'calc(100vh - 40px)',
      width: '90vw',
      maxWidth: 'none',
      position: { right: '0', top: '0' },
      panelClass: ["animate__animated", "animate__slideInRight", 'drawer-wrapper']
    })
  }

  applyFilter(filterValue: string) {
    this.pipelineComponents = this.originalPipelineComponents;
    filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase()
    this.pipelineComponents = this.pipelineComponents.filter(list => {
      return list.displayName.toLowerCase().includes(filterValue)
    })
  }

  selectFailureComponent(component) {
    this.selectedCompInstanceId = component;
    this.loaderSpinner1 = true;
    this.selectedComponent = this.pipelineComponents.find(
      (pc) => pc.componentInstanceId === component
    );
    this.sortKey = -1;
    this.limit = "10";
    this.filter = [{ componentInstanceId: component }];
    this.projection = [{ pipelineId: 0 }, { _id: 0 }];
    this.pipelineService.getFailureData(component).subscribe(
      (result) => {
        if (result && result.success && !!result.data.length) {
          this.noData = false;
          result.data.forEach((d) => {
            Object.assign(
              d,
              Object.assign(
                {},
                ...Object.keys(d.data).map((key) => {
                  return { ["data." + key]: d.data[key] };
                })
              )
            );
            if (d.eventTime) {
              d.eventTime = new Date(d.eventTime).toLocaleString();
            }
            delete d.data;
          });
          this.columnsToDisplay = Object.keys(result.data[0]);
          const removeFields = [
            "_id",
            "pipelineId",
            "componentInstanceId",
            "inEvent",
            "cause",
          ];
          this.columnsToDisplay = this.removeFromArray(
            this.columnsToDisplay,
            removeFields
          );
          this.dataSource = new MatTableDataSource(result.data);
        } else {
          this.noData = true;
        }
        this.loaderSpinner1 = false;
      },
      (error) => {
        this.loaderSpinner1 = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), "Try Again!", {
          type: "error",
        });
      }
    );
  }

  removeFromArray(original, remove) {
    return original.filter((value) => !remove.includes(value));
  }

  getComponentImage(id) {
    let comp = {};
    if (this.systemComponents && this.systemComponents.length > 0) {
      this.systemComponents.forEach((component) => {
        if (component["componentId"] === id) {
          comp = component;
        }
      });
      if (comp && comp["componentUIMetaData"]) {
        return comp["componentUIMetaData"].icon;
      } else {
        return "assets/svg/components/Output.svg";
      }
    }
  }

  resetFilter() {
    this.selectFailureComponent(this.selectedCompInstanceId);
  }

  filterRecords() {
    this.loaderSpinner1 = true;
    var data = {
      filter: JSON.stringify(
        Object.assign({ pipelineId: this.pipelineId }, ...this.filter)
      ),
      projection: JSON.stringify(Object.assign({}, ...this.projection)),
      sort: JSON.stringify({ _id: this.sortKey }),
      limit: parseInt(this.limit),
      spaceKey: sessionStorage.getItem('bvz_spacekey')
    };
    this.pipelineService.getFailurepreview(data).subscribe(
      (result) => {
        if (result && result.success && !!result.data.length) {
          this.noData = false;
          result.data.forEach((d) => {
            Object.assign(
              d,
              Object.assign(
                {},
                ...Object.keys(d.data).map((key) => {
                  return { ["data." + key]: d.data[key] };
                })
              )
            );
            if (d.eventTime) {
              d.eventTime = new Date(d.eventTime).toLocaleString();
            }
            delete d.data;
          });
          this.columnsToDisplay = Object.keys(result.data[0]);
          const removeFields = ["componentInstanceId", "inEvent", "cause"];
          this.columnsToDisplay = this.removeFromArray(
            this.columnsToDisplay,
            removeFields
          );
          this.dataSource = new MatTableDataSource(result.data);
        } else {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.no_data_found`), '', {
            type: 'error'
          })
          this.noData = true;
        }
        this.loaderSpinner1 = false;
      },
      (error) => {
        this.loaderSpinner1 = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), "Try Again!", {
          type: "error",
        });
      }
    );
  }

  addFilter(event: MatChipInputEvent): void {
    const value = (event.value || "").trim();
    let obj;
    if (value) {
      if (value.split(":").length > 2) {
        let resulting_object = {};
        eval(
          "resulting_object = new Object(" +
          value.split(":").slice(1).join(":").trim() +
          ")"
        );
        obj = { [value.split(":")[0]]: resulting_object };
      } else {
        if (
          value.split(":")[1].trim() === "true" ||
          value.split(":")[1].trim() === "false"
        ) {
          switch (value.split(":")[1].trim()) {
            case "true":
              obj = { [value.split(":")[0]]: true };
              break;
            case "false":
              obj = { [value.split(":")[0]]: false };
              break;
          }
        } else {
          obj = {
            [value.split(":")[0]]: isNaN(parseFloat(value.split(":")[1].trim()))
              ? value.split(":")[1].trim().slice(1, -1)
              : parseFloat(value.split(":")[1].trim()),
          };
        }
      }
      this.filter.push(obj);
    }
    event.input.value = "";
  }

  addProjection(event: MatChipInputEvent): void {
    const value = (event.value || "").trim();
    if (value) {
      let obj = {
        [value.split(":")[0]]:
          /^\d+$/.test(value.split(":")[1].trim())
            ? parseInt(value.split(":")[1].trim())
            : isNaN(parseFloat(value.split(":")[1].trim()))
              ? value.split(":")[1].trim().slice(1, -1)
              : value.split(":")[1].trim(),
      };
      this.projection.push(obj);
    }
    event.input.value = "";
  }

  removeFilter(f: any): void {
    const index = this.filter.indexOf(f);
    if (index >= 0) {
      this.filter.splice(index, 1);
    }
  }

  removeProjection(p: any): void {
    const index = this.projection.indexOf(p);
    if (index >= 0) {
      this.projection.splice(index, 1);
    }
  }
}
