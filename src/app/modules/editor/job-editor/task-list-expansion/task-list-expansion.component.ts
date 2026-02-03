import { Component, Input, OnInit } from '@angular/core';
import { panelState } from '../../../../shared/animations/panel-slide';
import { DraggedDataService } from '../../workflow-editor/service/dragged-data.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-task-list-expansion',
  templateUrl: './task-list-expansion.component.html',
  styleUrls: ['./task-list-expansion.component.css'],
  animations: [panelState]
})
export class TaskListExpansionComponent implements OnInit {

  @Input('data') tasks: Array<any>;
  @Input('error') errorMessage: string;
  @Input('autoConnectComponent') autoConnectComponent: boolean;
  currentPanel;
  dragEnabled: boolean = true;
  constructor(private draggedDataService: DraggedDataService,
              private TranslatePipeService:TranslatePipeService) { }

  ngOnInit() {
  }

  setCurrentPanel(index): void {
    if (this.currentPanel !== undefined) {
      this.tasks[this.currentPanel].state = 'inactive';
    }

    if (this.currentPanel !== index) {
      this.currentPanel = index;
      this.tasks[this.currentPanel].state = 'active';
    } else {
      this.currentPanel = undefined;
    }
  }

  ngOnChanges() {
    this.tasks.find((t)=>{
      t.title = t.title === 'Readers' ? 'pipelineAllData.matOption.readers' :
                t.title === 'Writers' ? 'pipelineAllData.matOption.writers' :
                t.title === 'Transformations' ? 'pipelineAllData.matOption.Transformations' : t.title
                // t.title === 'Python Task' ? 'pipelineAllData.matOption.Python Task' : t.title
    })
    if (this.tasks.length > 0) {
      this.currentPanel = undefined;
      this.setCurrentPanel(undefined);
    }
    const idx = this.tasks.findIndex(t => t.state === 'active')
    if (idx > -1) {
      // this.currentPanel = idx;
      this.setCurrentPanel(idx);
    }
  }
  onDragStart(event: DragEvent, component) {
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
    const leftNode = document.createElement('div');
    const rightNode = document.createElement('div');
    if (component.taskUIMetaData.connector.endpoint.in === 0) {
      leftNode.classList.add('dot-right');
      placeholder.appendChild(leftNode);
    }
    if (component.taskUIMetaData.connector.endpoint.out === 0) {
      rightNode.classList.add('dot-left');
      placeholder.appendChild(rightNode);
    }
    if (component.taskUIMetaData.connector.endpoint.out === 'n' && component.taskUIMetaData.connector.endpoint.in === 1 || component.taskUIMetaData.connector.endpoint.in === 2 || component.taskUIMetaData.connector.endpoint.out === 1) {
      leftNode.classList.add('dot-left');
      placeholder.appendChild(leftNode);
      rightNode.classList.add('dot-right');
      placeholder.appendChild(rightNode);
    }
    const img = document.createElement('img');
    img.src = component.taskUIMetaData.icon;
    img.style.width = '100%';
    img.style.height = 'Calc(100% - 26px)';
    placeholder.appendChild(img);
    event.dataTransfer?.setDragImage(placeholder, 35, 35);
    document.body.appendChild(placeholder);
    if (this.autoConnectComponent) {
      this.draggedDataService.setjobDraggedData(component);
    } else {
      this.draggedDataService.setjobDraggedData(null);
    }
  }

  onDragEnd(event: DragEvent, eventData) {
    const placeholder = document.querySelector('.drag-placeholder');
    if (placeholder) {
      placeholder.remove();

    }
  }

  getTaskName(taskName:string){
    return  this.TranslatePipeService.BDBtranslateService(`pipelineAllData.componentName.${taskName}`)
  }

}
