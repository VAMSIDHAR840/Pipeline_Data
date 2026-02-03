import { Component, OnInit, Output, EventEmitter } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
@Component({
  selector: "app-tour-component",
  templateUrl: "./tour.component.html",
  styleUrls: ["./tour.component.css"],
})
export class TourComponent implements OnInit {
  navItemList: any = [];
  activeIndex: number = 0;
  navigatorLan: any

  activeTourItem = {
    title: "",
    desc: "",
  };

  tourItemData = {
    home: {
      icon: "home",
      title: "pipelineAllData.Tour.tourItemData.home.title",
      desc: "pipelineAllData.Tour.tourItemData.home.desc",
    },
    dashboard: {
      icon: "dashboard",
      title: "pipelineAllData.Tour.tourItemData.dashboard.title",
      desc: "pipelineAllData.Tour.tourItemData.dashboard.desc",
    },
    pipelines: {
      icon: "list",
      title: "pipelineAllData.Tour.tourItemData.pipelines.title",
      desc: "pipelineAllData.Tour.tourItemData.pipelines.desc",
    },
    create: {
      icon: "add",
      title: "pipelineAllData.Tour.tourItemData.create.title",
      desc: "pipelineAllData.Tour.tourItemData.create.desc",
    },
    jobs: {
      icon: "library_books",
      title: "pipelineAllData.Tour.tourItemData.jobs.title",
      desc: "pipelineAllData.Tour.tourItemData.jobs.desc",
    },
    scheduler: {
      icon: "schedule",
      title: "pipelineAllData.Tour.tourItemData.scheduler.title",
      desc: "pipelineAllData.Tour.tourItemData.scheduler.desc",
    },
    cannelClusterEvents: {
      img: "assets/images/welcomepage/kafka_blue.svg",
      title: "pipelineAllData.Tour.tourItemData.cannelClusterEvents.title",
      desc: 'pipelineAllData.Tour.tourItemData.cannelClusterEvents.desc'
    },
    trash: {
      icon: "delete",
      title: "pipelineAllData.Tour.tourItemData.trash.title",
      desc: "pipelineAllData.Tour.tourItemData.trash.desc",
    },
    settings: {
      icon: "settings",
      title: "pipelineAllData.Tour.tourItemData.settings.title",
      desc: "pipelineAllData.Tour.tourItemData.settings.desc"
    },
  };

  tourStarted: boolean = false;

  @Output("onClose") onClose: EventEmitter<any> = new EventEmitter();

  constructor() { }

  setTourItemPosition(navItem) {
    const navItemDimension = navItem.getBoundingClientRect();
    const backdrop = document.querySelector(
      ".active-tour-item-backdrop"
    ) as HTMLElement;
    backdrop.style.width = navItemDimension.width + "px";
    backdrop.style.height = navItemDimension.height + "px";
    backdrop.style.top = navItemDimension.top + "px";
    backdrop.style.left = navItemDimension.left + "px";

    const PADDING = 20;

    const content = document.querySelector(
      ".active-tour-item-content"
    ) as HTMLElement;
    const contentDimension = content.getBoundingClientRect();
    content.style.top = navItemDimension.top - PADDING + "px";
    if (this.navigatorLan === 'ar') {
      content.style.right = navItemDimension.right - 1360 + "px"
    } else {
      content.style.left =
        navItemDimension.left + navItemDimension.width + PADDING + "px";
    }
    if (navItemDimension.top + contentDimension.height > window.innerHeight) {
      content.style.bottom = PADDING + "px";
      content.style.top = 'auto';
    }

    this.activeTourItem = this.tourItemData[navItem.id];
  }

  ngOnInit(): void {
    this.navItemList = document.querySelectorAll(
      ".sidenav-navList mat-list-item"
    );
    this.navigatorLan = navigator.language
  }

  startTour() {
    this.tourStarted = true;
    setTimeout(() => {
      this.setTourItemPosition(this.navItemList[0]);
    }, 0);
  }

  tourItemTravel(value) {
    this.activeIndex += value;
    this.setTourItemPosition(this.navItemList[this.activeIndex]);
  }

  closeTour() {
    this.onClose.emit();
  }
}
