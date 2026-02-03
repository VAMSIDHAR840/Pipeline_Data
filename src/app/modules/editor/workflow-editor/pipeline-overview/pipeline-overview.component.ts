import { Component, Inject, OnInit } from "@angular/core";
import { PipelineService } from "../../../../modules/service/pipeline.service";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";

@Component({
  selector: "app-pipeline-overview-component",
  templateUrl: "./pipeline-overview.component.html",
  styleUrls: ["./pipeline-overview.component.css"],
})
export class PipelineOverviewComponent implements OnInit {
  pipelineInfo = null;
  componentData = [];
  data = null;
  loader: boolean = false;
  editable: boolean = false;
  hideImageSS: boolean = true;
  removeShowLevel: boolean = false;
  themeColor: string = 'var(--biz-text-color)'
  properties = { height: 70, width: 70 }

  constructor(
    private _pipelineService: PipelineService,
    public dialogRef: MatDialogRef<PipelineOverviewComponent>,
    @Inject(MAT_DIALOG_DATA) public dialogData: any
  ) { }

  closeDrawer(){
    this.dialogRef.close()
  }
  
  ngOnInit(): void {
    this.data = {
      pipelineId: this.dialogData.pipelineId,
    };
    this.loader = true;
    this._pipelineService
      .getPipelineRelations(this.data.pipelineId)
      .subscribe((pipelineRelation) => {
        this._pipelineService
          .getPipelineById(this.data.pipelineId)
          .subscribe((metaData) => {
            const date = new Date(metaData.data.createdOn.slice(0, -9));
            this.pipelineInfo = {
              pipelineName: metaData.data.pipelineDefinition.name,

              createDate: date.toUTCString(),
            };
            this._pipelineService
              .getPipelineComponentConfig(this.data.pipelineId)
              .subscribe((configuration) => {
                for (let key in pipelineRelation.data) {
                  pipelineRelation.data[key].forEach((data) => {
                    const component = {
                      level: data.level,
                      parent: data.parent,
                      component: data.componentIdentity,
                      showLevel: true,
                    };
                    this.componentData.push(component);
                  });
                }
                for (let i = 0; i < this.componentData.length; i++) {
                  const component = metaData.data.components.filter(
                    (component) =>
                      component.componentInstanceId ===
                      this.componentData[i].component.componentInstanceId
                  )[0];
                  delete this.componentData[i]["component"]["name"];
                  this.componentData[i] = {
                    ...this.componentData[i],
                    component: {
                      ...this.componentData[i].component,
                      componentMetaData: component.componentMetaData,
                      displayName: component.displayName,
                      componentDesc: component.componentDesc,
                      invocationMethodType: component.invocationMethodType,
                      deploymentType: component.deploymentType,
                      containerImageVersion: component.containerImageVersion,
                    },
                  };
                }
                for (let i = 0; i < this.componentData.length; i++) {
                  const component = configuration.data.filter(
                    (component) =>
                      component.componentInstId ===
                      this.componentData[i].component.componentInstanceId
                  )[0];
                  if (component) {
                    const configure = {
                      type: component?.configurationType,
                      config:
                        component.configuration.confDetails[
                        component.configurationType
                        ][this.componentData[i].component.invocationMethodType][
                        this.componentData[i].component.deploymentType ===
                          "spark"
                          ? "spark"
                          : "nonspark"
                        ],
                    };
                    this.componentData[i] = {
                      ...this.componentData[i],
                      component: {
                        ...this.componentData[i].component,
                        icon: component.componentUIMetaData.icon,
                        iconSize: { height: 50, width: 50 },
                        configuration: configure,
                      },
                    };
                  }
                }
                this.loader = false;
              });
          });
      });
  }

  getremoveLevel() {
    this.removeShowLevel = this.componentData.filter(c => c.showLevel).length ? false : true;
  }

  showLevelAllChange() {
    for (let i = 0; i < this.componentData.length; i++) {
      this.componentData[i].showLevel = !this.removeShowLevel;
    }
  }

  edit(value) {
    this.editable = value;
    this.getremoveLevel();
  }

  removeLevelDiv(componentInstanceId) {
    for (let i = 0; i < this.componentData.length; i++) {
      if (this.componentData[i].component.componentInstanceId === componentInstanceId) {
        this.componentData[i].showLevel = !this.componentData[i].showLevel;
        break;
      }
    }
    this.getremoveLevel();
  }

  scrollToLevel(componentInstanceId: string) {
    const component = document.querySelector(
      `.pipeline-overview #${componentInstanceId}`
    );
    component.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  closeDialog() {
    this.dialogRef.close();
  }

  downloadPDF() {
    const pipelineOverview = document.querySelector(
      ".pipeline-overview"
    ) as HTMLElement;
    let downloadWindow = window.open("", "Pipeline Overview");
    downloadWindow.document.write(
      `<html><head><title>Pipeline Overview</title>`
    );
    downloadWindow.document.write(
      "</head><body style='width: 90%; margin: 1rem auto;'>"
    );
    downloadWindow.document.write(pipelineOverview.innerHTML);
    downloadWindow.document.write("</body></html>");
    downloadWindow.document.close(); // necessary for IE >= 10
    downloadWindow.focus(); // necessary for IE >= 10*/
    downloadWindow.print();
  }
}
