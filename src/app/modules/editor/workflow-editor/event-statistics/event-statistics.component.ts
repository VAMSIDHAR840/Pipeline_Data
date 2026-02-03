import { Component, Input, OnInit } from '@angular/core';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { PipelineService } from '../../../service/pipeline.service';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';
let WebSocketinit: any = null;

@Component({
  selector: 'app-event-statistics',
  templateUrl: './event-statistics.component.html',
  styleUrls: ['./event-statistics.component.css']
})
export class EventStatisticsComponent implements OnInit {

  logList = [];
  logsLoading: boolean = false;
  socketCall: boolean = false;
  @Input('componentId') componentId: string;

  constructor(private pipelineService: PipelineService,
    private snackBarService: SnackBarService,
  private TranslatePipeService:TranslatePipeService) { }

  ngOnInit() {
    this.getComponentLogs(this.componentId);
    WebSocketinit = new WebSocket(window['bizviz_camelwebsocket'] || parent.window['bizviz_camelwebsocket']);
    this.socketCall = true;
    let data = this.componentId + '_logs';
    this.WebsocketConnectORreConnect(data);
  }

  ngOnChanges() {
    this.socketCall = false;
    this.WebsocketConnectORreConnect();
    this.getComponentLogs(this.componentId);
  }

  ngOnDestroy() {
    this.socketCall = false;
    this.WebsocketConnectORreConnect();
  }

  WebsocketConnectORreConnect(data?): void {
    if (this.socketCall) {
      WebSocketinit = new WebSocket(window['bizviz_camelwebsocket'] || parent.window['bizviz_camelwebsocket']);
      this.websocketcall(data);
    } else {
      if (WebSocketinit) {
        WebSocketinit.close();
      }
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
          this.logList.unshift({
            logType: datas['logType'].toLowerCase(),
            message: datas['message'],
            timestamp: datas['timestamp']
          });
        });

        WebSocketinit.onclose = (async (evt) => {
          let data = this.componentId + '_logs';
          this.socketCall = true;
          this.WebsocketConnectORreConnect(data);
        });
      }
    } catch (err) {
    }
  }

  public getComponentLogs(id: string) {
    this.logList = [];
    if (id) {
      this.logsLoading = true;
      this.pipelineService.getLogsByComponentId(id).subscribe(
        res => {
          if (res.success && res.data) {
            let logs = res.data;
            logs.forEach(log => {
              this.logList.push({
                logType: log['logType'].toLowerCase(),
                message: log['message'],
                timestamp: log['timestamp']
              });
            });
          }
          this.logsLoading = false;
        },
        error => {
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', {
            type: 'error'
          });
          this.logsLoading = false;
        });
    }
  }
}
