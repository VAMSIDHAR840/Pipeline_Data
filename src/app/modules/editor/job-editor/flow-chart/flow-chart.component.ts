import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import * as panzoom from "panzoom";
import { INodeRule } from '../../../../modules/ng-flowchart/ng-flowchart.component';
import { HelperService } from '../../../../core/helper/helper.service';
import { Base64Service } from '../../../../shared/service/base64.service';
import { FlowChartService } from './flow-chart.service';
import { IChartModel } from './model/flow-data';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { distinctUntilChanged, filter, interval, Observable, Subject, Subscription, takeUntil, tap } from 'rxjs';
import { JobEditorService } from '../job-editor.service';
import { EditorService } from '../../workflow-editor/editor.service';
import { DraggedDataService } from '../../workflow-editor/service/dragged-data.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';
import { ChartInterfaceService } from '../../../../modules/jobs/chat-interface/chatintercace.service';
import { AppState } from '../../../jobs/NgRx/app.state';
import { Store } from '@ngrx/store';
import { selectMetadataandValues } from '../../../../modules/jobs/NgRx/chat-data/chat.selector';
import { ITaskMetaData, ITaskMetaDataValues } from '../../../../modules/jobs/NgRx/models/task-metadata.interface';
import { allTasksData, clearTasksData } from '../../../../modules/jobs/NgRx/chat-data/chat.action';
declare let $;
@Component({
  selector: 'app-flow-chart',
  templateUrl: './flow-chart.component.html',
  styleUrls: ['./flow-chart.component.css']
})
export class FlowChartComponent implements OnInit {

  currentElement = 'job_flowchart';
  jobId: string;
  isSelectedIsComp: boolean = false;
  removeOut: boolean = false;
  removeIn: boolean = false;
  isIn: boolean = false;
  isOut: boolean = false;
  connectedOuters: any[] = [];
  connectedInners: any[] = [];
  totalOutputConnectors: any[] = [];
  totalInputConnectors: any[] = [];
  possibleZooms = [0.5, 0.75, 1, 2, 3];
  leftPadding = '18.4rem'
  currentZoom = 2;
  operatorId: string;
  subscribeInterval: any;
  uiFlowchart = "{\"operators\":{},\"links\":{},\"operatorTypes\":{}}" //no needed
  allowDirectLink = ['comp_15318105046662284']; //no needed
  private destroy$ = new Subject<void>();
  @Input('jobBaseInfoId') jobBaseInfoId: string;
  @Input('jobRunningStatus') jobStatus: boolean;
  // @Input('isMultitask') isMultitask : boolean
  @Input() rule: INodeRule;
  @Input() event: any;
  @Input('data') flowchartData: IChartModel;
  @Input() selectSuccess: any;
  @Output('enableSavePipelineFlag') enableSavePipelineFlag = new EventEmitter<any>();
  @Output('onSelect') componentSelect = new EventEmitter<any>();
  @Output('onUnselect') componentDeSelected = new EventEmitter<any>();
  @Output('copiedComponentData') copiedComponentData = new EventEmitter<any>();
  @Output('onLinkDelete') LinkDeleted = new EventEmitter<any>();
  @Output('checkValidEventConnection') checkValidEventConnection = new EventEmitter<any>();
  @Output('pasteCopiedComponent') pasteCopiedComponent = new EventEmitter<any>();
  @Output('componentDynamicDrap') componentDynamicDrap = new EventEmitter<boolean>(false);

  onHoverTask: any = null;
  hoverCloseDivTimeoutId = null;
  closeFlag = false;
  currentDynamicFlow: any
  private subscriptions = new Subscription();
  chatData$ = Observable<ITaskMetaData[]>
  chatDataValues$ = Observable<ITaskMetaDataValues[]>

  constructor(private flowChartService: FlowChartService,
    private helperService: HelperService,
    private snackBarService: SnackBarService,
    private jobeditorservice: JobEditorService,
    private editorService: EditorService,
    private draggedDataService: DraggedDataService,
    private TranslatePipeService: TranslatePipeService,
    private base64Service: Base64Service,
    private chartInterface: ChartInterfaceService,
    private store: Store<AppState>) {
    this.setMenueOptions();
  }


  private handleChartData(res: any[], comp: any[]) {
    let x = {
      isTrusted: true,
      altKey: false,
      bubbles: true,
      button: 0,
      buttons: 0,
      cancelBubble: true,
      cancelable: true,
      clientX: 335,
      clientY: 256,
      composed: true,
      ctrlKey: false,
      which: 1,
      x: 335,
      y: 256,
      type: "drop",
      defaultPrevented: true,
      detail: 0,
      eventPhase: 3,
      fromElement: null,
      layerX: 277,
      layerY: 207,
      metaKey: false,
      movementX: 0,
      movementY: 0,
      offsetX: 277,
      offsetY: 207,
      pageX: 335,
      pageY: 256,
      relatedTarget: null,
      returnValue: false,
      screenX: 335,
      screenY: 377,
      shiftKey: false
    }
    const fakeEvent = new DragEvent('dragover', {
      bubbles: true,
      cancelable: true,
      clientX: 418,
      clientY: 269
    });
    if (res && res.length && comp && comp.length) {
      comp.forEach((c, index) => {
        res.forEach((task, index) => {
          if (task.taskId === c.task_id) {
            const data = {
              dragData: task,
              nativeEvent: x,
            };
            this.draggedDataService.setjobDraggedData(task);
            this.onDragOver(fakeEvent);
            this.onComponentDrop(data);
          } else {
            this.draggedDataService.setjobDraggedData(null);
          }
        })
      })
      this.componentDynamicDrap.emit(true)
    }

  }


