import { AfterViewInit , Component, EventEmitter, Inject, Input, OnInit, Output, QueryList, TemplateRef, ViewChild, ViewChildren } from '@angular/core';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { SnackBarService } from '../../../core/helper/snack-bar.service';
import { JobsService } from '../../../modules/service/jobs.service';
import { PipelineService } from '../../../modules/service/pipeline.service';
import { TranslatePipeService } from '../../../core/services/translate-service/translate-pipe.service';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MatSelectionList, MatSelectionListChange } from '@angular/material/list';
import { ConfirmDialogComponent } from '../../../modules/editor/workflow-editor/modal-dialog/confirm-dialog/confirm-dialog.component';

export interface AccessPrivileges {
  view: number;
  edit: number;
  execute: number;
}

export interface UserAccess {
  label: string;
  value: string;
  selected: boolean;
}

@Component({
  selector: 'app-share-job-pipeline',
  templateUrl: './share-job-pipeline.component.html',
  styleUrls: ['./share-job-pipeline.component.css']
})
export class ShareJobPipelineComponent implements OnInit, AfterViewInit {
  version: string;
  users: Array<Object> = [];
  userGroups: Array<Object> = [];
  excludedUsers: Array<Object> = [];
  usersLeft: Array<Object>;
  usersRight: Array<Object>;
  groupsLeft: Array<Object>;
  groupsRight: Array<Object>;
  excludedUsersLeft: Array<Object>;
  excludedUsersRight: Array<Object>;
  selectedExcludedUsers: Array<Object> = [];
  selectedUsers: Array<Object> = [];
  selecteduserGroups: Array<Object> = [];
  excludedUsersList: Array<any>;
  showLoader: boolean = true;
  public userAccess: UserAccess[] = [];
  private previlege: AccessPrivileges = { view: 1, edit: 0, execute: 0 };
  groupexcludedUsersList: any[] = []
  tableData1: any[] = [];
  tableData2: any[] = [];
  tableColumns1: any[] = []
  tableColumns2: any[] = []
  selectedItems: any[] = [];
  classPrimary: string = "biz-btn-primary"

  searchValue = {
    user: '',
    group: '',
    excludedUser: ''
  };

  activeTab: number = 0;


  public displayLoader: boolean = false;
  public users1: Array<any> = [];
  public users2: Array<any> = [];
  public Filteredusers1: Array<any> = [];
  public Filteredusers2: Array<any> = [];
  public UserGroup1: Array<any> = [];
  public UserGroup2: Array<any> = [];
  public FilteredUserGroup1: Array<any> = [];
  public FilteredUserGroup2: Array<any> = [];
  public ExcludeUserGroup1: Array<any> = [];
  public ExcludeUserGroup2: Array<any> = [];
  public FilteredExcludeUserGroup1: Array<any> = [];
  public FilteredExcludeUserGroup2: Array<any> = [];
  public accessPrivileges: any[] = [];
  public previlegeLoader: boolean = true;

  @Output('shareAction') actionControl: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('usergroupClose') usergroupClose!: TemplateRef<any>;
  @ViewChild('includeUserAccess') includeUserAccess!: TemplateRef<any>;
  @ViewChild('excludeUserAccess') excludeUserAccess!: TemplateRef<any>;
  @ViewChild('excludedClose') excludedClose!: TemplateRef<any>;
  @ViewChild('viewPerpose') viewPerpose!: TemplateRef<any>;
  @ViewChildren("selectionList") selectionLists!: QueryList<MatSelectionList>;


  constructor(
    private jobService: JobsService,
    private pipelineService: PipelineService,
    public snackBarService: SnackBarService,
    private TranslatePipeService: TranslatePipeService,
    private dialogRef: MatDialogRef<ShareJobPipelineComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialog: MatDialog,
  ) { }

  ngOnInit(): void {
    this.userAccess = [
      { label: "View", value: "view", selected: true },
      { label: "Edit", value: "edit", selected: false },
      { label: "Execute", value: "execute", selected: false },
    ];
    // this.activeTab = 0;
    // this.resetAll()
    // this.getPipelinePrivilegedata(this.data.data);
  }

