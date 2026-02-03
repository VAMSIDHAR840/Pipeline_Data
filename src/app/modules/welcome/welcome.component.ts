import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { MatDialog } from "@angular/material/dialog";
import { CreatePopupComponent } from "../../shared/create-popup/create-popup.component";
import { data } from '../../shared/Json/sideNav';
import { RecentVisitedService } from "../service/recent-visited.service";
@Component({
  selector: "app-welcome",
  templateUrl: "./welcome.component.html",
  styleUrls: ["./welcome.component.scss"],
})
export class WelcomeComponent implements OnInit {
  screenheight: string;
  loader: boolean = false;
  navigatorLan: string = ''
  dataPipeline = {
    video: "assets/images/welcomepage/pipeline_video2.mp4",
    title: "Welcome to Data Pipeline",
    desc: "A data pipeline architecture is mainly applied to improve the targeted functionality of data in business intelligence or analytics software. Business organizations can gain meaningful data insights into real-time trends and information as data pipelines deliver data in chunks, through suitable formats, designed for specified organizational needs.",
  };
  cards = [
    {
      img: "./assets/images/welcomepage/Custom_Component_Support.svg",
      title: "Custom Component Support",
      desc: "Create Custom Component according to respective business requirements and list them in the Pipeline workflow editor",
    },
    {
      img: "./assets/images/welcomepage/Extensive_Scripting_Support.svg",
      title: "Extensive Scripting Support",
      desc: "The user can use customized scripts to fetch, manipulate, and write data using the Pipeline environment",
    },
    {
      img: "./assets/images/welcomepage/Simple_drag_drop_UI.svg",
      title: "Simple Drag and Drop UI",
      desc: "Drag any component from the Component Pallet and drop to the Pipeline workflow canvas to create a pipeline workflow in minutes",
    },
    {
      img: "./assets/images/welcomepage/ML_Workbench_Support.svg",
      title: "ML Workbench Support",
      desc: "Avail ML models ingested from the Data Science Workbench use them into your Pipeline workflows",
    },
    {
      img: "./assets/images/welcomepage/kafka.svg",
      title: "Kafka",
      desc: "Pipeline supports streaming (real-time) and batch mode and has over 50+ components to achieve and automate your desired workflow",
    },
    {
      img: "./assets/images/welcomepage/Serverless_Orchestration.svg",
      title: "Serverless Orchestration",
      desc: "Component deployment, scaling, and pipeline management is done through Kubernetes to coordinate multiple Lambda functions into flexible pipeline workflows",
    },
    {
      img: "./assets/images/welcomepage/Centralized_Logging.svg",
      title: "Centralized Logging and Monitoring Mechanism",
      desc: "Users can write logs to various locations such as ex. HDFS, S3, Elastic Search, and monitor the process of the running pipeline through a centralized mechanism",
    },
    {
      img: "./assets/images/welcomepage/data prep into pipeline.svg",
      title: "Data-prep Integration",
      desc: "Use the ingested Data Prep Steps from the Data-Preparation module directly into the data pipeline workflows",
    },
    {
      img: "./assets/images/welcomepage/Job.svg",
      title: "Jobs",
      desc: `Spark jobs are tasks that leverage the Spark framework for extracting, transforming, and loading data, typically used for large-scale data processing like analytics and machine learning.`
    },
  ];

  tourComponent: boolean = false;
  recentVisited: any[] = []

  constructor(
    private router: Router,
    private recentVisitedService: RecentVisitedService,
    private dialog: MatDialog
  ) { }

  getIconName(item) {
    const type = item.referencedId.split('_')
    return type[0] === 'dp' ? 'pipeline' : 'job';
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

  getRecentVisited() {
    this.loader = true;
    this.recentVisitedService.getrecentVisited().subscribe(result => {
      if (result.success) {
        this.recentVisited = result.data;
        for (let item of this.recentVisited) {
          item.type = this.getIconName(item);
        }
        this.recentVisited = this.recentVisited.sort((a, b): number => {
          return new Date(b['timeOfVisit']).getTime() - new Date(a['timeOfVisit']).getTime();
        });
      }
      this.loader = false;
    }, err => {
      this.loader = false;
    })
  }

  ngOnInit() {
    this.navigatorLan = navigator.language
    this.screenheight = window.screen.height - 190 + "px";
    this.getRecentVisited();
  }

  navigatePipelineJob(item) {
    const type = this.getIconName(item);
    if (type) {
      this.router.navigateByUrl(`/${type === 'job' ? 'job-editor' : 'editor'}?id=${item.referencedId}`);
    }
  }

}
