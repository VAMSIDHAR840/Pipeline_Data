import { Component, OnInit, AfterViewInit, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnDestroy, ViewChild } from '@angular/core';
import { interval } from 'rxjs';
import { IChartModel } from './model/flow-data';
import { HelperService } from '../../core/helper/helper.service';
import { NgFlowchartService } from './ng-flowchart.service';
import { EditorService } from '../editor/workflow-editor/editor.service';
import { SnackBarService } from '../../core/helper/snack-bar.service';
import * as panzoom from "panzoom";
import { Base64Service } from '../../shared/service/base64.service';
import { EventPanelService } from '../editor/workflow-editor/event-panel/event-panel.service';
import { ConfirmDialogComponent } from '../editor/workflow-editor/modal-dialog/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { PipelineAlertsService } from '../service/pipeline-alerts.service';
import { DrawerWrapper } from '../../shared/dialogs/drawer-wrapper/drawer-wrapper.component';
import { AddEventComponent } from '../editor/workflow-editor/modal-dialog/add-event/add-event.component';
import { DraggedDataService } from '../editor/workflow-editor/service/dragged-data.service';
declare let $;
interface IRule {
  [key: string]: boolean;
}
interface IRules {
  rule: IRule;
}
export interface INodeRule {
  isEnabled: boolean;
  rules: IRules;
}

