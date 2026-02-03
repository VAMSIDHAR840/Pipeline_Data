import {
  Component,
  Input,
  OnInit,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  AfterViewInit,
} from "@angular/core";

interface IComponent {
  name: string;
  icon: string;
  version: string; //container image version
  failoverEvent: string; // either event name or NA
  driver?: string;
  host?: string;
}

@Component({
  selector: "app-job-hover-component",
  templateUrl: "./job-hover-component.component.html",
  styleUrls: ["./job-hover-component.component.css"],
})
export class HoverTask implements OnInit, OnChanges, AfterViewInit {
  @Input("hoverTask") hoverTask: any;
  @Output("close") closeHoverDiv = new EventEmitter();
  @Output("clearTimeout") clearTimeout = new EventEmitter();

  taskId: string = "";
  isMouseEntered = null;

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes.hoverTask.firstChange) {
      const taskDetailDiv = document.getElementsByClassName("task-detail")[0];
      taskDetailDiv.classList.remove("animation-fade-in");
      this.ngOnInit();
    }
  }

  ngOnInit(): void {
    this.taskId = this.hoverTask.type.UiId;
    this.setStyle();

    const taskDetailDiv = document.getElementsByClassName(
      "task-detail"
    )[0] as HTMLElement | null;
    taskDetailDiv.addEventListener("mouseenter", () => {
      if (!this.isMouseEntered) {
        this.clearTimeout.emit();
        this.isMouseEntered = true;
      }
    });
    taskDetailDiv.addEventListener("mouseleave", () => {
      if (this.isMouseEntered) {
        this.closeHoverDiv.emit();
        this.isMouseEntered = false;
      }
    });
  }

  ngAfterViewInit(): void {
    this.setStyle();
  }

  setStyle() {
    const onHoverTaskDiv = document
      .getElementsByClassName(this.taskId)[0]
      .getBoundingClientRect();
    const taskDetailDiv = document.getElementsByClassName(
      "task-detail"
    )[0] as HTMLElement | null;
    const taskDetailDivDimension = taskDetailDiv.getBoundingClientRect();

    const jobEditorContainer = document
      .getElementById("dp-editor-container")
      .getBoundingClientRect();

    const paddingArea = 22;

    taskDetailDiv.style.left = `${onHoverTaskDiv.x}px`;
    taskDetailDiv.style.setProperty(
      "--arrowLeft",
      `${onHoverTaskDiv.width / 2 - 7.5}px`
    );

    // Set top or bottom style
    const topValue =
      onHoverTaskDiv.top - taskDetailDivDimension.height - paddingArea;
    const bottomValue =
      onHoverTaskDiv.bottom + taskDetailDivDimension.height + paddingArea;
    if (bottomValue < jobEditorContainer.bottom + paddingArea) {
      taskDetailDiv.style.top = `${onHoverTaskDiv.bottom + paddingArea}px`;
      taskDetailDiv.classList.add("animation-fade-in-bottom");
      taskDetailDiv.classList.remove("animation-fade-in-top");
      taskDetailDiv.style.setProperty("--border-bottom", "18px solid #FFF");
      taskDetailDiv.style.setProperty("--border-top", "none");
      taskDetailDiv.style.setProperty("--arrowTop", "-18px");
    } else {
      taskDetailDiv.style.setProperty("--border-bottom", "none");
      taskDetailDiv.style.setProperty("--border-top", "18px solid #FFF");
      taskDetailDiv.style.top = `${topValue}px`;
      taskDetailDiv.classList.add("animation-fade-in-top");
      taskDetailDiv.classList.remove("animation-fade-in-bottom");
      taskDetailDiv.style.setProperty(
        "--arrowTop",
        `${taskDetailDivDimension.height}px`
      );
    }

    // Set left or right positions
    const leftValue =
      onHoverTaskDiv.x +
      onHoverTaskDiv.width / 2 -
      taskDetailDivDimension.width / 2;
    if (leftValue < jobEditorContainer.left + paddingArea) {
      taskDetailDiv.style.left = `${jobEditorContainer.left + paddingArea}px`;
      taskDetailDiv.style.setProperty("--arrowLeft", "25px");
    } else {
      const rightValue =
        onHoverTaskDiv.x +
        onHoverTaskDiv.width / 2 +
        taskDetailDivDimension.width / 2;
      if (rightValue > jobEditorContainer.right - paddingArea) {
        taskDetailDiv.style.left = `${
          jobEditorContainer.right - paddingArea - taskDetailDivDimension.width
        }px`;
        taskDetailDiv.style.setProperty(
          "--arrowLeft",
          `${taskDetailDivDimension.width - 25 * 2}px`
        );
      } else {
        taskDetailDiv.style.left = `${leftValue}px`;
        taskDetailDiv.style.setProperty(
          "--arrowLeft",
          `${taskDetailDivDimension.width / 2 - 9}px`
        );
      }
    }
  }
}
