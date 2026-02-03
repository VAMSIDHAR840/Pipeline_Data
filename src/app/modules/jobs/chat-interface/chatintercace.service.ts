import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

@Injectable({ providedIn: 'root' })
export class ChartInterfaceService {

  // private chartData = new BehaviorSubject<any>(null);
  // chartData$ = this.chartData.asObservable();
  // setChartdata(data: any) {
  //   this.chartData.next(data);
  // }
  // clearData() {
  //   this.chartData.next(null);
  // }


  //   private chartData = new BehaviorSubject<{ data: any; comp: any } | null>(null);
  // chartData$ = this.chartData.asObservable();

  // setChartdata(data: any, comp: any) {
  //   this.chartData.next({ data, comp });
  // }

  // clearData() {
  //   this.chartData.next(null);
  // }


}