  ngAfterViewInit() {
    this.tableColumns1 = [
      { columnDef: 'user', header: 'Users / Groups', template: this.includeUserAccess },
      { columnDef: 'privileges', header: 'Privileges' },
      { columnDef: '', header: 'Revoke', template: this.usergroupClose }
    ]
    this.tableColumns2 = [
      { columnDef: 'user', header: 'Users', template: this.excludeUserAccess },
      { columnDef: 'group', header: 'Groups' },
      { columnDef: '', header: 'Include User', template: this.excludedClose }
    ]
    this.LoadUserPrivilegesDatas()
  }



  LoadUserPrivilegesDatas() {
    this.displayLoader = true;
    this.pipelineService.getUserPrivileges().subscribe(
      (datas) => {
        if (datas?.userGroups?.success) {
          this.displayLoader = false;
          if (datas?.userGroups?.users?.length > 0) {
            this.Filteredusers1 = this.users1 =
              datas?.userGroups?.users.map((e: any) => {
                (e.text = e.fullName),
                  (e.selected = false),
                  (e[e.id] = { view: 1, edit: 0, execute: 0 });
                return e;
              });
          }
          if (datas?.userGroups?.userGroupsList?.length > 0) {
            this.FilteredUserGroup1 = this.UserGroup1 =
              datas?.userGroups?.userGroupsList?.map((e: any) => {
                (e.text = e.name),
                  (e.selected = false),
                  (e[e.id] = { view: 1, edit: 0, execute: 0 });
                return e;
              });
          }

          this.GetUserPrivilegesDatas();
        } else {
          this.displayLoader = false;
          this.users1 = [];
          this.users2 = [];
          this.UserGroup1 = [];
          this.UserGroup2 = [];
        }
      },
      (error) => {
        this.displayLoader = false;
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
      }
    );
  }

  GetUserPrivilegesDatas() {
    if (this.data.data) {
      let pipeline = this.data.data
      this.previlegeLoader = true;
      this.accessPrivileges = [];
      this.pipelineService.getPrivilegeDetails(this.data.type === 'Pipeline' ? pipeline['pipelineId'].split('_')[1] : pipeline['jobId'].split('_')[1]).subscribe(
        (datas) => {
          if (datas?.userprivilegeResp?.success) {
            this.previlegeLoader = false;
            if (datas?.userprivilegeResp?.selectedUsers?.length > 0) {
              this.Filteredusers2 = this.users1.filter((user) =>
                datas?.userprivilegeResp?.selectedUsers.includes(
                  user?.id.toString()
                )
              );
              const privileges =
                datas.userprivilegeResp.selectedUsersAccessPrivileges.map(
                  (privilege: string) => JSON.parse(privilege)
                );
              this.returnFilterPrevileges(
                "user",
                privileges,
                this.Filteredusers2
              );

            }
            if (datas?.userprivilegeResp?.selectedGroups?.length > 0) {
              this.FilteredUserGroup2 = this.UserGroup1.filter((user) =>
                datas?.userprivilegeResp?.selectedGroups.includes(
                  user?.id.toString()
                )
              );
              const privileges =
                datas.userprivilegeResp.selectedGroupAccessPrivileges.map(
                  (privilege: string) => JSON.parse(privilege)
                );
              this.returnFilterPrevileges(
                "group",
                privileges,
                this.FilteredUserGroup2
              );
            }
            this.FilteredExcludeUserGroup2 = [];
            if (datas?.userprivilegeResp?.excludedUsers?.length > 0) {
              const excludedUsers =
                datas.userprivilegeResp.excludedGroupUsers.map(JSON.parse);
              excludedUsers.forEach((user: any) => {
                const key = Object.keys(user)[0];
                const groupName = this.UserGroup1.find(
                  (group: any) => group.id.toString() === key
                )?.text;
                const findItems = this.users1
                  .filter((item) => user[key].includes(item.id))
                  .map((item) => ({
                    ...item,
                    group: groupName,
                    user: item?.text,
                    type: "user",
                  }));
                this.FilteredExcludeUserGroup2.push(...findItems);
              });
            }
          } else {
            this.displayLoader = false;
            this.previlegeLoader = false;
            this.users1 = [];
            this.users2 = [];
            this.UserGroup1 = [];
            this.UserGroup2 = [];
            this.ExcludeUserGroup1 = [];
            this.ExcludeUserGroup2 = [];
          }
        },
        (error) => {
          this.displayLoader = false;
          this.previlegeLoader = false;
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
        }
      );
    }
  }

