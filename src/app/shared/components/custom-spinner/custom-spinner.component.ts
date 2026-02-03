import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { SpinnerService } from '../../../modules/service/spinner.service';

@Component({
  selector: 'app-custom-spinner',
  templateUrl: './custom-spinner.component.html',
  styleUrls: ['./custom-spinner.component.css']
})
export class CustomSpinnerComponent implements OnInit {

  public isShowSpinner = true;

  constructor(
    private SpinnerService: SpinnerService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.init();
  }

  init(): void {
    this.SpinnerService.getSpinnerObserver().subscribe((status: string) => {
      this.isShowSpinner = status === "start";
      this.cdRef.detectChanges();
    });
  }

}