  ngOnInit(): void {
    this.componentDynamicDrap.emit(false)
    this.flowChartService.currentMessage.subscribe(message => {
      if (message.action && message.action === 'ng-clear-editor') {
        setTimeout(() => {
          this.clearEditor();
        }, 100);
      }
    });
    this.store.select(selectMetadataandValues).pipe(
      filter(res => !!res && res.chatMetaData.length > 0 && res.chatValues.length > 0),
      takeUntil(this.destroy$))
      .subscribe(({ chatMetaData, chatValues }) => {
        this.handleChartData(chatMetaData, chatValues);
      })
    // this.subscriptions.add(
    //   this.chartInterface.chartData$
    //     .pipe(
    //       filter(res => !!res && res.data?.length > 0 && res.comp?.length > 0),
    //       distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr)),
    //       tap()).subscribe(res => {
    //         this.handleChartData(res.data, res.comp);
    //       }))
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.advanceOption();
      this.autoSaveWorkflow();
    }, 100);
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
    // this.chartInterface.setChartdata(null, null)
    // this.store.dispatch(allTasksData({ taskData: [], metaData: [] }))
    this.store.dispatch(clearTasksData())
    if (this.subscribeInterval) {
      this.subscribeInterval.unsubscribe();
    }
    this.destroy$.next();
    this.destroy$.complete();
  }

  setjobId(pipelineId) {
    this.jobId = pipelineId;
  }

  public changeColor(change) {
    const $flowchart = $('#' + this.currentElement);
    const flowchartData = $flowchart.flowchart('getData');

    Object.keys(flowchartData['operators']).forEach((key) => {
      if (change.compId === flowchartData.operators[key].type.UiId) {
        flowchartData.operators[key].type.invocationMethodType = change.value;
        $flowchart.flowchart('setDBOperatorData', flowchartData);
      }
    });
  }

  renameSelectedComponent(name) {
    const $flowchart = $('#' + this.currentElement);
    $flowchart.flowchart('renameSelected', name);
  }

  formatJobFlowChart() {
    const $flowchart = $('#' + this.currentElement);
    const flowchart = $flowchart.flowchart('getData');
    const operators = flowchart.operators
    if (flowchart && operators) {
      const compIds = Object.keys(operators)
      if (compIds && compIds.length) {
        const rootOutComponents = compIds.filter(c => !$flowchart.flowchart('getOutAndInLinkData', c).in?.length && $flowchart.flowchart('getOutAndInLinkData', c).out?.length);
        const rootInComponents = compIds.filter(c => !$flowchart.flowchart('getOutAndInLinkData', c).in?.length && !$flowchart.flowchart('getOutAndInLinkData', c).out?.length);
        const postions = this.setPostions(rootOutComponents, operators);
        for (let item of postions) {
          operators[item.id].left = item.left
          operators[item.id].top = item.top
        }
        const maxTop = Math.max(0, ...postions.map(item => item.top));
        for (let i = 0; i < rootInComponents.length; i++) {
          const row = Math.floor(i / 10) + 1;
          const idx = ((i / 10) % 1) * 10
          const left = 200 + (140 * (idx + 1));
          const top = maxTop + (100 * row)
          operators[rootInComponents[i]].left = left
          operators[rootInComponents[i]].top = top
        }
        flowchart.operators = operators
        $flowchart.flowchart('setData', flowchart);
      }
    }
  }

  setPostions(compoents, operators) {
    let componentSizes = [];
    for (let i = 0; i < compoents.length; i++) {
      const element = compoents[i];
      let maxTop = 0;
      for (const item of componentSizes) {
        if (item.top > maxTop) {
          maxTop = item.top;
        }
      }
      const data = { top: maxTop ? (maxTop + 100) : (100 * (i + 1)), left: 100, id: element };
      componentSizes.push(data);
      const nextComp = this.getNextCompPostion(data, operators)
      if (nextComp && nextComp.length) {
        componentSizes = componentSizes.concat(nextComp)
      }
    }
    return componentSizes;
  }

  getNextCompPostion(data, operators) {
    const $flowchart = $('#' + this.currentElement);
    const outnodes = $flowchart.flowchart('getOutAndInLinkData', data.id);
    let components = []
    if (outnodes.out && outnodes.out.length) {
      const outPuts = Object.keys(operators[data.id]?.properties?.outputs);
      for (let i = 0; i < outPuts.length; i++) {
        const element = outPuts[i];
        const outOperator = outnodes.out.find(o => o.fromConnector === element);
        if (outOperator) {
          let maxTop = 0;
          for (const item of components) {
            if (item.top > maxTop) {
              maxTop = item.top;
            }
          }
          const compData = { top: (maxTop ? (maxTop + 100) : (data.top + (100 * i))), left: (data.left + 140), id: outOperator.toOperator };
          components.push(compData)
          const nextComp = this.getNextCompPostion(compData, operators)
          if (nextComp && nextComp.length) {
            components = components.concat(nextComp)
          }
        }
      }
    }
    return components;
  }


  public deleteIndex(changes) {
    const $flowchart = $('#' + this.currentElement);
    const flowchartData = $flowchart.flowchart('getData');
    const _key = Object.keys(flowchartData.operators[changes.taskId].properties.outputs)[changes.index];
    delete flowchartData.operators[changes.taskId].properties.outputs[_key];
    const fcLinkKey = Object.keys(flowchartData.links);
    for (var fclink = 0; fclink < fcLinkKey.length; fclink++) {
      if (flowchartData.links[fcLinkKey[fclink]].fromConnector === _key && flowchartData.links[fcLinkKey[fclink]].fromOperator === changes.taskId) {
        delete flowchartData.links[fcLinkKey[fclink]];
      }
    }
    $flowchart.flowchart('setData', flowchartData);
  }

  setPipelineId(pipelineId) {
    this.jobId = pipelineId;
  }

  public inOutChange(changes) {
    const $flowchart = $('#' + this.currentElement);
    const flowchartData = $flowchart.flowchart('getData');

    Object.keys(flowchartData['operators']).forEach((key) => {
      if (changes.taskId === flowchartData.operators[key].type.UiId) {
        let currentInLen = Object.keys(flowchartData.operators[key].properties.inputs).length;
        let currentOutLen = Object.keys(flowchartData.operators[key].properties.outputs).length;
        const newInLen = changes.inputCount;
        const newOutLen = changes.outputCount;
        let loopFlag = false;
        if (currentInLen === newInLen) { // do nothing if the connectors are same as specified in input.
        } else if (currentInLen > newInLen) { // if connectors are more than input delete existing...
          loopFlag = true;
          for (let i = currentInLen - 1; i > newInLen - 1; i--) {
            const _key = Object.keys(flowchartData.operators[key].properties.inputs)[i];
            delete flowchartData.operators[key].properties.inputs[_key];
            const fcLinkKey = Object.keys(flowchartData.links);
            for (var fclink = 0; fclink < fcLinkKey.length; fclink++) {
              if (flowchartData.links[fcLinkKey[fclink]].toConnector === _key && flowchartData.links[fcLinkKey[fclink]].toOperator === key) {
                delete flowchartData.links[fcLinkKey[fclink]];
              }
            }
          }
        } else {  // if connectors are less than input specified add more...
          loopFlag = true;
          for (let i = currentInLen; i < newInLen; i++) {
            flowchartData.operators[key].properties.inputs['input_' + i] = {
              label: 'I_' + (i + 1)
            }
          }
        }
        if (currentOutLen === newOutLen) { // do nothing if the connectors are same as specified in input.
        } else if (currentOutLen > newOutLen) { // if output connectors are more than input delete existing...
          loopFlag = true;
          for (let i = currentOutLen - 1; i > newOutLen - 1; i--) {
            const _key = Object.keys(flowchartData.operators[key].properties.outputs)[i];
            delete flowchartData.operators[key].properties.outputs[_key];
            const fcLinkKey = Object.keys(flowchartData.links);
            for (var fclink = 0; fclink < fcLinkKey.length; fclink++) {
              if (flowchartData.links[fcLinkKey[fclink]].fromConnector === _key && flowchartData.links[fcLinkKey[fclink]].fromOperator === key) {
                delete flowchartData.links[fcLinkKey[fclink]];
              }
            }
          }
        } else {  // if output connectors are less than input specified add more...
          loopFlag = true;
          for (let i = currentOutLen; i < newOutLen; i++) {
            if (flowchartData.operators[key].properties.outputs['output_' + i]) {
              let flag = true;
              let ind = 0;
              while (flag) {
                if (flowchartData.operators[key].properties.outputs['output_' + ind] === undefined) {
                  flowchartData.operators[key].properties.outputs['output_' + ind] = {
                    label: 'O_' + (ind + 1)
                  }
                  flag = false;
                } else {
                  ind++;
                }
              }
            } else {
              flowchartData.operators[key].properties.outputs['output_' + i] = {
                label: 'O_' + (i + 1)
              }
            }
          }
        }
        if (loopFlag) {
          $flowchart.flowchart('setData', flowchartData);
        }
      }
    });
  }

  private setMenueOptions() {
    setTimeout(() => {
      $('#job_chart_container').on('contextmenu', function (e) {
        if (localStorage.getItem('copiedCompDataOperator')) {
          const toggleMenu = command => {
            editorMenu['style'].display = command === 'show' ? 'inline-block' : 'none';
            const menu = document.querySelector('.menu');
            if (menu !== null) {
              menu['style'].display = 'none';
            }
          };
          const setPosition = ({ top, left }) => {
            editorMenu['style'].left = `${left}px`;
            editorMenu['style'].top = `${top}px`;
            toggleMenu('show');
          };
          e.preventDefault();
          const origin = {
            left: e.pageX,
            top: e.pageY
          };
          setPosition(origin);

          window.addEventListener('click', () => {
            // if (editorMenuVisible) {
            toggleMenu('hide');
            // }
          });

        } else {
          const menu = document.querySelector('.menu');
          menu['style'].display = 'none';
        }
        return false;
      });
      // let editorMenuVisible = false;
      const editorMenu = document.querySelector('.editorMenu');
      return true;
    }, 2000);
  }

  clearEditor() {
    const $flowchart = $('#' + this.currentElement);
    try {
      const flowchartObject = $flowchart.flowchart('getData');
      if (flowchartObject && flowchartObject.operators) {
        Object.entries(flowchartObject.operators).forEach(([key, value]) => {
          $flowchart.flowchart('deleteOperator', key);
        });
      }
    } catch {
    }
  }

  private setZoomValue() {
    const $flowchart = $('#' + this.currentElement);
    $flowchart.flowchart('setPositionRatio', this.possibleZooms[this.currentZoom]);
    var instance = panzoom.default(document.querySelector('#' + this.currentElement), {
      beforeWheel: function (e) {
        return true;
      },
      disableKeyboardInteraction: true,
      zoomDoubleClickSpeed: 1
    });
    instance.zoomTo(0, 0, this.possibleZooms[this.currentZoom]);
    instance.dispose();
  }


  zoomIn(e) {
    if (this.currentZoom < this.possibleZooms.length - 1) {
      this.currentZoom += 1;
      this.setZoomValue();
    }
  }

  zoomOut(e) {
    if (this.currentZoom > 0) {
      this.currentZoom -= 1;
      this.setZoomValue();
    }
  }

  zoomfit(e) {
    this.currentZoom = 2;
    this.setZoomValue();
  }
  dragPositions = {
    top: null,
    left: null
  }

  autoDragComponentData = {
    left: null,
    right: null,
    dragComponent: null,
  }

  onComponentDrop(event: any) {
    let duplicateInfo = Object.assign({}, event.dragData);
    this.addNewComponent({ 'dragData': duplicateInfo, 'nativeEvent': event.nativeEvent });
    const $flowchart = $('#' + this.currentElement);
    const flowData = $flowchart.flowchart('getData');
    const comp = flowData.operators[this.operatorId]
    if (comp?.type.taskId) {
      $flowchart.flowchart('selectOperator', this.operatorId);
    }
    this.enableSavePipelineFlag.emit({ dropedComp: comp });
    if (this.autoDragComponentData) {
      this.connectAutoLink(comp)
    }
  }
  connectAutoLink(component) {
    const $flowchart = $('#' + this.currentElement);
    if (this.autoDragComponentData.left && this.autoDragComponentData.dragComponent) {
      const linkData = {
        fromConnector: this.autoDragComponentData.left.node.out,
        fromOperator: this.autoDragComponentData.left.type.UiId,
        fromSubConnector: 0,
        toConnector: "input_0",
        toOperator: component.type.UiId,
        toSubConnector: 0,
      };
      $flowchart.flowchart('addLink', linkData)
    }
    if (this.autoDragComponentData.right && this.autoDragComponentData.dragComponent) {
      const linkData = {
        fromConnector: "output_0",
        fromOperator: component.type.UiId,
        fromSubConnector: 0,
        toConnector: "input_0",
        toOperator: this.autoDragComponentData.right.type.UiId,
        toSubConnector: 0,
      };
      $flowchart.flowchart('addLink', linkData)
    }
    this.autoDragComponentData = { left: null, right: null, dragComponent: null }
  }
  // drag event details for auto connection 
  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.autoDragComponentData = { left: null, right: null, dragComponent: null };
    this.dragPositions = { left: null, top: null }
    const $flowchart = $('#' + this.currentElement);
    const flowchartOffset = $flowchart.offset();
    this.subscriptions.add(this.draggedDataService.draggedjobData.subscribe((draggedEvent) => {
      if (draggedEvent) {
        const dragTop = ((event.pageY - flowchartOffset.top) - 20) / this.possibleZooms[this.currentZoom];
        const dragLeft = ((event.pageX - flowchartOffset.left) - 20) / this.possibleZooms[this.currentZoom];
        this.dragPositions = { top: dragTop + 20, left: dragLeft }
        const topRound = (Math.round(dragTop / 20) * 20);
        const leftRound = (Math.round(dragLeft / 20) * 20);
        const component = {
          left: leftRound,
          properties: {
            // title: draggedEvent.group === "Writers" || draggedEvent.group === "Readers" || draggedEvent.group === "Transformations" || draggedEvent.group === "Python Task" ? draggedEvent.displayName : '',
            title: draggedEvent.group === "Writers" || draggedEvent.group === "Readers" || draggedEvent.group === "Transformations" ? draggedEvent.displayName : '',
            inputs: { input_0: { label: "I_1" } },
            outputs: { output_0: { label: "O_1" } }
          },
          top: topRound,
          type: draggedEvent
        }
        this.getNearestComp(component)
      }
    })
    );
  }
  // createing link for auto connection
  getNearestComp(component) {
    const $flowchart = $('#' + this.currentElement);
    const flowData = $flowchart.flowchart('getData');
    const links = Object.keys(flowData.links);
    const operatorIds = Object.keys(flowData.operators);
    if (operatorIds && operatorIds.length) {
      let components = [];
      let fromIds = [];
      let toIds = [];
      for (let id of operatorIds) {
        const outputs = Object.keys(flowData.operators[id]?.properties?.outputs);
        const inputs = Object.keys(flowData.operators[id]?.properties?.inputs);
        if (outputs && outputs.length) {
          for (let out of outputs) {
            const data = { id, out };
            if (flowData.operators[id]?.type?.taskId) { components.push(data); }
          }
        }
        if (inputs && inputs.length) {
          for (let In of inputs) {
            const data = { id, in: In };
            if (flowData.operators[id]?.type?.taskId) { components.push(data); }
          }
        }
      }
      if (links && links.length) {
        for (let item of links) {
          if (flowData.links[item]) {
            const from = { fromId: flowData.links[item].fromOperator, fromCon: flowData.links[item].fromConnector };
            const to = { toId: flowData.links[item].toOperator, toCon: flowData.links[item].toConnector };
            fromIds.push(from);
            toIds.push(to);
          }
        }
      }
      const fromComponents = [...components].filter(c => !fromIds.some(from => from.fromId === c.id && from.fromCon === c.out));
      const toComponents = [...components].filter(c => !toIds.some(to => to.toId === c.id));
      // const nearLeftComp = component.type.group == 'Readers' || component.type.group !== 'Python Task' ? null : this.findNearestComponent(flowData.operators, fromComponents, component, 'left');
      const nearLeftComp = component.type.group == 'Readers' ? null : this.findNearestComponent(flowData.operators, fromComponents, component, 'left');
      // const nearRightComp = component.type.group == 'Writers' || component.type.group !== 'Python Task' ? null : this.findNearestComponent(flowData.operators, toComponents, component, 'right');
      const nearRightComp = component.type.group == 'Writers' ? null : this.findNearestComponent(flowData.operators, toComponents, component, 'right');
      this.autoDragComponentData = { left: nearLeftComp, right: nearRightComp, dragComponent: component };
      $flowchart.flowchart('createAutoLinkConnection', this.autoDragComponentData, this.dragPositions);
    }
  }
  // taking nearest left and right component
  findNearestComponent(operators, components, component, direction: 'left' | 'right') {
    let nearestComponent = null;
    let minDistance = Number.MAX_VALUE;
    const compoentWithDirection = components.filter(c => (c.out && direction == 'left') || (c.in && direction === 'right'));
    for (const compo of compoentWithDirection) {
      const comp = operators[compo.id];
      if (comp) {
        const distanceLeft = Math.abs(comp.left - component.left);
        const distanceTop = Math.abs(comp.top - component.top);
        const distance = Math.sqrt(distanceLeft * distanceLeft + distanceTop * distanceTop);
        if (
          ((direction === 'left' && comp.left < component.left) ||
            (direction === 'right' && comp.left > component.left)) &&
          distance < minDistance
        ) {
          comp.node = compo;
          nearestComponent = comp;
          minDistance = distance;
        }
      }
    }
    return nearestComponent;
  }

  private initFlowchartData() {
    if (sessionStorage.getItem('ui.flowchart')) {
      return JSON.parse(sessionStorage.getItem('ui.flowchart'));
    } else {
      return this.flowchartData;
    }
  }

  private addOperatorClass(operatorId, operatorData?) {
    setTimeout(() => {
      const $flowchart = $('#' + this.currentElement);
      $flowchart.flowchart('addClassOperator', operatorId, operatorId);
      if (operatorData) {
        this.setOperatorImage(operatorId, operatorData);
        const componentDiv = document.getElementsByClassName(operatorId)[0];
        componentDiv.addEventListener('mouseenter', () => {
          this.onHoverTask = operatorData;
          this.clearHoverDivTimeout();
        });
        componentDiv.addEventListener('mouseleave', () => {
          this.closeHoverDiv();
        })
      }
    });
  }

  clearHoverDivTimeout() {
    if (this.hoverCloseDivTimeoutId) {
      clearTimeout(this.hoverCloseDivTimeoutId);
      this.hoverCloseDivTimeoutId = '';
      this.closeFlag = false;
    }
  }

  closeHoverDiv() {
    if (!this.closeFlag) {
      this.hoverCloseDivTimeoutId = setTimeout(() => {
        this.onHoverTask = null;
      }, 200)
      this.closeFlag = true;
    }
  }

  private setOperatorImage(operatorId: string, operatorData?) {
    const x = document.getElementsByClassName(operatorId);
    const type = operatorData.type;
    const icon = type.taskUIMetaData.icon;
    const list = x[0].childNodes[1];
    list['style']['background-image'] = 'url(' + icon + ')';
    list['style']['background-repeat'] = 'no-repeat';
    list['style']['background-size'] = '50px 50px';
    list['style']['background-position'] = '50% 50%';
  }

  saveChanges() {
    const $flowchart = $('#' + this.currentElement);
    const flowchartData = $flowchart.flowchart('getData');
    const currentData = JSON.stringify(flowchartData);
    const previousData = sessionStorage.getItem('ui.flowchart');
    if (previousData !== currentData) {
      sessionStorage.setItem('ui.flowchart', currentData);
    }
  }

  private advanceOption() {
    const self = this;
    const $flowchart = $('#' + this.currentElement);
    const $container = $flowchart.parent();
    const cx = $flowchart.width() / 2;
    const cy = $flowchart.height() / 2;
    const possibleZooms = [0.5, 0.75, 1, 2, 3];
    var instance = panzoom.default(document.querySelector('#' + this.currentElement), {
      beforeWheel: function (e) {
        return true;
      },
      disableKeyboardInteraction: true,
      zoomDoubleClickSpeed: 1
    });
    instance.dispose();
    $flowchart.flowchart({
      data: this.initFlowchartData(),
      onOperatorCreate: function (operatorId, operatorData, fullElement) {
        self.addOperatorClass(operatorId, operatorData);
        $('.flowchart-operators-layer').on('contextmenu', '.' + operatorId, function (e) {
          e.preventDefault();
          if (!self.isSelectedIsComp && self.jobStatus) {
            return false;
          }
          const origin = {
            left: e.pageX,
            top: e.pageY
          };
          setPosition(origin);
          return false;
        });

        let menuVisible = false;
        const menu = document.querySelector('.menu');
        const toggleMenu = command => {
          const operatorIn = operatorData?.type?.taskUIMetaData?.connector?.endpoint?.in
          const operatorOut = operatorData?.type?.taskUIMetaData?.connector?.endpoint?.out
          self.totalInputConnectors = operatorData?.properties?.inputs ? Object.keys(operatorData?.properties?.inputs) : [];
          self.totalOutputConnectors = operatorData?.properties?.outputs ? Object.keys(operatorData?.properties?.outputs) : [];
          const linkData = JSON.parse(sessionStorage.getItem('ui.flowchart') || '')?.links || [];
          self.connectedOuters = []
          self.connectedInners = []
          if (linkData) {
            for (const [v1, v2] of Object.entries(linkData)) {
              if (v2['fromOperator'] === operatorId) {
                self.connectedOuters.push(v2['fromConnector'])
              }
              if (v2['toOperator'] === operatorId) {
                self.connectedInners.push(v2['toConnector'])
              }
            }
          }
          self.removeOut = (operatorOut === 'n' && self.totalOutputConnectors && self.totalOutputConnectors?.length > 1 && self.connectedOuters?.length < self.totalOutputConnectors?.length) ? true : false;
          self.removeIn = (operatorIn === 'n' && self.totalInputConnectors && self.totalInputConnectors?.length > 1 && self.connectedInners?.length < self.totalInputConnectors?.length) ? true : false;
          self.isIn = operatorIn === 'n' ? true : false;
          self.isOut = operatorOut === 'n' ? true : false;
          menu ? menu['style'].display = command === 'show' ? 'block' : 'none' : '';
          const editorMenu = document.querySelector('.editorMenu');
          editorMenu['style'].display = 'none';
          menuVisible = !menuVisible;
        };
        const setPosition = ({ top, left }) => {
          menu ? menu['style'].left = `${left}px` : '';
          menu ? menu['style'].top = `${top}px` : '';
          toggleMenu('show');
        };
        window.addEventListener('click', e => {
          if (menuVisible) {
            toggleMenu('hide');
          }
        });
        return true;
      },
      onOperatorRightSelect: function (operatorId) {
        return true;
      },

      onOperatorSelect: function (operatorId) {
        const flowchartObject = $flowchart.flowchart('getData');
        const inputComponents = [];
        const outputComponents = [];
        for (const [k1, v1] of Object.entries(flowchartObject.links)) {
          if (v1['toOperator'] === operatorId) {
            const operatorData = $flowchart.flowchart('getOperatorData', v1['fromOperator']).type;
            inputComponents.push({
              key: v1['fromOperator'],
              value: operatorData.name || operatorData.taskName
            });
          }
          if (v1['fromOperator'] === operatorId) {
            const operatorData = $flowchart.flowchart('getOperatorData', v1['toOperator']).type;
            outputComponents.push({
              key: v1['toOperator'],
              value: operatorData.name || operatorData.taskName
            });
          }
        }
        self.componentSelect.emit({
          id: operatorId,
          title: $flowchart.flowchart('getOperatorTitle', operatorId),
          data: $flowchart.flowchart('getOperatorData', operatorId),
          misc: {
            inputComponents: inputComponents,
            outputComponents: outputComponents
          },
          onReturn: (result) => {
            self.selectSuccess = result;
          }
        });
        return self.selectSuccess;
      },
      // Operators Unselected
      onOperatorUnselect: function () {
        self.componentDeSelected.emit({
          action: 'operator-deselected'
        });
        return true;
      },
      onOperatorDelete: function (operatorId) {
        const operatorType = $flowchart.flowchart('getOperatorData', operatorId).type;
        if (operatorType.taskName) {
          self.flowChartService.send({
            action: 'ng-event-deleted',
            data: {
              taskName: operatorType.taskName,
              operatorId: operatorId
            }
          });
        }
        self.enableSavePipelineFlag.emit({ operatorid: operatorId });
        return true;
      },
      isSelectedIsComponent: function (operatorId) {
        const operatorType = $flowchart.flowchart('getOperatorData', operatorId).type;
        if (operatorType.taskId) {
          self.isSelectedIsComp = true;
        } else {
          self.isSelectedIsComp = false;
        }
      },
      copyComponent(id) {
        self.copiedComponentData.emit({ 'id': id });
      },
      onLinkDelete: function (linkId, forced) {
        delete self.flowchartData['links'][linkId];
        self.LinkDeleted.emit({
          action: 'link-deleted',
          linkid: linkId
        });
        return true;
      },
      onDBLinkCreate: function (linkId, linkData) {
        self.flowchartData['links'][linkId] = linkData;
        delete self.flowchartData['links'][linkId]['internal'];
        return true;
      },
      onLinkCreate: function (linkId, linkData) {
        if (self.rule && self.rule.isEnabled) {
          const fromoprtype = $flowchart.flowchart('getOperatorData', linkData.fromOperator).type;
          const tooprtype = $flowchart.flowchart('getOperatorData', linkData.toOperator).type;
          if (self.allowDirectLink.indexOf(tooprtype.taskId) === -1) {
            const rule = self.rule.rules['rule'];
            const firstRule = fromoprtype['group'];
            const secondRule = tooprtype['group'];
            if (fromoprtype.eventName && fromoprtype.isShared) {
              self.checkValidEventConnection.emit({ 'fromOperator': fromoprtype, 'toOperator': tooprtype, 'linkData': linkData, 'linkId': linkId })
            }
            if (!rule[firstRule + ':' + secondRule]) {
              self.snackBarService.open('Unsupported Operation!!!', '', {
                type: 'error'
              });
            }
            self.enableSavePipelineFlag.emit({});
            return rule[firstRule + ':' + secondRule];
          }


          if (fromoprtype.eventName && fromoprtype.isShared) {
            self.checkValidEventConnection.emit({ 'eventDetail': fromoprtype, 'linkData': linkData, 'linkId': linkId })
          }
        }

        self.flowchartData['links'][linkId] = linkData;
        delete self.flowchartData['links'][linkId]['internal'];
        return true;
      },
      onLinkSelect: function (linkId) {
        const flowchartObject = $flowchart.flowchart('getData');
        const linkObject = flowchartObject.links[linkId];
        const fromOperator = flowchartObject.operators[linkObject.fromOperator];
        const toOperator = flowchartObject.operators[linkObject.toOperator];
        const fromType = fromOperator.type.hasOwnProperty('eventName') ? 'Event' : 'Component';
        const toType = toOperator.type.hasOwnProperty('eventName') ? 'Event' : 'Component';
        const title = `Link: ${fromOperator.properties.title} - ${toOperator.properties.title}`;
        self.componentSelect.emit({
          id: linkId,
          title: title,
          data: {
            type: {
              isLink: true,
              data: linkObject,
              linkData: {
                fromOperator: fromOperator.properties.title,
                fromType: fromType,
                toOperator: toOperator.properties.title,
                toType: toType
              }
            }
          }
        });

        return true;
      },
      onLinkUnselect: function () {
        self.componentDeSelected.emit({
          action: 'link-deselected'
        });
        return true;
      }
    });

    const $draggableOperators = $('.draggable_operator');

    $draggableOperators.draggable({
      cursor: 'move',
      opacity: 0.7,
      appendTo: 'body',
      zIndex: 1000,
    });
  }

  private autoSaveWorkflow() {
    const source = interval(1000);
    this.subscribeInterval = source.subscribe(val => {
      this.saveChanges();
    });
  }
  alltheName: any[] = []

  findtheCopyName(componentId) {
    this.alltheName = []
    const flowchartJSON = sessionStorage.getItem('ui.flowchart')
    const flowchart = JSON.parse(flowchartJSON);
    for (const operatorKey in flowchart.operators) {
      if (flowchart.operators.hasOwnProperty(operatorKey)) {
        const operator = flowchart.operators[operatorKey];
        if (componentId === operator.type.componentId) {
          this.alltheName.push(operator.type.name)
        }
      }
    }
  }

  generateComponentUniqueName(existingNames: string[], baseName: string): string {
    const matchingNames = existingNames.filter(name => name.startsWith(baseName + '_cp_'));
    const sequenceNumbers = matchingNames.map(name => {
      const match = name.match(/_cp_(\d+)$/);
      return match ? parseInt(match[1], 10) : null;
    }).filter(num => num !== null);
    sequenceNumbers.sort((a, b) => a - b);
    let newSequenceNumber = 1;
    for (let i = 0; i < sequenceNumbers.length; i++) {
      if (sequenceNumbers[i] === newSequenceNumber) {
        newSequenceNumber++;
      } else {
        break;
      }
    }
    return `${baseName}_cp_${newSequenceNumber}`;
  }

  countBaseStringOccurrences(baseString: string, items: string[]): number {
    const regex = new RegExp(`^${baseString}(_cp_\\d+)*$`);
    return items.reduce((count, item) => {
      if (regex.test(item)) {
        count++;
      }
      return count;
    }, 0);
  }

  findMissingNumber(sequence: number[]): number | null {
    const sortedSequence = sequence.slice().sort((a, b) => a - b); // Sort the sequence
    const max = sortedSequence[sortedSequence.length - 1];
    for (let i = 1; i <= max; i++) {
      if (!sortedSequence.includes(i)) {
        return i;
      }
    }
    return max + 1;
  }

  private addNewComponent(event: any) {
    let taskCount = 1
    let numbers = []
    let highestValue
    const $flowchart = $('#' + this.currentElement);
    const sessionStorageJobData = sessionStorage.getItem('ui.flowchart')
    const jsonJobData = JSON.parse(sessionStorageJobData)
    for (let operatorKey in jsonJobData.operators) {
      if (jsonJobData.operators.hasOwnProperty(operatorKey)) {
        const taskData = jsonJobData.operators[operatorKey];
        if (taskData.type.taskId === event.dragData.taskId) {
          taskCount = taskCount + 1
          const n = taskData.type.name.match(/^(.+?)_\d+/);
          if (n) {
            const numberMatch = n[0].match(/_(\d+)$/);
            if (numberMatch) {
              const number = parseInt(numberMatch[1], 10);
              if (!isNaN(number)) {
                numbers.push(number);
              }
            }
          }
        }
      }
    }
    let componentTitle;
    if (numbers.length > 0) {
      highestValue = Math.max(...numbers) + 1;
    }
    let missingNumber = this.findMissingNumber(numbers)
    if (missingNumber) {
      componentTitle = (event.dragData.eventName) ? `${event.dragData.taskName}` : `${event.dragData.name + '_' + missingNumber}`;
    }
    else if (highestValue) {
      componentTitle = (event.dragData.eventName) ? `${event.dragData.taskName}` : `${event.dragData.name + '_' + highestValue}`;
    } else {
      componentTitle = (event.dragData.eventName) ? `${event.dragData.taskName}` : `${event.dragData.name + '_' + taskCount}`;
    }
    this.operatorId = event.dragData.hasOwnProperty("UiId") ? event.dragData.UiId : this.helperService.getUniqueId();
    event.dragData.UiId = this.operatorId;
    if (event.dragData.eventName && event.dragData.taskName) {
      /** Component is an 'event' type */
      const flowchartObject = $flowchart.flowchart('getData');
      const operators = flowchartObject.operators;
      for (let i = 0; i < Object.keys(operators).length; i++) {
        const component = operators[Object.keys(operators)[i]];
        if (event.dragData.taskName === component.type.taskName) {
          return;
        }
      }

      /** 1. Send operator details back to event panel for disabling the dropped event
       *  2. Once remove event from editor need to enable it again in event panel
       *  2. After rerender pipeline we need to set it again (pending)
       */
      this.flowChartService.send({
        action: 'ng-event-added',
        data: {
          taskName: event.dragData.taskName,
          operatorId: this.operatorId
        }
      });
    }

    const inputObject = {};
    const outputObject = {};
    if (event.dragData.hasOwnProperty('taskUIMetaData') && event.dragData.taskUIMetaData.hasOwnProperty('connector')) {
      const iCount = event.dragData.taskUIMetaData.connector.endpoint.in || 0;
      const oCount = event.dragData.taskUIMetaData.connector.endpoint.out || 0;
      if (iCount === 'n') {
        inputObject['input_' + 0] = { label: 'I_' + 1 };
      } else {
        for (let i = 0; i < iCount; i++) {
          inputObject['input_' + i] = {
            label: 'I_' + (i + 1)
          };
        }
      }
      if (oCount === 'n') {
        outputObject['output_' + 0] = { label: 'O_' + 1 };
      } else {
        for (let i = 0; i < oCount; i++) {
          outputObject['output_' + i] = {
            label: 'O_' + (i + 1)
          };
        }
      }
    }
    event.dragData.UiId = this.operatorId;
    const flowchartOffset = $flowchart.offset();
    event.dragData.name = componentTitle
    const operatorData = {
      top: ((event.nativeEvent.pageY - flowchartOffset.top) - 20) / this.possibleZooms[this.currentZoom],
      left: ((event.nativeEvent.pageX - flowchartOffset.left) - 20) / this.possibleZooms[this.currentZoom],
      type: event.dragData,
      properties: {
        title: componentTitle,
        inputs: inputObject,
        outputs: outputObject,
      }
    };
    $flowchart.flowchart('createOperator', this.operatorId, operatorData);
  }


  setFlowchartData(data, pipelineId) {
    const $flowchart = $('#' + this.currentElement);
    if (this.jobeditorservice.getAllTaskMetadata()) {
      this.jobeditorservice.getAllTaskMetadata().forEach((component) => {
        if (component.invocationMethodType) {
          if (data.operators[component.UiId]) {
            data.operators[component.UiId].type.invocationMethodType = component.invocationMethodType;
          }
        }
      });
    }
    try {
      $flowchart.flowchart('setData', data);
      this.jobId = pipelineId;
    } catch {

    }
  }

  copyComponentInLoalStorage() {
    const $flowchart = $('#' + this.currentElement);
    $flowchart.flowchart('copySelected');
  }

  pasteComponentFromLocalStorage(ev) {
    const storedComponent = JSON.parse(localStorage.getItem('copiedCompDataOperator'));
    const parentOperatorId = storedComponent.type.UiId;
    const childOperatorId = this.helperService.getUniqueId();
    storedComponent.left = (ev.pageX - $('#' + this.currentElement).offset().left) + $(window).scrollLeft() - 50;
    storedComponent.top = (ev.pageY - $('#' + this.currentElement).offset().top) + $(window).scrollTop() - 50;
    const $flowchart = $('#' + this.currentElement);
    storedComponent.type.UiId = childOperatorId;
    this.findtheCopyName(storedComponent.type.componentId)
    const parts = storedComponent.type.name.split('_cp_');
    let copyName = this.generateComponentUniqueName(this.alltheName, parts[0])
    storedComponent.properties.title = copyName
    storedComponent.type.name = copyName
    storedComponent.type.taskInstanceId = '';
    this.jobeditorservice.getAllTasks().subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success) {
          storedComponent.type.version = result.data.find(rd => rd.taskId === storedComponent.type.taskId)['version'];
          $flowchart.flowchart('createOperator', childOperatorId, storedComponent);
          this.pasteCopiedComponent.emit({
            parentId: parentOperatorId,
            childId: childOperatorId,
            updatedComponentFromDB: storedComponent
          });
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

  deleteSelected() {
    const $flowchart = $('#' + this.currentElement);
    const links = Object.keys($flowchart.flowchart('getData').links);
    const flowData = $flowchart.flowchart('getData');
    let deleteRestricted = false;
    if ($flowchart.flowchart('getSelectedLinkId') !== null) {
      const link = $flowchart.flowchart('getSelectedLinkId');
      deleteRestricted = this.checkRestriction(flowData, link);
    } else {
      links.forEach(link => {
        if (flowData.links[link].toOperator === $flowchart.flowchart('getSelectedOperatorId')) {
          deleteRestricted = this.checkRestriction(flowData, link);
        }
      });
    }
    const operatiorId = $flowchart.flowchart('getSelectedOperatorId')
    if (!deleteRestricted) {
      sessionStorage.removeItem('currentTask');
      $flowchart.flowchart('deleteSelected');
      this.jobeditorservice.deleteTask(operatiorId);
    }
  }

  AddIn() {
    const $flowchart = $('#' + this.currentElement);
    $flowchart.flowchart('addInNode');
  }

  AddOut() {
    const $flowchart = $('#' + this.currentElement);
    $flowchart.flowchart('addOutNode');
  }

  removeOutLink() {
    const $flowchart = $('#' + this.currentElement);
    $flowchart.flowchart('removeOutNode', this.connectedOuters);
  }

  removeInLink() {
    const $flowchart = $('#' + this.currentElement);
    $flowchart.flowchart('removeInNode', this.connectedInners);
  }

  checkRestriction(flowData, link) {
    let operator = flowData.links[link].fromOperator;
    let compId = flowData.operators[operator].type.taskId;
    let key = '';
    if (['comp_15456250333401748', 'comp_15429708103189102', 'comp_17361568916223939'].indexOf(compId) !== -1) {
      switch (compId) {
        case 'comp_15456250333401748': key = 'Rule Splitter'; break;
        case 'comp_15429708103189102': key = 'File Splitter'; break;
        case 'comp_17361568916223939': key = 'Agent'; break;
      }
      this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.event_delete_not_allowed_for`) + key, '', {
        type: 'error'
      });
      return true;
    } else {
      return false;
    }
  }

}
