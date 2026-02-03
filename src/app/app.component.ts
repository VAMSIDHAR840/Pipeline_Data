import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { environment } from '../environments/environment';
import { NavigationEnd, Router } from '@angular/router';
import { data } from './shared/Json/sideNav';
import { Subscription, filter, map } from 'rxjs';
import { CreatePopupComponent } from './shared/create-popup/create-popup.component';
import { MatDialog } from '@angular/material/dialog';
import { CompActionService } from './shared/service/comp-action.service';
import { SearchBarComponent } from './shared/components/search-bar/search-bar.component';
import { Base64Service } from './shared/service/base64.service';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  isDevMode: boolean = true;
  isSidenavOpen: boolean = false;
  tourComponent: boolean = false;
  sideNavList = data;
  contentMargin: number = 62;
  selectedNav: any = data.find(nav => nav.id === 'home');
  selectedNavData: boolean = true
  navigatorLan: string = ''
  isArabic: boolean = navigator.language === 'ar';
  filteredResults: any[] = [];

  @ViewChild(SearchBarComponent) SearchBarComponent: SearchBarComponent
  routerEventsSubscription: Subscription;
  constructor(private dialog: MatDialog,
    private router: Router,
    private compActionService: CompActionService,
    private base64service: Base64Service) {
    if (environment.production && window.location.hostname !== 'localhost') {
      this.isDevMode = false;
    }
    const cp = localStorage.getItem("currentPage") || sessionStorage.getItem("currentPage");
    if (cp && cp !== router.url) {
      router.navigateByUrl(cp);
      localStorage.removeItem("currentPage")
    }
    // let brand_config = {
    //   "appTitle": "BDB: Decision Platform",
    //   "copyright": "Copyright © 2015-2025 BDB (BizViz Technologies Pvt Ltd)",
    //   "appShortName": "BDB",
    //   "releaseDate": "2020-02-13T09:58:33.528Z",
    //   "appVersion": "10.0",
    //   "welcomeMessage": {
    //     "h1": "Welcome",
    //     "h2": "to BDB Decision platform",
    //     "list": [
    //       "Big Data Pipeline Framework",
    //       "Dashboard Designer",
    //       "ETL (Self-Service Data Preparation)",
    //       "Predictive and Prescriptive Workbench",
    //       "Self-Service BI (Business Story)",
    //       "Social Media Browser",
    //       "Sentiment Analysis",
    //       "Survey",
    //       "Forms"
    //     ]
    //   },
    //   "welcomeContents": [
    //     {
    //       "url": "https://partnerhealthscorecard.com/video/intro.mp4",
    //       "type": "video",
    //       "alt": "Introductory Video",
    //       "enable": false
    //     },
    //     {
    //       "url": "shared/brand/images/about/Design_1.png",
    //       "type": "png",
    //       "alt": "Next Gen Data Visualization and Mobility",
    //       "enable": true
    //     },
    //     {
    //       "url": "shared/brand/images/about/Design_2.png",
    //       "type": "png",
    //       "alt": "Serverless Big Data Pipeline Lambda Architecture",
    //       "enable": true
    //     },
    //     {
    //       "url": "shared/brand/images/about/Design_3.png",
    //       "type": "png",
    //       "alt": "Data Simulation",
    //       "enable": true
    //     }
    //   ],
    //   "logoDescription": "Decision Platform",
    //   "authTypeOptions": [
    //     {
    //       "label": "Enterprise",
    //       "value": "ep"
    //     },
    //     {
    //       "label": "Windows AD",
    //       "value": "ad"
    //     },
    //     {
    //       "label": "CA PPM",
    //       "value": "ca"
    //     },
    //     {
    //       "label": "AWS Cognito",
    //       "value": "awscognito"
    //     }
    //   ],
    //   "helpLink": "http://bdbizviz.com/docs.html",
    //   "help": {
    //     "docs": "//bdb.ai/docs",
    //     "bdn": "",
    //     "video": "//youtube.com/channel/UCULLlZStpxxRrkolUdf1I1g",
    //     "legal": "//bdb.ai/privacy-policy"
    //   },
    //   "dashboardLoaderMessage": "<span>Please wait !</span> <br> <span class=bvz-loader-bdb-text>BDB</span> <span> dashboard is loading</span>",
    //   "dashboardLoaderOverlayBackground": "#2dc3e8",
    //   "dashboardLoaderOverlayAlpa": "0.2",
    //   "enableHomeIcons": {
    //     "apps": true,
    //     "notification": true,
    //     "help": true,
    //     "profile": true,
    //     "dataSearch": true
    //   },
    //   "enablePredictiveIcons": {
    //     "help": false
    //   },
    //   "enableDesignerIcons": {
    //     "Help": true
    //   },
    //   "catalogDisclaimer": {
    //     "message": "The Data Catalogue is presently provided as a Beta service. Service reliability, accuracy and performance may be compromised. We welcome your feedback at",
    //     "link": "support@bdb.ai"
    //   }
    // }
    // window.parent['app_brand_cfg'] = brand_config
  }

  @HostListener('window:click', ['$event'])
  onFocus(event: any): void {
    window.parent.document.body.click();
  }

  selectNav(nav) {
    this.SearchBarComponent?.reset()
    nav?.id === 'create' ? this.openCreatePopup() : ''
  }

  handleSearch(searchValue: string): any {
    this.compActionService.getGlobalSearch(searchValue).subscribe({
      next: (value) => {
        this.filteredResults = value.data;
      }
    })
  }

  selectedNavItem(event: any) {
    let appRootPath = window.parent['appRootPath'] || window['appRootPath'];
    let names = ["Pipelines", "Jobs", "Overview", "Trash", "Clusters"]
    if (event?.subItems?.length) {
      return;
    }
    if (names.includes(event.name) && event.route === 'datapipeline/index.html') {
      this.router.navigateByUrl(event?.subRoute);
      return
    }
    else if (event?.name == "Designer") {
      window.open(`${window.parent["appRootPath"]}${event.route}`, '_blank');
      return;
    }
    else if (event?.name == "Forms") {
      window.open(`${window.parent["appRootPath"]}${event.route}`, '_blank');
      return;
    }
    else if (event?.name == "Survey") {
      window.open(`${window.parent["appRootPath"]}${event.route}`, '_blank');
      return;
    }
    else {
      parent.window.location.href = `${appRootPath}${event.route}`;
    }
  }

  pipelineSignOut() {
    this.compActionService.logout().subscribe(
      (data) => {
        this.afterLogout();
      },
      (err) => {
        this.afterLogout();
      }
    );
  }
  afterLogout(): void {
    let appRootPath = window.parent['appRootPath'] || window['appRootPath'];
    let route = 'signin';
    if (sessionStorage.getItem('bvz_authInfo') && JSON.parse(sessionStorage.getItem('bvz_authInfo')).user.lite === true) {
      route = 'lite-preview';
    }
    let ssoURL = sessionStorage.getItem('sso_login_url')
    localStorage.clear();
    sessionStorage.clear();
    sessionStorage.setItem("sso_login_url", ssoURL);
    parent.window.location.href = `${appRootPath}home/#/${route}`;
  }


  closeTour() {
    this.isSidenavOpen = false;
    this.contentMargin = 62
    this.tourComponent = false;
    const activeNavItem = document.querySelectorAll('.sidenav-navList mat-list-item')[0] as HTMLElement;
    activeNavItem.classList.add('active-link')
  }

  takeATour() {
    this.isSidenavOpen = true;
    this.contentMargin = 170
    this.tourComponent = true;
    const activeNavItem = document.querySelectorAll('.sidenav-navList mat-list-item')[0] as HTMLElement;
    activeNavItem.classList.remove('active-link')
  }

  openCreatePopup() {
    if (this.navigatorLan !== 'ar') {
      this.dialog.open(CreatePopupComponent, {
        height: 'calc(100vh - 40px)',
        width: '30rem',
        position: { right: '0', top: '0' },
        panelClass: ["animate__animated", "animate__slideInRight", 'drawer-wrapper']
      })
    } else {
      this.dialog.open(CreatePopupComponent, {
        height: 'calc(100vh - 40px)',
        width: '30rem',
        position: { left: '0', top: '0' },
        panelClass: ["animate__animated", "animate__slideInLeft", 'drawer-wrapper']
      })
    }
  }

  getFirstPath(): string {
    sessionStorage.setItem('currentPage', this.router.url);
    const currentUrl = this.router.url;
    const firstPath = currentUrl.split('/')[1];
    return firstPath;
  }

  applyFilter(event) {
    this.compActionService.setSearch(event)
  }

  buttonAction(action) {
    if (this.selectedNav) {
      const actionType = {
        action,
        nav: this.selectedNav
      }
      this.compActionService.setData(actionType);
    }
  }

  ngOnInit() {
    let authDetails = JSON.parse(window.sessionStorage.getItem('bvz_authInfo'))
    const workSpaceData = this.base64service.getWorkspace(authDetails);
    if (workSpaceData) {
      let workSpaceDataValue = workSpaceData?.split('_')
      window.sessionStorage.setItem('bvz_workspace', workSpaceDataValue[0] ? workSpaceDataValue[0] : null);
      window.sessionStorage.setItem('workspace', workSpaceDataValue[1]);
    } else {
      window.sessionStorage.setItem('bvz_workspace', "0");
      window.sessionStorage.setItem('workspace', "Default");
    }
    this.navigatorLan = navigator.language
    this.routerEventsSubscription = this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        map(() => this.getFirstPath())
      )
      .subscribe(firstPath => {
        this.selectedNav = this.sideNavList.find(nav => firstPath.includes(nav.id));
        if (this.selectedNav) {
          this.selectedNavData = true
        } else {
          this.selectedNav = firstPath
          this.selectedNavData = false
        }
        this.updateSelectedNav()
      });
    this.compActionService.btnAction.subscribe((data: any) => {
      if (data) {
        this.selectedNav.buttons.map(btn => {
          btn.disabled = (!data.isDisable && btn.action === data.button)
          btn.class = btn.disabled ? 'editor-btns editor-btn-disable' : btn.class;
        });
      }
    });
    this.compActionService.resetSearch.subscribe((data: boolean) => {
      if (data) {
        // this.SearchBarComponent.reset();
      }
    });
  }

  updateSelectedNav() {
    if (this.selectedNav?.id === 'component') {
      this.selectedNav.buttons.map(btn => btn.hidden = false);
      const idx = this.selectedNav.buttons.findIndex(btn => this.router.url.includes(btn.action));
      if (idx > -1) {
        this.selectedNav.buttons[idx].hidden = true;
      }
      this.setHeaders();
    }
  }

  setHeaders() {
    this.selectedNav.hideSearch = false;
    const paths = [
      { key: 'list', value: 'List Components' },
      { key: 'create', value: 'Create Component' },
      { key: 'view', value: 'View Component' },
      { key: 'edit', value: 'Edit Component' }
    ];
    const header = paths.find(path => this.router.url.includes(path.key))
    this.selectedNav.hideSearch = header.key === 'list' ? false : true;
    this.selectedNav.header = header.value;
  }



  navItems = [
    { name: 'Create', icon: 'create', route: '/create', subItems: [] },
    { name: 'Home', pKey: 1, icon: 'home', route: '/home', subItems: [] },
    {
      name: 'Data search',
      icon: 'data_search',
      route: '/data-search',
      subItems: [],
    },
    {
      name: 'Data center',
      pKey: 10002, icon: 'data_center',
      route: '/data-center',
      subItems: [
        {
          name: 'My connectors',
          icon: 'connector',
          route: '/data-center/connectors',
        },
        {
          name: 'Data Quality',
          icon: 'data_quality',
          route: '/data-center/quality',
        },
        {
          pKey: 100110,
          name: 'Data Preparation',
          icon: 'data_prep',
          route: '/data-center/preparation',
        },
        {
          name: 'Widgets',
          icon: 'widgets',
          route: '/data-center/widgets',
        },
        {
          name: 'Feature Store',
          icon: 'feature_store',
          route: '/data-center/widgets',
        },
      ],
    },
    {
      name: 'Data Engineering',
      icon: 'data_engineering',
      route: '/data-engineering',
      subItems: [
        {
          name: 'Pipeline',
          pKey: 10075, icon: 'data_pipeline',
          route: '/data-center/avadsv',
        },
        { name: 'Jobs', pKey: 10075, icon: 'jobs', route: '/data-center/kjb' },
        { name: 'Data Science Lab', pKey: 1100113, icon: 'ds_lab', route: '/data-center/cai' },
      ],
    },
    { name: 'Reports', pKey: 2, icon: 'reports', route: '/reports', subItems: [] },
    {
      name: 'Designer',
      pKey: 10008, icon: 'designer',
      route: '/designer',
      subItems: [],
    },
    {
      name: 'Others',
      icon: 'others',
      route: '/others',
      subItems: [
        { name: 'Survey', pKey: 10013, icon: 'servey', route: '/data-center/adsf' },
        { name: 'Forms', pKey: 10195, icon: 'forms', route: '/data-center/asdf' },
      ],
    },
    { name: 'Support', icon: 'support', route: '/support', subItems: [] },
  ];



}
