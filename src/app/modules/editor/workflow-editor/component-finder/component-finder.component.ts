import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { WorkflowService } from '../../../service/workflow.service';
import { PipelineService } from '../../../service/pipeline.service';
import { HelperService } from '../../../../core/helper/helper.service';
import { EditorService } from '../editor.service';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { Base64Service } from '../../../../shared/service/base64.service';
import { debounceTime, Subject } from 'rxjs';
import * as _ from 'lodash';
import { DraggedDataService } from '../service/dragged-data.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';
import { panelState } from '../../../../shared/animations/panel-slide';
declare let $;

@Component({
  selector: 'app-component-finder',
  templateUrl: './component-finder.component.html',
  styleUrls: ['./component-finder.component.css'],
  animations: [panelState]
})
export class ComponentFinderComponent implements OnInit {
  autoConnectComponent: boolean = true;
  @Input('pipelineId') pipelineId: Array<any>;
  @Input('system') systemComponents: Array<any>;
  @Input('custom') customComponents: Array<any>;
  @Output('closeComponent') closeComponentEmitter: EventEmitter<any> = new EventEmitter();
  currentPanel
  variableList: Array<any> = [];
  name: string;
  value: string;
  pipelineList: any[] = [];
  workflowData: any;
  pipelineComponents: any;
  loader: boolean = false;
  loader1: boolean = false;
  currentElement = 'dp_flowchart';
  componentData: any;
  expandedPipeline = -1;
  public keyUp = new Subject<string>();
  originalPipelineList: string;
  searchOptions: string[] = [];
  allOptions: string[] = [];
  searchInput: string = '';

  constructor(private pipelineService: PipelineService,
    private workflowService: WorkflowService,
    private helperService: HelperService,
    private editorService: EditorService,
    private base64Service: Base64Service,
    private cdRef: ChangeDetectorRef,
    private draggedDataService: DraggedDataService,
    private snackBarService: SnackBarService,
    private TranslatePipeService: TranslatePipeService) {
  }

  closeComponent() {
    this.closeComponentEmitter.emit();
  }

  setCurrentPanel(index): void {
    if (this.currentPanel !== undefined) {
      this.pipelineList[this.currentPanel].state = 'inactive';
    }

    if (this.currentPanel !== index) {
      this.currentPanel = index;
      this.pipelineList[this.currentPanel].state = 'active';
      this.getPipelineData(this.pipelineList[this.currentPanel].pipelineId, index)
    } else {
      this.currentPanel = undefined;
    }
  }

