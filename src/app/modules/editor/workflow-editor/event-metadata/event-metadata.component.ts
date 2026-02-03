import { Component, Input, OnInit, ViewChild , AfterViewInit , TemplateRef } from '@angular/core';
import { CommonListTableComponent } from '../../../../shared/components/common-list-table/common-list-table.component';
import { EditorService } from '../editor.service';
import { SnackBarService } from '../../../../core/helper/snack-bar.service';
import { MatTableDataSource } from '@angular/material/table';
import { TranslatePipeService } from '../../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-event-metadata',
  templateUrl: './event-metadata.component.html',
  styleUrls: ['./event-metadata.component.css']
})
export class EventMetadataComponent implements OnInit , AfterViewInit {
  noOfRecords: string;
  dataSize: string;
  enableLoader: boolean = false;
  datasizeLoader: boolean = false;
  metaData: any
  classPrimary : string = "biz-btn-primary"
  @Input('data') eventData: any;
  tableColumns = [
    // { columnDef: 'partition', header: 'pipelineAllData.sameNames.partitions', class: 'text-center' },
    // { columnDef: 'partitionSize', header: 'pipelineAllData.EventMetadataComponent.approximate_Partition_Size', class: 'text-center', data_loader: true },
    // { columnDef: 'startOffsets', header: 'pipelineAllData.sameNames.start_Offset', class: 'text-center' },
    // { columnDef: 'endOffsets', header: 'pipelineAllData.sameNames.end_Offset', class: 'text-center' },
    // { columnDef: 'totalRecords', header: 'pipelineAllData.EventMetadataComponent.total_Records', class: 'text-center' }
  ]
  tableData: any[] = [];
  @ViewChild(CommonListTableComponent, { static: false }) commonListTableComponent: CommonListTableComponent;
  @ViewChild('partitionSize') partitionSize : TemplateRef<any>
  constructor(private editorService: EditorService,
    private snackBarService: SnackBarService,
    private TranslatePipeService: TranslatePipeService) { }

  ngOnInit() {
    this.refreshData()
  }

  ngAfterViewInit():void{
    this.tableColumns = [
      { columnDef: 'partition', header: 'Partitions' },
      { columnDef: 'partitionSize', header: 'Approximate Partition Size' , template : this.partitionSize  },
      { columnDef: 'startOffsets', header: 'Start Offset' },
      { columnDef: 'endOffsets', header: 'End Offset' },
      { columnDef: 'totalRecords', header: 'Total Records' }
    ]
  }

  refreshData() {
    this.enableLoader = true;
    this.noOfRecords = '-';
    this.dataSize = '-';
    this.editorService.getpreviewMetaData(this.eventData['eventInfo']['eventName'])
      .subscribe(result => {
        this.enableLoader = false;
        if (result && result.success) {
          this.metaData = result.data
          this.noOfRecords = this.metaData.noOfRecords;
          this.tableData = [];
          this.geteventData();
          Object.keys(this.metaData.totalRecords).forEach(partition => {
            this.tableData.push({
              partition: partition,
              startOffsets: this.metaData.startOffsets[partition],
              endOffsets: this.metaData.endOffsets[partition],
              totalRecords: this.metaData.totalRecords[partition],
              data_loader: true
            });
          });
          this.tableData = [...this.tableData]
          // this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
        }
      }, error => {
        this.enableLoader = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.operation_Failed`), '', { type: 'error' });
      });
  }


  geteventData() {
    this.datasizeLoader = true;
    this.editorService.getPreviewData(this.eventData['eventInfo']['eventName'], 'latest').subscribe(item => {
      if (item.success) {
        let size = []
        for (let i = 0; i < item.data.length; i++) {
          const elsize = new TextEncoder().encode(item.data[i]).length
          size.push(elsize)
        }
        const sum = size.reduce((acc, currentValue) => acc + currentValue, 0);
        const average = sum / size.length;
        this.dataSize = this.getDataSize(this.noOfRecords, average)
        this.tableData.forEach(element => {
          element.partitionSize = this.getDataSize(element.totalRecords, average);
          element.data_loader = false
        })
        this.tableData = [...this.tableData]
        // this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
        this.datasizeLoader = false;
      }
    }, error => {
      this.enableLoader = false;
    });
  }

  getDataSize(totalRec, average) {
    const totalsize = parseInt(totalRec) * average
    const sizeToKb = totalsize / 1024;
    if (sizeToKb) {
      if (sizeToKb > 1024) {
        return `${(sizeToKb / 1024).toFixed(2)} MB`
      } else {
        return `${sizeToKb.toFixed(2)} KB`
      }
    } else {
      return '0'
    }
  }
}

