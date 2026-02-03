import { Component, OnInit, Input, OnChanges } from '@angular/core';
import { panelState } from '../../shared/animations/panel-slide';
import { DraggedDataService } from '../editor/workflow-editor/service/dragged-data.service';
import { TranslatePipeService } from '../../core/services/translate-service/translate-pipe.service';
import { PipelineService } from '../service/pipeline.service';

@Component({
  selector: 'app-ng-expansion-panel',
  templateUrl: './ng-expansion-panel.component.html',
  styleUrls: ['./ng-expansion-panel.component.css'],
  animations: [panelState]
})
export class NgExpansionPanelComponent implements OnInit, OnChanges {

  @Input('data') components: Array<any>;
  @Input('error') errorMessage: string;
  @Input('autoConnectComponent') autoConnectComponent: boolean;
  @Input() disableScheduler: boolean;
  currentPanel;
  dragEnabled: boolean = true;
  constructor(private draggedDataService: DraggedDataService,
    private pipelineService:PipelineService,
    private TranslatePipeService:TranslatePipeService) { }

  ngOnInit() {
    this.components.find((c)=>{
      c.title = c.title === "Readers" ? "pipelineAllData.matOption.readers" :
      c.title = c.title === "Writers" ? "pipelineAllData.matOption.writers" :
      c.title = c.title === "Consumers" ? "pipelineAllData.matOption.consumers" :
      c.title = c.title === "Producers" ? "pipelineAllData.matOption.producers" :
      c.title = c.title === "Transformations" ? "pipelineAllData.matOption.transformations" :
      c.title = c.title === "Machine Learning" ? "pipelineAllData.matOption.machine_Learning" :
      c.title = c.title === "Scripting" ? "pipelineAllData.matOption.scripting" :
      c.title = c.title === "Alerts" ? "pipelineAllData.matOption.alerts" :
      c.title = c.title === "Scheduler" ? "pipelineAllData.matOption.scheduler"  : c.title
    })
  }

  setCurrentPanel(index): void {
    if (this.currentPanel !== undefined) {
      this.components[this.currentPanel].state = 'inactive';
    }

    if (this.currentPanel !== index) {
      this.currentPanel = index;
      this.components[this.currentPanel].state = 'active';
    } else {
      this.currentPanel = undefined;
    }
  }

  ngOnChanges() {
    this.components.find((c)=>{
      c.title = c.title === "Readers" ? "pipelineAllData.matOption.readers" :
      c.title = c.title === "Writers" ? "pipelineAllData.matOption.writers" :
      c.title = c.title === "Consumers" ? "pipelineAllData.matOption.consumers" :
      c.title = c.title === "Producers" ? "pipelineAllData.matOption.producers" :
      c.title = c.title === "Transformations" ? "pipelineAllData.matOption.transformations" :
      c.title = c.title === "Machine Learning" ? "pipelineAllData.matOption.machine_Learning" :
      c.title = c.title === "Scripting" ? "pipelineAllData.matOption.scripting" :
      c.title = c.title === "Alerts" ? "pipelineAllData.matOption.alerts" :
      c.title = c.title === "Scheduler" ? "pipelineAllData.matOption.scheduler"  : c.title
    })
    if (this.components.length === 1) {
      this.currentPanel = undefined;
      this.setCurrentPanel(0);
    }
  }

  // create dom for event drag 
  onDragStart(event: DragEvent, component) {
    sessionStorage.removeItem('objectBrowserCopyComponent'); // to clear component is been draged from search component

    const placeholder = document.createElement('div');
    placeholder.style.width = '70px';
    placeholder.style.height = '70px';
    placeholder.style.background = '#00000035';
    placeholder.classList.add('border', 'rounded', 'position-relative');

    const textElement = document.createElement('div');
    textElement.innerText = component.name;
    textElement.style.height = '20px';
    textElement.classList.add('overflow-text', 'font-size-10', 'p-1', 'text-center');
    placeholder.appendChild(textElement);
    const rightNode = document.createElement('div');
    const leftNode = document.createElement('div');
    if (component.componentUIMetaData.connector.endpoint.in === 0) {
      rightNode.classList.add('dot-right');
      placeholder.appendChild(rightNode);
    }
    if (component.componentUIMetaData.connector.endpoint.out === 0) {
      leftNode.classList.add('dot-left');
      placeholder.appendChild(leftNode);
    }
    if (component.componentUIMetaData.connector.endpoint.out === 1 && component.componentUIMetaData.connector.endpoint.in === 1) {
      leftNode.classList.add('dot-left');
      placeholder.appendChild(leftNode);
      rightNode.classList.add('dot-right');
      placeholder.appendChild(rightNode);
    }
    const img = document.createElement('img');
    img.src = component.componentUIMetaData.icon;
    img.style.width = '100%';
    img.style.height = 'Calc(100% - 26px)';
    placeholder.appendChild(img);

    event.dataTransfer?.setDragImage(placeholder, 35, 35);
    document.body.appendChild(placeholder);

    if (this.autoConnectComponent) {
      this.draggedDataService.setDraggedData(component);
    } else {
      this.draggedDataService.setDraggedData(null);
    }
    // this.pipelineService.getComponentData(component.componentId).subscribe((res)=>{
    //   component.componentUIMetaData.properties.filter((e)=>{
    //     Object.keys(res.data[0]).forEach((serValues)=>{
    //       if(serValues === e.key){
    //         e.value = res.data[0][serValues]
    //       }
    //     })
    //   })
    // })
  }

  onDragEnd(event: DragEvent, eventData) {
    const placeholder = document.querySelector('.drag-placeholder');
    if (placeholder) {
      placeholder.remove();
    }
  }

  getComponentName(event:string){
    return  this.TranslatePipeService.BDBtranslateService(`pipelineAllData.componentName.${event}`)
  }

}