  returnFilterPrevileges(
    type: string,
    privileges: AccessPrivileges[],
    filterArray: any
  ): void {
    const listItems = filterArray.map((user: any, index: number) => {
      const obj = privileges.find((privilege: AccessPrivileges) => {
        const id = Object.keys(privilege)[0];
        return user.id.toString() === id;
      })[user.id.toString()];
      filterArray[index][user.id.toString()] = obj;
      const privilegeTypes = [
        obj.view ? "View" : null,
        obj.edit ? "Edit" : null,
        obj.execute ? "Execute" : null,
      ].filter(Boolean);
      return {
        id: user?.id,
        type,
        user: user?.text,
        privileges: privilegeTypes.join(", "),
      };
    });
    this.accessPrivileges = [...this.accessPrivileges, ...listItems];
  }

  onTabChanged(event: MatTabChangeEvent): void {
    if (event.index === 2) {
      this.onChange(event)
    } else {
      this.FilteredExcludeUserGroup1 = [];
      this.ExcludeUserGroup1 = [];
    }
  }

  revokeUserGroup(data) {
    let dialogData = {
      title: 'Revoke Privileges',
      action: 'revoke',
      content: `Do you want to revoke privileges for ${data.user} ?`,
      reset: '-',
      showClose: false
    };
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: dialogData,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result.action === 'revoke') {
        if (data?.type === "user") {
          this.Filteredusers2 = this.Filteredusers2.filter((user) => user.id !== data.id);
        }
        if (data?.type === "group") {
          this.FilteredUserGroup2 = this.FilteredUserGroup2.filter((group) => group.id !== data.id);
        }
        this.savePrivileges(data.id, "revoke");
      }
    })
  }

  excludeUserData(data) {
    let dialogData = {
      title: 'Include User',
      action: 'include',
      content: `Do you want to include ${data.user} ?`,
      reset: '-',
      showClose: false
    };
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: dialogData,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result.action === 'include') {
        this.FilteredExcludeUserGroup2 = this.FilteredExcludeUserGroup2.filter((user) => user.id !== data.id);
        this.savePrivileges(data.id, "include");
      }
    })
  }

  previlegeChange(value: string, event: MatCheckboxChange): void {
    this.previlege[value] = event.checked ? 1 : 0;
  }

  searchUser(value: string, type: string) {
    if (value === '' && type === 'user') {
      this.Filteredusers1 = this.users1
    } else {
      this.Filteredusers1 = this.users1.filter(userValue =>
        userValue?.fullName.toLowerCase().includes(value.toLowerCase())
      );
    }
  }

  searchGroup(value: string, type: string) {
    if (value === '' && type === 'group') {
      this.FilteredUserGroup1 = this.UserGroup1
    } else {
      this.FilteredUserGroup1 = this.UserGroup1.filter(userValue =>
        userValue?.name.toLowerCase().includes(value.toLowerCase())
      );
    }
  }

  searchExcludeUser(value: string, type: string) {
    if (value === '' && type === 'excludedUser') {
      this.FilteredExcludeUserGroup1 = this.UserGroup1
    } else {
      this.FilteredExcludeUserGroup1 = this.FilteredExcludeUserGroup1.filter(userValue =>
        userValue?.fullName.toLowerCase().includes(value.toLowerCase())
      );
    }
  }

  closeDrawer() {
    // this.activeTab = 0;
    // this.actionControl.emit({ action: true })
    this.dialogRef.close()
  }

  sectedIndexChange($event) {
    this.activeTab = $event;
  }

  onSelectionChange(tab: string, event: MatSelectionListChange): void {
    this.selectedItems[tab] = event.source.selectedOptions.selected.map(
      (option) => {
        return { ...option.value, [option.value.id]: this.previlege };
      }
    );
  }

  resetAll() {
    this.version = '';
    this.users = [];
    this.userGroups = [];
    this.excludedUsers = [];
    this.usersLeft = [];
    this.usersRight = [];
    this.groupsLeft = [];
    this.groupsRight = [];
    this.excludedUsersLeft = [];
    this.excludedUsersRight = [];
    this.selectedExcludedUsers = [];
    this.selectedUsers = [];
    this.selecteduserGroups = [];
    this.excludedUsersList = [];
  }

  getPipelinePrivilegedata(pipeline) {
    this.pipelineService.getUserPrivileges().subscribe(
      result => {
        if (result && result.userGroups) {
          this.users = result.userGroups.users;
          this.userGroups = result.userGroups.userGroupsList;
          this.pipelineService.getPrivilegeDetails(pipeline['pipelineId'].split('_')[1]).subscribe(result => {
            if (result && result.userprivilegeResp) {
              if (result.userprivilegeResp.selectedUsers && result.userprivilegeResp.selectedUsers.length > 0) {
                result.userprivilegeResp.selectedUsers.forEach(user => {
                  if (this.users.findIndex(usr => usr['id'] === parseInt(user)) !== -1) {
                    this.selectedUsers.push(this.users.find(usr => usr['id'] == parseInt(user)));
                    this.users.splice(this.users.findIndex(usr => usr['id'] === parseInt(user)), 1);
                  }
                })
              }
              if (result.userprivilegeResp.selectedGroups && result.userprivilegeResp.selectedGroups.length > 0) {
                result.userprivilegeResp.selectedGroups.forEach(group => {
                  if (this.userGroups.findIndex(grp => grp['id'] === parseInt(group)) !== -1) {
                    this.selecteduserGroups.push(this.userGroups.find(grp => grp['id'] == parseInt(group)));
                    this.userGroups.splice(this.userGroups.findIndex(grp => grp['id'] === parseInt(group)), 1);
                  }
                })
              }
              this.excludedUsersList = result.userprivilegeResp.excludedUsers;
              this.showLoader = false;
            }
          },
            error => {
              this.showLoader = false;
              this.snackBarService.open( this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', { type: 'error' });
            })
        }
      },
      error => {
        this.showLoader = false;
        this.snackBarService.open( this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`) , 'Try Again!', { type: 'error' });
      }
    )
  }

  getJobPrivilegedata(job) {
    this.jobService.getUserPrivileges().subscribe(
      result => {
        if (result && result.userGroups) {
          this.users = result.userGroups.users;
          this.userGroups = result.userGroups.userGroupsList;
          this.jobService.getJobPrivilegeDetails(job['jobId'].split('_')[1]).subscribe(result => {
            if (result && result.userprivilegeResp) {
              if (result.userprivilegeResp.selectedUsers && result.userprivilegeResp.selectedUsers.length > 0) {
                result.userprivilegeResp.selectedUsers.forEach(user => {
                  if (this.users.findIndex(usr => usr['id'] === parseInt(user)) !== -1) {
                    this.selectedUsers.push(this.users.find(usr => usr['id'] == parseInt(user)));
                    this.users.splice(this.users.findIndex(usr => usr['id'] === parseInt(user)), 1);
                  }
                })
              }
              if (result.userprivilegeResp.selectedGroups && result.userprivilegeResp.selectedGroups.length > 0) {
                result.userprivilegeResp.selectedGroups.forEach(group => {
                  if (this.userGroups.findIndex(grp => grp['id'] === parseInt(group)) !== -1) {
                    this.selecteduserGroups.push(this.userGroups.find(grp => grp['id'] == parseInt(group)));
                    this.userGroups.splice(this.userGroups.findIndex(grp => grp['id'] === parseInt(group)), 1);
                  }
                })
              }
              this.excludedUsersList = result.userprivilegeResp.excludedUsers;
              this.showLoader = false;
            }
          },
            error => {
              this.showLoader = false;
              const msg = error?.error?.Error || 'Oop\'s something went wrong'
              this.snackBarService.open(msg, 'Try Again!', { type: 'error' });
            })
        }
      },
      error => {
        this.showLoader = false;
        const msg = error?.error?.Error || 'Oop\'s something went wrong'
        this.snackBarService.open(msg, 'Try Again!', { type: 'error' });
        this.closeDrawer();
      }
    )
  }

  selectUser() {
    if (this.usersLeft) {
      this.usersLeft.forEach(user => {
        this.users.splice(this.users.indexOf(user), 1);
        this.selectedUsers.push(user);
      })
      this.usersLeft = [];
    }
  }

  selectAllUsers() {
    if (this.users.length > 0) {
      this.selectedUsers = this.selectedUsers.concat(this.users);
      this.users = [];
      this.usersLeft = [];
      this.usersRight = [];
    }
  }

  deselectUser() {
    if (this.usersRight) {
      this.usersRight.forEach(user => {
        this.selectedUsers.splice(this.selectedUsers.indexOf(user), 1);
        this.users.push(user);
      })
      this.usersRight = [];
    }
  }

  deselectAllUsers() {
    if (this.selectedUsers.length > 0) {
      this.users = this.users.concat(this.selectedUsers);
      this.selectedUsers = [];
      this.usersLeft = [];
      this.usersRight = [];
    }
  }

  selectGroup() {
    if (this.groupsLeft) {
      this.groupsLeft.forEach(grp => {
        this.userGroups.splice(this.userGroups.indexOf(grp), 1);
        this.selecteduserGroups.push(grp);
      })
      this.groupsLeft = [];
    }
  }

  selectAllGroups() {
    if (this.userGroups.length > 0) {
      this.selecteduserGroups = this.selecteduserGroups.concat(this.userGroups);
      this.userGroups = [];
      this.groupsLeft = [];
      this.groupsRight = [];
    }
  }

  deselectGroup() {
    if (this.groupsRight) {
      this.groupsRight.forEach(grp => {
        if (grp) {
          this.selecteduserGroups.splice(this.selecteduserGroups.indexOf(grp), 1);
          this.userGroups.push(grp);
        }
      })
      this.groupsRight = [];
    }
  }

  deselectAllGroups() {
    if (this.selecteduserGroups.length > 0) {
      this.userGroups = this.userGroups.concat(this.selecteduserGroups);
      this.selecteduserGroups = [];
      this.groupsLeft = [];
      this.groupsRight = [];
    }
  }

  excludeUser() {
    if (this.excludedUsersLeft) {
      this.excludedUsersLeft.forEach(user => {
        if (user) {
          this.excludedUsers.splice(this.excludedUsers.indexOf(user), 1);
          this.selectedExcludedUsers.push(user);
        }
      })
      this.excludedUsersLeft = [];
    }
  }

  excludeAllUsers() {
    if (this.excludedUsers.length > 0) {
      this.selectedExcludedUsers = this.selectedExcludedUsers.concat(this.excludedUsers);
      this.excludedUsers = [];
      this.excludedUsersLeft = [];
      this.excludedUsersRight = [];
    }
  }

  includeUser() {
    if (this.excludedUsersRight) {
      this.excludedUsersRight.forEach(usr => {
        if (usr) {
          this.selectedExcludedUsers.splice(this.selectedExcludedUsers.indexOf(usr), 1);
          this.excludedUsers.push(usr);
        }
      })
      this.excludedUsersRight = [];
    }
  }

  includeAllUsers() {
    if (this.selectedExcludedUsers.length > 0) {
      this.excludedUsers = this.excludedUsers.concat(this.selectedExcludedUsers);
      this.selectedExcludedUsers = [];
      this.excludedUsersLeft = [];
      this.excludedUsersRight = [];
    }
  }
  async savePrivileges(removePrivilege: number = 0, type: string = "save") {
    let data = [];
    let selectedUsers = [];
    let selectedGroups = [];
    let excludedUsers = [];
    let self = this
    // users
    if (self.Filteredusers2?.length > 0 || self.selectedItems["user"]?.length) {
      if (removePrivilege == 0) {
        self.selectedItems["user"]?.forEach((user1: any) => {
          const index = self.Filteredusers2.findIndex(
            (user2: any) => user1.id === user2.id
          );
          index !== -1
            ? self.Filteredusers2.splice(index, 1, user1)
            : self.Filteredusers2.push(user1);
        });
      }
      data["selectedUsers"] = JSON.stringify(
        self.Filteredusers2.map((ee: any) => {
          return {
            [ee.id]: ee[ee.id],
          };
        })
      );
      // }
    } else {
      data["selectedUsers"] = "[]";
    }

    // //userGroup
    if (self.FilteredUserGroup2?.length > 0 || self.selectedItems["userGroup"]?.length) {
      if (removePrivilege === 0) {
        self.selectedItems["userGroup"]?.forEach((group1: any) => {
          const index = self.FilteredUserGroup2.findIndex(
            (group2: any) => group1.id === group2.id
          );
          index !== -1
            ? self.FilteredUserGroup2.splice(index, 1, group1)
            : self.FilteredUserGroup2.push(group1);
        });
      }
      data["selectedGroups"] = JSON.stringify(
        self.FilteredUserGroup2.map((ee: any) => {
          return {
            [ee.id]: ee[ee.id],
          };
        })
      );
    } else {
      data["selectedGroups"] = "[]";
    }

    // //excludedUsers
    if (self.FilteredExcludeUserGroup2?.length > 0 || self.selectedItems["excludedUsers"]?.length) {
      if (removePrivilege === 0) {
        self.selectedItems["excludedUsers"]?.forEach((user1: any) => {
          const index = self.FilteredExcludeUserGroup2.findIndex(
            (group2: any) => user1.id === group2.id
          );
          index !== -1
            ? self.FilteredExcludeUserGroup2.splice(index, 1, user1)
            : self.FilteredExcludeUserGroup2.push(user1);
        });
      }
      data["excludedUsers"] = JSON.stringify(
        self.FilteredExcludeUserGroup2.map((ee: any) => {
          return ee.id;
        })
      );
    } else {
      data["excludedUsers"] = "[]";
    }

    // if (removePrivilege == 0) {
    //   self.selectedItems["user"]?.forEach((user1: any) => {
    //     const index = self.Filteredusers2.findIndex((user2: any) => user1.id === user2.id);
    //     index !== -1 ? self.Filteredusers2.splice(index, 1, user1) : self.Filteredusers2.push(user1);
    //   });
    // }
    // self.Filteredusers2?.forEach(usr => {
    //   if (usr && usr['id']) {
    //     selectedUsers.push(usr['id']);
    //   }
    // })
    // self.selectedItems['userGroup']?.forEach(grp => {
    //   if (grp && grp['id']) {
    //     selectedGroups.push(grp['id'])
    //   }
    // })
    // self.FilteredExcludeUserGroup2?.forEach(user => {
    //   if (user && user['id']) {
    //     excludedUsers.push(user['id'])
    //   }
    // })
    // data['selectedUsers'] = selectedUsers;
    // data['selectedGroups'] = selectedGroups;
    // data['excludedUsers'] = excludedUsers;
    if (self.data.type === 'Job') {
      data['pluginId'] = self.data.data['jobId'].split('_')[1];
      data['type'] = 15;
      self.saveJobPrivileges(data, removePrivilege, type);
    } else if (self.data.type === 'Pipeline') {
      data['pluginId'] = self.data.data['pipelineId'].split('_')[1];
      data['type'] = 6;
      self.savePipelinePrivileges(data, removePrivilege, type);
    }
  }

  savePipelinePrivileges(data, removePrivilege: number, type: string) {
    this.pipelineService.saveUserPrivileges(data).subscribe(
      result => {
        if (result) {
          if (!removePrivilege && type === "save") {
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.pipeline_privileges_have_been_updated`), '', { type: 'success' });
            this.previlege = { view: 1, edit: 0, execute: 0 };
            this.userAccess = this.userAccess.map((userAccess) =>
              userAccess.value === "view"
                ? { ...userAccess, selected: true }
                : { ...userAccess, selected: false }
            );
          }
          if (removePrivilege && type === "include") {
            this.snackBarService.open('User is included', '', { type: 'success' });
          }
          if (removePrivilege && type === "revoke") {
            const length = this.accessPrivileges
              .find(({ id }) => id === removePrivilege)
              ?.privileges.split(",")?.length;
            this.snackBarService.open('Privilege is Revoked', '', { type: 'success' });
          }
          this.GetUserPrivilegesDatas();
          ["user", "userGroup", "excludedUsers"].forEach((name) => {
            this.selectedItems[name] = [];
          });
          this.selectionLists.forEach((selectionList) => {
            selectionList.deselectAll();
          });
        }
      },
      error => {
        this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
          `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
        // this.closeDrawer();
      }
    )
  }

  saveJobPrivileges(data, removePrivilege: number, type: string) {
    this.jobService.saveUserPrivileges(data).subscribe(
      result => {
        if (result) {
          if (result) {
            if (!removePrivilege && type === "save") {
              this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
                `pipelineAllData.snackBar.pipeline_privileges_have_been_updated`), '', { type: 'success' });
              this.previlege = { view: 1, edit: 0, execute: 0 };
              this.userAccess = this.userAccess.map((userAccess) =>
                userAccess.value === "view"
                  ? { ...userAccess, selected: true }
                  : { ...userAccess, selected: false }
              );
            }
            if (removePrivilege && type === "include") {
              this.snackBarService.open('User is included', '', { type: 'success' });
            }
            if (removePrivilege && type === "revoke") {
              const length = this.accessPrivileges
                .find(({ id }) => id === removePrivilege)
                ?.privileges.split(",")?.length;
              this.snackBarService.open('Privilege is Revoked', '', { type: 'success' });
            }
            this.GetUserPrivilegesDatas();
            ["user", "userGroup", "excludedUsers"].forEach((name) => {
              this.selectedItems[name] = [];
            });
            this.selectionLists.forEach((selectionList) => {
              selectionList.deselectAll();
            });
          }
          this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
            `pipelineAllData.snackBar.job_privileges_have_been_updated`), '', { type: 'success' });
          // this.closeDrawer();
        }
      },
      error => {
        const msg = error?.error?.Error || 'Oop\'s something went wrong'
        this.snackBarService.open(msg, 'Try Again!', { type: 'error' });
        // this.closeDrawer();
      }
    )
  }

  onChange(event: MatTabChangeEvent) {
    if (event.index === 2) {
      let selectedGroups = [];
      this.FilteredExcludeUserGroup1 = [];
      this.selectedItems['userGroup']?.forEach(grp => {
        selectedGroups.push(grp['id'])
      })
      this.showLoader = true;
      if (this.data.type === 'Job') {
        this.jobService.getGroupUsers({ 'groupIds': selectedGroups }).subscribe(
          result => {
            if (result && result.userGroups) {
              this.excludedUsers = result.userGroups.assignedUsers;
              this.FilteredExcludeUserGroup1 = result.userGroups.assignedUsers;
              this.showLoader = false;
              if (this.excludedUsersList && this.excludedUsersList.length > 0) {
                this.selectedExcludedUsers = [];
                this.excludedUsersList.forEach(user => {
                  this.selectedExcludedUsers.push(this.excludedUsers.find(usr => usr['id'] == parseInt(user)));
                  this.excludedUsers.splice(this.excludedUsers.findIndex(usr => usr['id'] == parseInt(user)), 1);
                })
              }
            }
          },
          error => {
            this.showLoader = false;
            const msg = error?.error?.Error || 'Oop\'s something went wrong'
            this.snackBarService.open(msg, 'Try Again!', { type: 'error' });
          }
        )
      }
      else if (this.data.type === 'Pipeline') {
        this.pipelineService.getGroupUsers({ 'groupIds': selectedGroups }).subscribe(
          result => {
            if (result && result.userGroups) {
              this.excludedUsers = result.userGroups.assignedUsers;
              this.FilteredExcludeUserGroup1 = result.userGroups.assignedUsers;
              this.showLoader = false;
              if (this.excludedUsersList && this.excludedUsersList.length > 0) {
                this.selectedExcludedUsers = [];
                this.excludedUsersList.forEach(user => {
                  this.selectedExcludedUsers.push(this.excludedUsers.find(usr => usr['id'] == parseInt(user)));
                  this.excludedUsers.splice(this.excludedUsers.findIndex(usr => usr['id'] === parseInt(user)), 1);
                })
              }
            }
          },
          error => {
            this.showLoader = false;
            this.snackBarService.open(this.TranslatePipeService.BDBtranslateService(
              `pipelineAllData.snackBar.Oop_something_went_wrong`), 'Try Again!', { type: 'error' });
          }
        )
      }
    }
  }
}