  ngOnInit() {
    this.loader = true;
    this.pipelineService.getAllPipeline().subscribe(
      res => {
        if (res.data) {
          const pipelines = res.data.filter(p => p.components && p.components.length && p.pipelineId !== this.pipelineId)
          this.pipelineList = pipelines.map(i => ({ ...i, state: 'inactive' }));
          this.originalPipelineList = JSON.stringify(this.pipelineList);
          this.pipelineList.forEach(pipeline => {
            this.allOptions.push(pipeline['pipelineDefinition'].name);
            pipeline['components'].forEach(component => {
              this.allOptions.push(component.displayName);
            })
          })
          // const subscription = this.keyUp
          //   .pipe(debounceTime(10))
          //   .subscribe(ev => {
          //     if (ev['target']['value'] === '') {
          //       this.pipelineList = JSON.parse(this.originalPipelineList);
          //     }
          //     this.searchOptions = this.allOptions;
          //     this.searchInput = ev['target']['value'];
          //     this.searchOptions = this.searchOptions.reduce((p, d) => {
          //       if (d.toLowerCase().includes(this.searchInput.toLowerCase())) {
          //         p.push(d);
          //       }
          //       return p;
          //     }, []);
          //   });
        }
        // this.loader = false;
      }, error => {
        this.loader = false;
      }
    );
    this.editorService.getAllComponents().subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success) {
          this.componentData = result;
        }
        this.loader = false
      },error => {
        this.loader = false
      }
    );
  }

  get pipelineLength(){
    return this.pipelineList.length
  }

  applyFilter(event) {
    // console.log(event);

    // this.searchInput = event;
    // this.searchOptions = this.searchOptions.reduce((p, d) => {
    //   if (d.toLowerCase().includes(this.searchInput.toLowerCase())) {
    //     p.push(d);
    //   }
    //   return p;
    // }, []);



    const searchTerm = event.toLowerCase();
    this.pipelineList = JSON.parse(this.originalPipelineList);
    this.pipelineList = this.pipelineList.reduce((list, pipeline) => {
      const pipelineNameMatches = pipeline.pipelineDefinition?.name?.toLowerCase().includes(searchTerm);
      const matchingComponents = pipeline.components?.filter(component =>
        component.displayName?.toLowerCase().includes(searchTerm)
      ) || [];
      if (pipelineNameMatches) {
        list.push(pipeline);
      } else if (matchingComponents.length > 0) {
        list.push({
          ...pipeline,  
          components: matchingComponents 
        });
      }
      return list;
    }, []);
    // const subscription = this.keyUp
    //   .pipe(debounceTime(10))
    //   .subscribe(ev => {
    //     if (ev['target']['value'] === '') {
    //       this.pipelineList = JSON.parse(this.originalPipelineList);
    //     }
    //     this.searchOptions = this.allOptions;
    //     this.searchInput = ev['target']['value'];
    //     this.searchOptions = this.searchOptions.reduce((p, d) => {
    //       if (d.toLowerCase().includes(this.searchInput.toLowerCase())) {
    //         p.push(d);
    //       }
    //       return p;
    //     }, []);
    //   });
  }

  findComponent(compName) {
    this.pipelineList = JSON.parse(this.originalPipelineList);
    this.pipelineList = this.pipelineList.reduce((list, pipeline) => {
      if (pipeline['pipelineDefinition'].name === compName) {
        list.push(pipeline);
      } else {
        pipeline['components'] = pipeline['components'].reduce((innerList, component) => {
          if (component.displayName === compName) {
            innerList.push(component);
          }
          return innerList;
        }, []);
        if (pipeline['components'].length > 0) {
          list.push(pipeline);
        }
      }
      return list;
    }, []);
  }

  getPipelineData(pipelineId, index) {
    this.expandedPipeline = index;
    let idx = this.pipelineList.findIndex(pipeline => pipeline['pipelineId'] === pipelineId);
    this.pipelineList[idx]['components'] = [];
    this.loader1 = true;
    this.workflowService.getWorkflowById(pipelineId)
      .subscribe(response => {
        this.pipelineList[idx]['components'] = [];
        if (response && response.success) {
          this.workflowData = JSON.parse(response.data.workFlowJson['ui.flowchart']);
          Object.keys(this.workflowData.operators).forEach(op => {
            if (this.workflowData.operators[op].type.hasOwnProperty('componentId') &&
              !this.workflowData.operators[op].type.hasOwnProperty('eventName')) {
              delete this.workflowData.operators[op].type.componentInstanceId;
              // delete this.workflowData.operators[op].type.action;
              this.pipelineList[idx]['components'].push(this.workflowData.operators[op]);
            }
          })
          let data = response.data.workFlowJson['com.pipeline'];
          if (data && data !== 'null') {
            data = this.base64Service.decode(data);
            this.pipelineComponents = JSON.parse(data);
          }
        }
        this.loader1 = false;
      });
  }

  // create dom for event drag 
  onDragStart(event: DragEvent, component) {
    let componentCopy = _.cloneDeep(component);
    const componentData = component.type
    const parentOperatorId = componentData.UiId;
    const childOperatorId = this.helperService.getUniqueId();
    const index = this.pipelineComponents.findIndex(comp => comp.id === componentData.UiId);
    if (index == -1) {
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.component_not_Configured`), 'Try another component', { type: 'error' });
      return false;
    }
    componentCopy.left = (event.pageX - $('#' + this.currentElement).offset().left) + $(window).scrollLeft() - 50;
    componentCopy.top = (event.pageY - $('#' + this.currentElement).offset().top) + $(window).scrollTop() - 50;
    componentCopy.type.UiId = childOperatorId;
    componentCopy.type.version = this.componentData.data.find(rd => rd.componentId === componentData.componentId)?.version;
    let copyPipelineComponent = _.cloneDeep(this.pipelineComponents[index]);
    copyPipelineComponent.data.uiJson.data.type.version = componentCopy.type.version;
    delete copyPipelineComponent.data.uiJson.data.type.componentInstanceId;
    copyPipelineComponent.data.uiJson.data.type.invocationMethodType = componentCopy.type.invocationMethodType;
    copyPipelineComponent.data.data.containerImageVersion = componentCopy.type?.version;
    copyPipelineComponent.data.data.invocationMethodType = componentCopy.type.invocationMethodType;
    delete copyPipelineComponent.data.data.componentInstanceId;
    delete copyPipelineComponent.data.uiJson.data.type.action;
    delete copyPipelineComponent.data.data.action;
    copyPipelineComponent.data.data.UiId = childOperatorId;
    copyPipelineComponent.data.uiJson.id = childOperatorId;
    copyPipelineComponent.data.uiJson.data.type.UiId = childOperatorId;
    copyPipelineComponent.id = childOperatorId;
    copyPipelineComponent.data.data.action = 'stop';
    copyPipelineComponent.data.data.inEvent = '';
    copyPipelineComponent.data.data.outEvent = [];
    sessionStorage.setItem('objectBrowserCopyComponent', JSON.stringify({ id: childOperatorId, data: copyPipelineComponent.data }));

    const placeholder = document.createElement('div');
    placeholder.style.width = '70px';
    placeholder.style.height = '70px';
    placeholder.style.background = '#00000035';
    placeholder.classList.add('border', 'rounded', 'position-relative');

    const textElement = document.createElement('div');
    textElement.innerText = componentData.name;
    textElement.style.height = '20px';
    textElement.classList.add('overflow-text', 'font-size-10', 'p-1', 'text-center');
    placeholder.appendChild(textElement);

    const leftNode = document.createElement('div');
    const rightNode = document.createElement('div');
    if (component.type.componentUIMetaData.connector.endpoint.in === 0) {
      rightNode.classList.add('dot-right');
      placeholder.appendChild(rightNode);
    }
    if (component.type.componentUIMetaData.connector.endpoint.out === 0) {
      rightNode.classList.add('dot-right');
      placeholder.appendChild(rightNode);
    }
    if (component.type.componentUIMetaData.connector.endpoint.in === 1 && component.type.componentUIMetaData.connector.endpoint.out === 1) {
      leftNode.classList.add('dot-left');
      placeholder.appendChild(leftNode);
      rightNode.classList.add('dot-right');
      placeholder.appendChild(rightNode);
    }
    const img = document.createElement('img');
    img.src = componentData.componentUIMetaData.icon;
    img.style.width = '100%';
    img.style.height = 'Calc(100% - 26px)';
    placeholder.appendChild(img);

    event.dataTransfer?.setDragImage(placeholder, 35, 35);
    document.body.appendChild(placeholder);
    if (this.autoConnectComponent) {
      this.draggedDataService.setDraggedData(componentData);
    } else {
      this.draggedDataService.setDraggedData(null);
    }
  }

  onDragEnd(event: DragEvent, eventData) {
    const placeholder = document.querySelector('.drag-placeholder');
    if (placeholder) {
      placeholder.remove();
    }
  }

  getComponentImage(id) {
    let comp = {};
    this.systemComponents.forEach(type => {
      if (type.data.some(component => component.componentId === id)) {
        comp = type.data.find(component => component.componentId === id);
      }
    })
    if (!!comp) {
      this.customComponents.forEach(type => {
        if (type.data.some(component => component.componentId === id)) {
          comp = type.data.find(component => component.componentId === id);
        }
      })
    }
    if (comp && comp['componentUIMetaData']) {
      return comp['componentUIMetaData'].icon;
    } else {
      return 'assets/svg/components/Output.svg';
    }
  }

  ngAfterViewChecked() {
    this.cdRef.detectChanges();
  }

}