@Component({
  selector: 'app-ng-flowchart',
  templateUrl: './ng-flowchart.component.html',
  styleUrls: ['./ng-flowchart.component.css'],
})
export class NgFlowchartComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  @Input('data') flowchartData: IChartModel;
  @Input() event: any;
  @Input() rule: INodeRule;
  @Input() selectSuccess: any;
  @Input() pipelineInfo: any;
  @Output('enableSavePipelineFlag') enableSavePipelineFlag = new EventEmitter<any>();
  @Output('onSelect') componentSelect = new EventEmitter<any>();
  @Output('onUnselect') componentDeSelected = new EventEmitter<any>();
  @Output('onLinkDelete') LinkDeleted = new EventEmitter<any>();
  @Output('onChange') changeComponentInfo = new EventEmitter<any>();
  @Input('pipelineRunningStatus') pipelineStatus: boolean;
  @Output('pasteCopiedComponent') pasteCopiedComponent = new EventEmitter<any>();
  @Output('copiedComponentData') copiedComponentData = new EventEmitter<any>();
  @Output('checkValidEventConnection') checkValidEventConnection = new EventEmitter<any>();
  @Output('previewData') previewSelectedData = new EventEmitter<any>();
  @Output('pipelineHistory') pipelineHistory = new EventEmitter<any>();
  @Output('addEvent') addEvent = new EventEmitter<any>();
  @Output('removeLogPanel') removeLogPanel = new EventEmitter<any>();

  currentElement = 'dp_flowchart';
  operatorId: string;
  pipelineId: string;
  possibleZooms = [0.5, 0.75, 1, 2, 3];
  currentZoom = 2;
  subscribeInterval: any;
  isSelectedIsComp: boolean = false;
  isLinkToEvent: boolean = false;
  isFailureEvent: boolean = false;
  disableCopyBtn = {
    notData: false,
    multiOut: false,
    msg: ''
  }
  isScheduler: boolean = false;
  isFailure: boolean = false;
  menuVisible: boolean = false;
  selectedOperatorId: string;
  eventIcon: string = 'assets/images/component-icons/';
  allowDirectLink = ['comp_15318105046662284'];

  onHoverComponent: any = null;
  onHoverDivTimer = null;
  hoverCloseDivTimeoutId = null;
  closeFlag = false;
  failureEventComp: string = '';
  navigateLan : string = ''

  dragPositions = {
    top: null,
    left: null
  }

  autoDragComponentData = {
    left: null,
    right: null,
    dragComponent: null,
  }
  alltheName: any[] = []

  constructor(
    private helperService: HelperService,
    private ngFlowchartService: NgFlowchartService,
    private pipelineAlertsService: PipelineAlertsService,
    public dialog: MatDialog,
    private router: Router,
    private draggedDataService: DraggedDataService,
    private editorService: EditorService,
    private snackBarService: SnackBarService,
    public eventPanelService: EventPanelService,
    private base64Service: Base64Service
  ) {
    this.setMenueOptions();
  }

  private setMenueOptions() {
    setTimeout(() => {
      $('#chart_container').on('contextmenu', function (e) {
        if (localStorage.getItem('copiedCompDataOperator')) {
          const toggleMenu = command => {
            if (command === 'show') {
              editorMenu['style'].display = 'inline-block';
              this.menuVisible = true;
            } else {
              editorMenu['style'].display = 'none';
              this.menuVisible = false;
            }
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
            toggleMenu('hide');
            this.menuVisible = false;
          });

        } else {
          const menu = document.querySelector('.menu');
          menu['style'].display = 'none';
        }
        return false;
      });
      const editorMenu = document.querySelector('.editorMenu');
      return true;
    }, 2000);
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

  autoSaveWorkflow() {
    const source = interval(1000);
    this.subscribeInterval = source.subscribe(val => {
      this.saveChanges();
    });
  }


  ngOnInit() {
    this.navigateLan = navigator.language
    this.eventPanelService.getSettings().subscribe(result => {
      if (result.success && result.data.length > 0) {
        this.ngFlowchartService.setDbsyncSettings(result.data);
      }
    })
    this.ngFlowchartService.currentMessage.subscribe(message => {
      if (message.action && message.action === 'ng-clear-editor') {
        setTimeout(() => {
          this.clearEditor();
        }, 100);
      }
    });
  }

  setPipelineId(pipelineId) {
    this.pipelineId = pipelineId;
  }

  setFlowchartData(data, pipelineId) {
    const $flowchart = $('#' + this.currentElement);
    if (this.editorService.getAllComponentMetadata()) {
      this.editorService.getAllComponentMetadata().forEach((component) => {
        if (component.invocationMethodType) {
          if (data.operators[component.UiId]) {
            data.operators[component.UiId].type.invocationMethodType = component.invocationMethodType;
          }
        }
      });
    }
    try {
      $flowchart.flowchart('setData', data);
      this.pipelineId = pipelineId;
    } catch {

    }
  }

  ngOnChanges(changes: SimpleChanges) {
    this.dataChanges(changes);
  }

  private initFlowchartData() {
    if (sessionStorage.getItem('ui.flowchart')) {
      return JSON.parse(sessionStorage.getItem('ui.flowchart'));
    } else {
      return this.flowchartData;
    }
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.advanceOption();
    }, 100);
  }

  private dataChanges(changes) {
    if (changes.hasOwnProperty('event')) {
      if (changes.event.currentValue) {
        if (changes.event.previousValue) {
          /** Have current and previous state */
          const data = {
            curIn: +(changes.event.currentValue.inputCount),
            preIn: +(changes.event.previousValue.inputCount),
            curOut: +(changes.event.currentValue.outputCount),
            preOut: +(changes.event.previousValue.outputCount)
          };

          if (data.curIn !== data.preIn || data.curOut !== data.preOut) {
            this.addEndPoint(changes.event.currentValue);
          }
        } else {
          /** Have only current state */
          const data = {
            curIn: +(changes.event.currentValue.inputCount),
            curOut: +(changes.event.currentValue.outputCount)
          };

          if (data.curIn !== 1 || data.curOut !== 1) {
            this.addEndPoint(changes.event.currentValue);
          }
        }
      }
    }
  }

  public deleteIndex(changes) {
    const $flowchart = $('#' + this.currentElement);
    const flowchartData = $flowchart.flowchart('getData');
    const _key = Object.keys(flowchartData.operators[changes.componentId].properties.outputs)[changes.index];
    delete flowchartData.operators[changes.componentId].properties.outputs[_key];
    const fcLinkKey = Object.keys(flowchartData.links);
    for (var fclink = 0; fclink < fcLinkKey.length; fclink++) {
      if (flowchartData.links[fcLinkKey[fclink]].fromConnector === _key && flowchartData.links[fcLinkKey[fclink]].fromOperator === changes.componentId) {
        delete flowchartData.links[fcLinkKey[fclink]];
      }
    }
    $flowchart.flowchart('setData', flowchartData);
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

  public inOutChange(changes) {
    const $flowchart = $('#' + this.currentElement);
    const flowchartData = $flowchart.flowchart('getData');
    Object.keys(flowchartData['operators']).forEach((key) => {
      if (changes.componentId === flowchartData.operators[key].type.UiId) {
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

  private addEndPoint(endpoint) {
    /**
     * 1. Find the component in the chart data (using unique identifier - type as 'Event')
     * 2. If already +++++input & output endpoints there then create remaining only
     * 3. If input or output count less the previous one and have a connection (link)
     *    associated with the endpoint then popup comfirmation dialog for removing the
     *    desired in/out.
     */
    const $flowchart = $('#' + this.currentElement);
    const flowchartData = $flowchart.flowchart('getData');

    Object.keys(flowchartData['operators']).forEach((key) => {
      if (endpoint.displayName === flowchartData.operators[key].type.displayName) {
        let inLen = Object.keys(flowchartData.operators[key].properties.inputs).length;
        let outLen = Object.keys(flowchartData.operators[key].properties.outputs).length;
        const _inLen = +endpoint.inputCount - inLen;
        const _outLen = +endpoint.outputCount - outLen;
        let loopFlag = false;
        if (_inLen !== 0) {
          loopFlag = true;
          if (_inLen < 0) {
            inLen = inLen + _inLen;
            for (let i = inLen; i > Math.abs(inLen + _inLen); i--) {
              const _key = Object.keys(flowchartData.operators[key].properties.inputs)[i];
              delete flowchartData.operators[key].properties.inputs[_key];
            }
          } else {
            for (let i = (inLen - 1); i < (inLen + _inLen); i++) {
              flowchartData.operators[key].properties.inputs['input_' + i] = {
                label: (i + 1)
              };
            }
          }
        }
        if (_outLen !== 0) {
          loopFlag = true;
          if (_outLen < 0) {
            const dec = outLen - 1;
            outLen = outLen + _outLen;
            for (let i = dec; i >= +endpoint.outputCount; i--) {
              const _key = Object.keys(flowchartData.operators[key].properties.outputs)[i];
              delete flowchartData.operators[key].properties.outputs[_key];
              let linkKeys = Object.keys(flowchartData.links);
              linkKeys.forEach(lk => {
                if (flowchartData.links[lk]['fromOperator'] === key && flowchartData.links[lk]['fromConnector'] === _key) {
                  delete flowchartData.links[lk];
                }
              });
            }
          } else {
            for (let i = (outLen - 1); i < (outLen + _outLen); i++) {
              flowchartData.operators[key].properties.outputs['output_' + i] = {
                label: 'O_' + (i + 1)
              };
            }
          }
        }
        if (loopFlag) {
          $flowchart.flowchart('setData', flowchartData);
        }
      }
    });
  }

  private setOperatorImage(operatorId: string, operatorData?) {
    const x = document.getElementsByClassName(operatorId);
    const dbSyc: any[] = this.ngFlowchartService.getDbsyncSettings();
    const type = operatorData.type;
    let dataSyncImg = 'dbsync.svg'
    const components = this.editorService.getAllComponentMetadata();
    if (components && components.length > 0) {
      for (const comp of components) {
        if (comp.componentId === 'comp_16449201586344539' && comp.UiId === type.UiId) {
          type.componentUIMetaData.icon = this.eventIcon + (comp.componentMetaData?.dsLabExecutionType === 'dsLabScriptRunner' ? 'bdb-notebook1.svg' : 'bdb-notebook.svg');
        }
        if (comp.componentId === 'comp_15329651466817038' && comp.UiId === type.UiId) {
          type.componentUIMetaData.icon = this.eventIcon + (comp.componentMetaData?.queryType === 'aggregateQuery' ? 'query_aggregation.svg' : 'query.svg');
        }
      }
    }
    if (type.eventType === 'dbsync' && type?.dbSyncMetadata?.driver) {
      dataSyncImg = type?.dbSyncMetadata?.driver ? `${type?.dbSyncMetadata?.driver.trim()}${type?.isFailover ? '_failover' : ''}.svg` : dataSyncImg;
    } else if (type.eventType === 'dbsync' && dbSyc.length > 0) {
      const idx = dbSyc.findIndex(driver => driver?.connectionId?.toString() === type.dbSyncMetadata?.connectionId?.toString())
      dataSyncImg = idx > -1 ? `${dbSyc[idx]?.driver.trim()}${type?.isFailover ? '_failover' : ''}.svg` : dataSyncImg;
    }
    let icon;
    if (type.hasOwnProperty('type') && type.type === 'Event') {
      icon = this.eventIcon + (type.eventType === 'dbsync' ? dataSyncImg : (type.isMapped ? 'shared_kafka' : 'kafka') + (type.isFailover ? '_failover.svg' : '.svg'));
    } else {
      icon = type.componentUIMetaData.icon;
    }
    if (type.type === 'Event') {
      x[0].classList.add('flowchart-event');
    }
    let list;
    if (!type.type && type?.alertAction === "failed") {
      list = x[0].childNodes[2];
    } else {
      list = x[0].childNodes[1];
    }

    list['style']['background-image'] = 'url(' + icon + ')';
    list['style']['background-repeat'] = 'no-repeat';
    list['style']['background-size'] = '50px 50px';
    list['style']['background-position'] = '50% 50%';
  }

  private addOperatorClass(operatorId, operatorData?) {
    setTimeout(() => {
      const $flowchart = $('#' + this.currentElement);
      $flowchart.flowchart('addClassOperator', operatorId, operatorId);
      if (operatorData) {
        this.setOperatorImage(operatorId, operatorData);
        const componentDiv = document.getElementsByClassName(operatorId)[0];
        componentDiv.addEventListener('mouseenter', async () => {
          this.onHoverDivTimer = setTimeout(() => {
            const outLink = $flowchart.flowchart('getClickedOutputConnector');
            if (!this.menuVisible && !outLink) {
              this.onHoverComponent = operatorData;
              this.clearHoverDivTimeout();
              this.onHoverDivTimer = null;
              this.getFailureEventComponent(operatorData);
            }
          }, 200);
        });
        componentDiv.addEventListener('mouseleave', () => {
          if (this.onHoverDivTimer) {
            clearTimeout(this.onHoverDivTimer);
            this.onHoverDivTimer = null;
          }
          this.closeHoverDiv();
        })
        const componentArrowDiv = componentDiv.querySelectorAll('.flowchart-operator-connector-arrow');
        componentArrowDiv.forEach(arrowDiv => {
          arrowDiv.addEventListener('click', () => {
            this.closeHoverDiv(true);
          })
        })
      }
    });
  }

  // fetching the failure event component 
  getFailureEventComponent(operator) {
    if (operator && operator.type && operator.type?.type === 'Event' && operator.type?.isFailover) {
      const comPipeline = sessionStorage.getItem('com.pipeline');
      const pipelineComp = this.base64Service.decode(comPipeline);
      if (pipelineComp && pipelineComp !== 'null') {
        const components = JSON.parse(pipelineComp);
        const component = components.find(c => c.data.data.onFailure === operator.type?.eventName)
        if (component) {
          this.failureEventComp = component.id;
          this.highlightComponent(true);
        }
      }
    }
  }

  // heightlight component for failure event 
  highlightComponent(type) {
    if (this.failureEventComp) {
      const $flowchart = $('#' + this.currentElement);
      $flowchart.flowchart('hightLightComponent', this.failureEventComp, type);
    }
  }

  clearHoverDivTimeout() {
    if (this.hoverCloseDivTimeoutId) {
      clearTimeout(this.hoverCloseDivTimeoutId);
      this.hoverCloseDivTimeoutId = '';
      this.closeFlag = false;
    }
  }

  closeHoverDiv(immediate: boolean = false) {
    if (!this.closeFlag) {
      this.hoverCloseDivTimeoutId = setTimeout(() => {
        this.onHoverComponent = null;
      }, immediate ? 0 : 100)
      this.highlightComponent(false);
      this.closeFlag = true;
    }
  }

  private advanceOption() {
    const self = this;
    const $flowchart = $('#' + this.currentElement);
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
          if (!self.isSelectedIsComp && self.pipelineStatus) {
            return false;
          }
          const origin = {
            left: e.pageX,
            top: e.pageY
          };
          setPosition(origin);
          return false;
        });
        self.menuVisible = false;
        const menu = document.querySelector('.menu');
        const toggleMenu = command => {
          if (command === 'show') {
            const flowchartObject = $flowchart.flowchart('getData');
            const linkData = flowchartObject.operators[operatorId]
            const outputs = Object.keys(linkData.properties.outputs) || [];
            const links = $flowchart.flowchart('getOutAndInLinkData', operatorId);
            self.isLinkToEvent = (links.out?.length < outputs?.length) ? false : true;
            const componentData = self.editorService.getComponentDataById(linkData.type.UiId);
            self.disableCopyBtn.multiOut = (linkData.type.componentId === 'comp_16738668355077191' || linkData.type.componentId === 'comp_17385927532235290' || linkData.type.componentId === 'comp_17361568916223939' || linkData.type.componentId === 'comp_15456250333401748' || linkData.type.componentId === 'comp_15429708103189102')
            self.disableCopyBtn.notData = !componentData.success;
            if (self.disableCopyBtn.multiOut) {
              self.disableCopyBtn.msg = `Can't copy, drag a new component instead!`
            } else if (self.disableCopyBtn.notData) {
              self.disableCopyBtn.msg = `Can't copy, save the component!`
            }
            self.isFailureEvent = (!componentData || componentData?.data?.data?.data?.onFailure) ? true : false;
            self.isFailure = operatorData.type.alertAction && operatorData.type.alertAction === 'failed' ? true : false;
            self.isScheduler = operatorData.type.componentId === "comp_15106536254503819" ? true : false;
            self.selectedOperatorId = operatorId;
            menu['style'].display = 'block';
            self.menuVisible = true;
          } else {
            menu['style'].display = 'none';
            self.menuVisible = false;
          }
          const editorMenu = document.querySelector('.editorMenu');
          if (editorMenu)
            editorMenu['style'].display = 'none';
          self.closeHoverDiv(true);
        };
        const setPosition = ({ top, left }) => {
          menu['style'].left = `${left}px`;
          menu['style'].top = `${top}px`;
          toggleMenu('show');
        };
        window.addEventListener('click', e => {
          toggleMenu('hide');
          self.menuVisible = false;
        });
        return true;
      },
      onOperatorRightSelect: function (operatorId) {
        return true;
      },

      onOperatorSelect: function (operatorId) {
        if (operatorId) {
          self.closeHoverDiv();
          const flowchartObject = $flowchart.flowchart('getData');
          const inputComponents = [];
          const outputComponents = [];
          for (const [k1, v1] of Object.entries(flowchartObject.links)) {
            if (v1['toOperator'] === operatorId) {
              const operatorData = $flowchart.flowchart('getOperatorData', v1['fromOperator']).type;
              inputComponents.push({
                key: v1['fromOperator'],
                value: operatorData.name || operatorData.displayName
              });
            }
            if (v1['fromOperator'] === operatorId) {
              const operatorData = $flowchart.flowchart('getOperatorData', v1['toOperator']).type;
              outputComponents.push({
                key: v1['toOperator'],
                value: operatorData.name || operatorData.displayName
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
        }
      },
      onFailureSelect: function (operatorId) {
        const flowchartObject = $flowchart.flowchart('getData');
        const operator = flowchartObject.operators[operatorId];
        const dialogConfiguration = {
          title: 'Confirm',
          content: `Are you sure you want to analyze the failure of the ${operator.properties.title}?`,
          action: 'failure-navigate'
        };
        const dialogRef = self.dialog.open(ConfirmDialogComponent, {
          width: '380px',
          data: dialogConfiguration,
          disableClose: true
        });
        dialogRef.afterClosed().subscribe(result => {
          if (result.success && result.action === 'failure-navigate') {
            const instanceId = operator.type.componentInstanceId
            // self.router.navigateByUrl(`${"/failure"}?id=${self.pipelineId}&instanceId=${instanceId}`);
            self.dialog.open(DrawerWrapper, {
              data: {
                title: 'Failure Analysis',
                component: 'failure',
                componentData: {
                  pipelineId: self.pipelineId,
                  instanceId: instanceId
                }
              },
              height: 'calc(100vh - 40px)',
              width: '90vw',
              maxWidth: 'none',
              position: { right: '0', top: '0' },
              panelClass: ["animate__animated", "animate__slideInRight", 'drawer-wrapper']
            })
          }
        })
      },

      onIgnoreSelect: function (operatorId) {
        const flowchartObject = $flowchart.flowchart('getData');
        const operator = flowchartObject.operators[operatorId];
        self.pipelineHistory.emit({ component: operator })
        return;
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
        if (operatorType.displayName) {
          /** Once remove event from editor need to enable it again in event panel */
          self.ngFlowchartService.send({
            action: 'ng-event-deleted',
            data: {
              displayName: operatorType.displayName,
              operatorId: operatorId
            }
          });
          setTimeout(() => {
            self.saveChanges();
            // self.savePipeline.emit();
          }, 100);
        } else {
          self.editorService.deleteComponent(operatorId);
        }
        self.enableSavePipelineFlag.emit({ operatorid: operatorId });
        return true;
      },
      isSelectedIsComponent: function (operatorId) {
        const operatorType = $flowchart.flowchart('getOperatorData', operatorId).type;
        if (operatorType.componentId) {
          self.isSelectedIsComp = true;
        } else {
          self.isSelectedIsComp = false;
        }
      },
      copyComponent(id) {
        self.copiedComponentData.emit({ 'id': id });
      },
      onLinkDelete: function (linkId, forced) {
        const flowChart = JSON.parse(sessionStorage.getItem('ui.flowchart'));
        const comPipeline = sessionStorage.getItem('com.pipeline');
        if (comPipeline && comPipeline !== 'null') {
          const components = JSON.parse(self.base64Service.decode(comPipeline));
          const linkConnection = flowChart.links[linkId]
          const foundComponent = components.find(com => com.id === linkConnection?.fromOperator);
          if ((foundComponent && foundComponent.data?.data?.componentId === "comp_16738668355077191" && linkConnection?.fromConnector === 'output_1') || (foundComponent && foundComponent.data?.data?.componentId === "comp_17385927532235290" && linkConnection?.fromConnector === 'output_1')) {
            foundComponent.data.data.componentMetaData.badRecordsEvent = ''
            self.editorService.objectBrowserData(foundComponent)
            sessionStorage.removeItem('currentComponent');
          }
        }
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
          if (self.allowDirectLink.indexOf(tooprtype.componentId) === -1) {
            if (fromoprtype.componentId === 'comp_15106536254503819' && tooprtype.eventType === 'dbsync') {
              self.snackBarService.open('Unsupported Operation with Scheduler to DB sync event!', '', {
                type: 'error'
              });
              return false;
            }
            const rule = self.rule.rules['rule'];
            const firstRule = fromoprtype['type'] || 'Component';
            const secondRule = tooprtype['type'] || 'Component';
            if (fromoprtype.eventName && fromoprtype.isShared) {
              self.checkValidEventConnection.emit({ 'fromOperator': fromoprtype, 'toOperator': tooprtype, 'linkData': linkData, 'linkId': linkId })
            }
            if (!rule[firstRule + ':' + secondRule]) {
              self.snackBarService.open('Unsupported Operation!!!', '', {
                type: 'error'
              });
              return false;
            }
            if (fromoprtype.componentId === "comp_16738668355077191" || fromoprtype.componentId === "comp_17385927532235290") {
              const comPipeline = sessionStorage.getItem('com.pipeline');
              const flowChart = JSON.parse(sessionStorage.getItem('ui.flowchart'));
              const components = JSON.parse(self.base64Service.decode(comPipeline));
              const compIdx = components.findIndex(c => c.id === fromoprtype.UiId);
              if (compIdx === -1) {
                self.snackBarService.open('Fill the meta info in ' + fromoprtype.name + ' component', '', { type: 'warning' });
                return false
              } else {
                const foundComponent = components.find(com => com.id === linkData.fromOperator);
                const flowChartLink = self.findLink(linkData, flowChart);
                if (linkData && linkData.fromConnector === 'output_1') {
                  if (!flowChartLink || (flowChartLink && linkData.toOperator !== flowChartLink.toOperator)) {
                    const compOperator = $flowchart.flowchart('getOperatorData', linkData.toOperator);
                    foundComponent.data.data.componentMetaData.badRecordsEvent = compOperator.type.eventName
                    self.editorService.objectBrowserData(foundComponent)
                    sessionStorage.removeItem('currentComponent');
                    setTimeout(() => {
                      self.snackBarService.open('Bad records event is changed for ' + fromoprtype.name, '', { type: 'success' });
                    }, 700);
                  }
                }
              }
            }
            self.enableSavePipelineFlag.emit({ fromComponent: fromoprtype, toComponent: tooprtype, linkData });
            return rule[firstRule + ':' + secondRule];
          } else {
            if (fromoprtype.componentGroup !== 'Readers'
              || fromoprtype.componentId === 'comp_15317536254503819'
            ) {
              self.snackBarService.open('Unsupported Operation!!!', '', {
                type: 'error'
              });
              return false;
            }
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

  findLink(linked, flowchart) {
    for (const key in flowchart.links) {
      const link = flowchart.links[key];
      if (
        link.fromOperator === linked.fromOperator &&
        link.fromConnector === linked.fromConnector
      ) {
        return link;
      }
    }
    return null;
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
    let operatorCount = 1
    let numbers = []
    let highestValue
    const $flowchart = $('#' + this.currentElement);
    let componentTitle;
    componentTitle = (event.dragData.eventName) ? `${event.dragData.displayName}` : `${event.dragData.name}`;
    const flowchartJSON = sessionStorage.getItem('ui.flowchart')
    const flowchart = JSON.parse(flowchartJSON);
    for (const operatorKey in flowchart.operators) {
      if (flowchart.operators.hasOwnProperty(operatorKey)) {
        const operator = flowchart.operators[operatorKey];
        if ((event.dragData.componentId === operator.type.componentId) && (operator.type.eventType !== "kafkaEvent")) {
          operatorCount = operatorCount + 1
          const n = operator.type.name.match(/^(.+?)_\d+/);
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
    if (numbers.length > 0) {
      highestValue = Math.max(...numbers) + 1;
    }
    let missingNumber = this.findMissingNumber(numbers)
    if (missingNumber) {
      componentTitle = (event.dragData.eventName) ? `${event.dragData.displayName}` : `${event.dragData.name + '_' + missingNumber}`;
    }
    else if (highestValue) {
      componentTitle = (event.dragData.eventName) ? `${event.dragData.displayName}` : `${event.dragData.name + '_' + highestValue}`;
    } else {
      componentTitle = (event.dragData.eventName) ? `${event.dragData.displayName}` : `${event.dragData.name + '_' + operatorCount}`;
    }
    this.operatorId = event.dragData.hasOwnProperty("UiId") ? event.dragData.UiId : this.helperService.getUniqueId();
    event.dragData.UiId = this.operatorId;
    if (event.dragData.eventName && event.dragData.displayName) {
      /** Component is an 'event' type */
      const flowchartObject = $flowchart.flowchart('getData');
      const operators = flowchartObject.operators;
      for (let i = 0; i < Object.keys(operators).length; i++) {
        const component = operators[Object.keys(operators)[i]];
        if (event.dragData.displayName === component.type.displayName) {
          return;
        }
      }

      /** 1. Send operator details back to event panel for disabling the dropped event
       *  2. Once remove event from editor need to enable it again in event panel
       *  2. After rerender pipeline we need to set it again (pending)
       */
      this.ngFlowchartService.send({
        action: 'ng-event-added',
        data: {
          displayName: event.dragData.displayName,
          operatorId: this.operatorId
        }
      });
    }

    const inputObject = {};
    const outputObject = {};
    if (event.dragData.hasOwnProperty('componentUIMetaData') && event.dragData.componentUIMetaData.hasOwnProperty('connector')) {
      const iCount = event.dragData.componentUIMetaData.connector.endpoint.in || 0;
      const oCount = event.dragData.componentUIMetaData.connector.endpoint.out || 0;
      for (let i = 0; i < iCount; i++) {
        inputObject['input_' + i] = {
          label: 'I_' + (i + 1)
        };
      }
      for (let i = 0; i < oCount; i++) {
        outputObject['output_' + i] = {
          label: 'O_' + (i + 1)
        };
      }
    }
    event.dragData.UiId = this.operatorId;
    event.dragData.name = componentTitle
    const flowchartOffset = $flowchart.offset();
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

  onComponentDrop(event: any) {
    let duplicateInfo = Object.assign({}, event.dragData);
    if (sessionStorage.getItem('objectBrowserCopyComponent') !== null) {
      const objectBrowserComp = JSON.parse(sessionStorage.getItem('objectBrowserCopyComponent'));
      if (objectBrowserComp && objectBrowserComp.id) {
        sessionStorage.removeItem('objectBrowserCopyComponent');
        duplicateInfo = objectBrowserComp.data.uiJson.data.type;
        this.addNewComponent({ 'dragData': duplicateInfo, 'nativeEvent': event.nativeEvent });
        this.editorService.objectBrowserData(objectBrowserComp)
      } else {
        this.addNewComponent({ 'dragData': duplicateInfo, 'nativeEvent': event.nativeEvent });
      }
    } else {
      this.addNewComponent({ 'dragData': duplicateInfo, 'nativeEvent': event.nativeEvent });
    }
    const $flowchart = $('#' + this.currentElement);
    const flowData = $flowchart.flowchart('getData');
    const comp = flowData.operators[this.operatorId]
    if (comp?.type.componentId) {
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
    if (!deleteRestricted) {
      const comp = flowData.operators[this.selectedOperatorId]
      if (comp && comp?.type?.type === 'Event' && comp?.type?.isFailover) {
        const components = this.editorService.getPipelineComponents();
        const failureEventComp = components.find(c => c?.data?.data?.onFailure === comp?.type?.eventName)
        if (failureEventComp?.data?.data) {
          failureEventComp['data']['data']['onFailure'] = ''
          this.editorService.objectBrowserData(failureEventComp)
        }
      }
      sessionStorage.removeItem('currentComponent');
      $flowchart.flowchart('deleteSelected');
    }
      this.removeLogPanel.emit( false );
  }

  // drag event details for auto connection 
  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.autoDragComponentData = { left: null, right: null, dragComponent: null };
    this.dragPositions = { left: null, top: null }
    const $flowchart = $('#' + this.currentElement);
    const flowchartOffset = $flowchart.offset();
    this.draggedDataService.draggedData.subscribe((draggedEvent) => {
      if (draggedEvent) {
        const dragTop = ((event.pageY - flowchartOffset.top) - 20) / this.possibleZooms[this.currentZoom];
        const dragLeft = ((event.pageX - flowchartOffset.left) - 20) / this.possibleZooms[this.currentZoom];
        this.dragPositions = { top: dragTop + 20, left: dragLeft }
        const topRound = (Math.round(dragTop / 20) * 20);
        const leftRound = (Math.round(dragLeft / 20) * 20);
        const component = {
          left: leftRound,
          properties: {
            title: draggedEvent.type === "Event" ? draggedEvent.displayName : '',
            inputs: { input_0: { label: "I_1" } },
            outputs: { output_0: { label: "O_1" } }
          },
          top: topRound,
          type: draggedEvent
        }
        this.getNearestComp(component)
      }
    });
  }

  // createing link for auto connection
  getNearestComp(component) {
    const $flowchart = $('#' + this.currentElement);
    const flowData = $flowchart.flowchart('getData');
    const links = Object.keys(flowData.links);
    const operatorIds = Object.keys(flowData.operators);
    if (operatorIds && operatorIds.length) {
      let components = [];
      let events = [];
      let fromIds = [];
      let toIds = [];
      for (let id of operatorIds) {
        const outputs = Object.keys(flowData.operators[id]?.properties?.outputs);
        const inputs = Object.keys(flowData.operators[id]?.properties?.inputs);
        if (outputs && outputs.length) {
          for (let out of outputs) {
            const data = { id, out };
            if (flowData.operators[id]?.type?.componentId) { components.push(data); }
            if (flowData.operators[id]?.type?.type === 'Event') { events.push(data); }
          }
        }
        if (inputs && inputs.length) {
          for (let In of inputs) {
            const data = { id, in: In };
            if (flowData.operators[id]?.type?.componentId) { components.push(data); }
            if (flowData.operators[id]?.type?.type === 'Event') { events.push(data); }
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
      const fromEvents = [...events].filter(e => !fromIds.some(from => from.fromId === e.id && from.fromCon === e.out));
      const toEvents = [...events].filter(e => !toIds.some(to => to.toId === e.id));
      if (component.type.type == 'Event' && components && components.length) {
        const nearLeftComp = component.type.isFailover ? null : this.findNearestComponent(flowData.operators, fromComponents, component, 'left');
        const nearRightComp = component.type.eventType === 'dbsync' ? null : this.findNearestComponent(flowData.operators, toComponents, component, 'right');
        this.autoDragComponentData = { left: nearLeftComp, right: nearRightComp, dragComponent: component };
        $flowchart.flowchart('createAutoLinkConnection', this.autoDragComponentData, this.dragPositions);
      } else if (component.type.componentId && events && events.length) {
        const nearLeftEvent = (component.type.componentUIMetaData.connector.endpoint.in === 0) ? null : this.findNearestComponent(flowData.operators, fromEvents, component, 'left');
        const nearRightEvent = (component.type.componentUIMetaData.connector.endpoint.out === 0) ? null : this.findNearestComponent(flowData.operators, toEvents, component, 'right');
        this.autoDragComponentData = { left: nearLeftEvent, right: nearRightEvent, dragComponent: component };
        $flowchart.flowchart('createAutoLinkConnection', this.autoDragComponentData, this.dragPositions);
      }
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

  // add event on right click component 
  connectEvent(type) {
    this.autoDragComponentData = { left: null, right: null, dragComponent: null }
    const $flowchart = $('#' + this.currentElement);
    const compOperator = $flowchart.flowchart('getOperatorData', this.selectedOperatorId);
    if (compOperator.type.componentId === 'comp_16738668355077191' || compOperator.type.componentId === 'comp_17385927532235290') {
      const comPipeline = sessionStorage.getItem('com.pipeline');
      const components = JSON.parse(this.base64Service.decode(comPipeline));
      const idx = components.findIndex(c => c.id === this.selectedOperatorId);
      if (idx == -1) {
        this.snackBarService.open('Fill the meta info in ' + compOperator.type.name + ' component', '', { type: 'warning' });
        return false
      }
    }
    if (this.selectedOperatorId && this.pipelineInfo) {
      const data = { eventType: type, pipeline: this.pipelineInfo, outEvent: this.isLinkToEvent, failureEvent: this.isFailureEvent }
      const dialogRef = this.dialog.open(AddEventComponent, {
        width: '480px',
        data: data,
        autoFocus: false,
        disableClose: true
      });
      dialogRef.afterClosed().subscribe(result => {
        if (result && result.eventName && this.pipelineInfo && result.pipelineId == this.pipelineInfo.pipelineId) {
          const componentMetaData = {
            connector: { endpoint: { in: (!result.isFailover ? 1 : 0), out: (result.isShared ? 1 : result.eventType === 'dbsync' ? 0 : result.maxOutput) } },
            operatorId: result.componentUIMetaData?.operatorId || null
          }
          result['type'] = 'Event';
          result['componentUIMetaData'] = componentMetaData;
          this.addCompEvent(result);
          this.addSessionUiEvent(result);
        }
      })
    }
  }

  // drop and link event to the component on right click create event
  addCompEvent(data): void {
    const $flowchart = $('#' + this.currentElement);
    const compOperator = $flowchart.flowchart('getOperatorData', this.selectedOperatorId);
    const flowchartOffset = $flowchart.offset();

    const workflowData = $flowchart.flowchart('getData');
    const linkData = workflowData.operators[this.selectedOperatorId]
    const outputs = Object.keys(linkData.properties.outputs) || [];
    const links = $flowchart.flowchart('getOutAndInLinkData', this.selectedOperatorId);
    const outPut = outputs.filter(out => !links.out.some(o => o.fromConnector === out));
    let fromConnector = 'output_0';

    const nativeEvent = {
      pageY: compOperator.top + flowchartOffset.top + (data.isFailover ? 150 : 20),
      pageX: compOperator.left + flowchartOffset.left + (!data.isFailover ? 150 : 20)
    }

    if (outPut && outPut?.length) {
      fromConnector = outPut[0];
      const idx = outputs.indexOf(fromConnector);
      nativeEvent.pageY += idx !== -1 ? idx * 100 : 0;
    }

    const event = { dragData: data, nativeEvent }
    this.onComponentDrop(event)
    if (!data.isFailover) {
      const flowChartData = $flowchart.flowchart('getData');
      const ids = Object.keys(flowChartData.operators);
      const id = ids.findIndex(id => flowChartData.operators[id].type.type === 'Event' && flowChartData.operators[id].type.displayName === data.displayName);
      if (id > -1) {
        const eventOperator = flowChartData.operators[ids[id]];
        const linkData = {
          fromConnector: fromConnector,
          fromOperator: compOperator.type.UiId,
          fromSubConnector: 0,
          toConnector: "input_0",
          toOperator: eventOperator.type.UiId,
          toSubConnector: 0,
        };
        $flowchart.flowchart('addLink', linkData)
      }
    }
    setTimeout(() => {
      this.addEvent.emit({ componentId: this.selectedOperatorId, data });
    }, 800);
  }

  // pushing created event to the ui.event session stroage
  addSessionUiEvent(event) {
    const uiEvent = sessionStorage.getItem('ui.event');
    const eventList = JSON.parse(uiEvent);
    eventList.push(event);
    sessionStorage.setItem('ui.event', JSON.stringify(eventList));
  }

  ignoreFailure() {
    const $flowchart = $('#' + this.currentElement);
    const flowData = $flowchart.flowchart('getData');
    const comp = flowData.operators[this.selectedOperatorId]
    const dialogConfiguration = {
      title: 'Confirm',
      content: 'Are you sure want to ignore this component?',
      action: 'ignore-component',
      comment: 'Comment',
      reset: '-',
      showClose: false
    };
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      data: dialogConfiguration,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.success && result.action === 'ignore-component') {
        const body = { comment: result.comment }
        this.pipelineAlertsService.ignorePipelineComponent(this.pipelineId, comp.type.componentInstanceId, body).subscribe(result => {
          if (result.success && result.data) {
            flowData.operators[this.selectedOperatorId]['type']['alertAction'] = "ignore";
            const pipelineComponent = this.editorService.getPipelineComponents() || [];
            const idx = pipelineComponent.findIndex(p => p.id === this.selectedOperatorId)
            if (idx > -1) {
              pipelineComponent[idx]['data']['data']['alertAction'] = "ignore";
              pipelineComponent[idx]['data']['uiJson']['data']['type']['alertAction'] = "ignore";
              this.editorService.objectBrowserData(pipelineComponent[idx]);
            }
            $flowchart.flowchart('setDBOperatorData', flowData);
            this.snackBarService.open(`${comp.properties.title} ignored successfully`, '', {
              type: 'success'
            });
          }
        })
      }
    })
  }

  checkRestriction(flowData, link) {
    let operator = flowData.links[link].fromOperator;
    let compId = flowData.operators[operator].type.componentId;
    let key = '';
    if (['comp_15456250333401748', 'comp_15429708103189102','comp_17361568916223939'].indexOf(compId) !== -1) {
      switch (compId) {
        case 'comp_15456250333401748': key = 'Rule Splitter'; break;
        case 'comp_15429708103189102': key = 'File Splitter'; break;
        case 'comp_17361568916223939': key = 'Agent'; break;
      }
      this.snackBarService.open('Event delete not allowed for ' + key, '', {
        type: 'error'
      });
      return true;
    } else {
      return false;
    }
  }

  copyComponentInLoalStorage() {
    const $flowchart = $('#' + this.currentElement);
    $flowchart.flowchart('copySelected');
  }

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
    this.editorService.getAllComponents().subscribe(
      result => {
        if (result && result.hasOwnProperty('success') && result.success) {
          storedComponent.type.version = result.data.find(rd => rd.componentId === storedComponent.type.componentId)['version'];
          delete storedComponent.type.alertAction;
          $flowchart.flowchart('createOperator', childOperatorId, storedComponent);
          this.pasteCopiedComponent.emit({
            parentId: parentOperatorId,
            childId: childOperatorId,
            updatedComponentFromDB: storedComponent
          });
        }
      },
      error => {
        this.snackBarService.open('Oop\'s something went wrong', 'Try Again!', {
          type: 'error'
        });
      }
    );
  }

  renameSelectedComponent(name) {
    const $flowchart = $('#' + this.currentElement);
    $flowchart.flowchart('renameSelected', name);
  }

  renameSelectedEvent(event) {
    const $flowchart = $('#' + this.currentElement);
    let eventKey = $flowchart.flowchart('renameSelectedEvent', event);
    let opData = $flowchart.flowchart('getOperatorData', eventKey);
    if (opData.type) {
      this.setOperatorImage(eventKey, opData);
      const ev = {
        "componentId": eventKey,
        "inputCount": event.inputCount,
        "outputCount": event.outputCount
      };
      this.inOutChange(ev);
    }
  }


  getFlowchartData() {
    const $flowchart = $('#' + this.currentElement);
    return $flowchart.flowchart('getData');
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

  // to format the flowchart components
  formatFlowChart() {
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
          const left = 100 + (140 * (idx + 1));
          const top = maxTop + (100 * row)
          operators[rootInComponents[i]].left = left
          operators[rootInComponents[i]].top = top
        }
        flowchart.operators = operators
        $flowchart.flowchart('setData', flowchart);

      }
    }
  }

  // reseting the top and left for parent components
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

  // reseting the top and left for child components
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

  private setZoomValue(e) {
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
      this.setZoomValue(e);
    }
  }

  zoomOut(e) {
    if (this.currentZoom > 0) {
      this.currentZoom -= 1;
      this.setZoomValue(e);
    }
  }

  zoomfit(e) {
    this.currentZoom = 2;
    this.setZoomValue(e);
  }

  ngOnDestroy() {
    if (this.subscribeInterval) {
      this.subscribeInterval.unsubscribe();
    }
  }

  selectLink(linkId) {
    const $flowchart = $('#' + this.currentElement);
    $flowchart.flowchart('selectLink', linkId);
  }

}
