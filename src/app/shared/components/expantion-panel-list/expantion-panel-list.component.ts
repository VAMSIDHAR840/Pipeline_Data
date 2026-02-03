import { Component, ContentChild, EventEmitter, Input, OnInit, Output, SimpleChanges, TemplateRef, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { TableValuePipe } from '../../pipe/table-value.pipe';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';

@Component({
  selector: 'app-expantion-panel-list',
  templateUrl: './expantion-panel-list.component.html',
  styleUrls: ['./expantion-panel-list.component.css']
})
export class ExpantionPanelListComponent implements OnInit {

  @Input('columns') columns;
  @Input('data') data;
  navigatorLan: string = ''

  pageSizeOptions: number[] = [10, 25, 50, 100];
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  dataSource = new MatTableDataSource<any>([]);

  @Output('action') actionControl: EventEmitter<any> = new EventEmitter<any>();
  @ContentChild(TemplateRef) itemTemplate: TemplateRef<any>;

  constructor(private valuePipe: TableValuePipe,
    private snackbarservice: SnackBarService,
    private TranslatePipeService: TranslatePipeService) { }

  ngOnInit(): void {
    this.navigatorLan = navigator.language
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data) {
      this.dataSource = new MatTableDataSource<any>(changes.data.currentValue);
      this.dataSource.paginator = this.paginator;
    }
  }

  getClass(item: any, value: any) {
    let classes = item?.class || '';
    if (item?.dynamicClass) {
      classes += ' ' + (item.dynamicClass[value] || item.dynamicClass.default);
    }
    return classes;
  }

  actionClicked(action, data) {
    const isPinnedList = action === 'pin' ? this.dataSource.data.filter(j => j?._isPinned) : [];
    if (action === 'pin' && !data?._isPinned && isPinnedList.length >= 10) {
      this.snackbarservice.open(this.TranslatePipeService.BDBtranslateService(
        `pipelineAllData.snackBar.pin_limit_reached_Please_remove_an_item_to_pin_a_new_one`), '', { type: 'warning' })
    } else {
      this.actionControl.emit({
        action, data
      })
    }
  }

  sortData(sort: Sort) {
    const data = this.data.slice();
    const pinnedData: any[] = data.filter(d => d._isPinned);
    const unpinnedData: any[] = data.filter(d => !d._isPinned)
    if (!sort.active || sort.direction === '') {
      this.dataSource = new MatTableDataSource<any>(this.data);
      return;
    }
    unpinnedData.sort((a, b) => {
      const isAsc = sort.direction === 'asc';
      if (sort.active) {
        const aValue = this.valuePipe.transform(a, sort.active['multi'] ? sort.active['columnDef'][0] : sort.active);
        const bValue = this.valuePipe.transform(b, sort.active['multi'] ? sort.active['columnDef'][0] : sort.active);
        aValue
        return this.compare(typeof aValue === 'string' ? aValue.toLowerCase() : aValue, typeof bValue === 'string' ? bValue.toLowerCase() : bValue, isAsc);
      } else {
        return 0;
      }
    });
    this.dataSource = new MatTableDataSource<any>(pinnedData.concat(unpinnedData));
  }

  compare(a: number | string, b: number | string, isAsc: boolean) {
    return (a < b ? -1 : 1) * (isAsc ? 1 : -1);
  }

}
