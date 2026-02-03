
import { Component, ViewChild, OnInit, AfterViewInit, HostListener } from '@angular/core';
import { ComponentService } from '../../../../service/component.service';
import { SnackBarService } from '../../../../../core/helper/snack-bar.service';
import { Router } from '@angular/router';
import { AppDialogComponent } from '../../../../settings/modal-dialog/dialog';
import { MatDialog } from '@angular/material/dialog';
import { CommonListTableComponent } from '../../../../../shared/components/common-list-table/common-list-table.component';
import { MatTableDataSource } from '@angular/material/table';
import { CompActionService } from '../../../../../shared/service/comp-action.service';
import { Subscription } from 'rxjs';
import { TranslatePipeService } from '../../../../../core/services/translate-service/translate-pipe.service';
@Component({
  selector: 'app-list-component',
  templateUrl: './list-component.component.html',
  styleUrls: ['./list-component.component.css']
})
export class ListComponentComponent implements OnInit {
  loader: boolean = false;
  tableColumns = [
    { columnDef: 'name', header: 'pipelineAllData.sameNames.name',  class: 'text-left' , style: { width: '17%' , color: 'var(--biz-primary-color)', 'font-weight': 'bold' } },
    { columnDef: 'imagePath', header: 'pipelineAllData.ListComponentComponent.deployment_Type', img: true, class: 'text-center', style: { width: '15%' } },
    { columnDef: 'componentType', header: 'pipelineAllData.ListComponentComponent.component_Type', class: 'text-center', style: { width: '15%' } },
    { columnDef: 'version', header: 'pipelineAllData.sameNames.version', class: 'text-center', style: { width: '15%' } },
    { columnDef: 'componentGroup', header: 'pipelineAllData.ListComponentComponent.component_Group', class: 'text-center', style: { width: '15%' } },
    { columnDef: 'actions', header: 'pipelineAllData.sameNames.actions', class: 'text-center', style: { width: '15%' }, disableSort: true }
  ]
  tableData: any[] = [];
  @ViewChild(CommonListTableComponent, { static: false }) commonListTableComponent: CommonListTableComponent;
  private searchSubscription: Subscription;
  private routeSubscription: Subscription;

  constructor(
    public snackBarService: SnackBarService,
    private componentService: ComponentService,
    private router: Router,
    public dialog: MatDialog,
    private compActionService: CompActionService,
    private TranslatePipeService: TranslatePipeService
  ) {
  }

  deleteComponent(id: string) {
    const dialogRef = this.dialog.open(AppDialogComponent, {
      width: '350px',
      data: {
        header: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.delete_Component`),
        body: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.dialogConfig.do_you_want_to_delete_this_Component`
        ),
        optionPositive: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.delete`),
        optionNegative: this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.headers.cancel`)
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'DELETE') {
        this.componentService
          .deleteComponent(id).
          subscribe(
            data => {
              if (data.success) {
                this.snackBarService.open(data.message, '', { type: 'success' });
                this.getAllComponents();
              }
            });
      }
    });
  }

  ngOnInit() {
    this.routeSubscription = this.compActionService.route.subscribe(data => {
      if (data && data.action && data.nav.id === 'component') {
        this.router.navigateByUrl(`/settings/config/list-component/${data.action}`);
        this.compActionService.setData(null);
      }
    });
    this.searchSubscription = this.compActionService.search.subscribe(data => {
      if (this.commonListTableComponent?.dataSource?.data)
        this.commonListTableComponent.dataSource.filter = data.trim().toLowerCase();
    });
    this.getAllComponents();
  }

  applyFilter(event) {
    this.compActionService.setSearch(event)
  }
  ngOnDestroy() {
    if (this.routeSubscription)
      this.routeSubscription.unsubscribe();
    if (this.searchSubscription)
      this.searchSubscription.unsubscribe();
  }

  private getAllComponents() {
    this.loader = true;
    this.componentService.getAllComponents().subscribe(
      result => {
        this.tableData = [];
        if (result && result.hasOwnProperty('success') && result.success) {
          if (result.data.length > 0) {
            for (let i = 0; i < result.data.length; i++) {
              const element = result.data[i];
              const actions = ['view', 'edit', 'delete']
              element.componentType === 'system' ? actions.splice(1, 2) : actions;
              element.actions = actions
              if (element.deploymentType === 'none') {
                element.deploymentType = 'spark'
              }
              element.imagePath = `assets/images/task-icons/${element.deploymentType}_type.svg`
              this.tableData.push(element)
              this.commonListTableComponent.dataSource = new MatTableDataSource<any>(this.tableData);
              this.commonListTableComponent.dataSource.paginator = this.commonListTableComponent.paginator
            }
          } else {
            this.commonListTableComponent.dataSource = new MatTableDataSource<any>([]);
          }
          this.loader = false;
        }
      },
      error => {
        this.loader = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', {
          type: 'error'
        });
      }
    );
  }

  actionControl(event) {
    switch (event.action) {
      case 'view': this.editComponent(event.data, 'view');
        break;
      case 'edit': this.editComponent(event.data, 'edit');
        break;
      case 'delete': this.deleteComponent(event.data.componentId)
        break;
    }
  }

  editComponent(data, type) {
    this.router.navigateByUrl(`settings/config/list-component/${type}?id=${data.componentId}`);
  }

}