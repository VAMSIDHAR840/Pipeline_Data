import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from "@angular/core";

@Component({
  selector: "app-name-initial-component",
  templateUrl: "./name-initial.component.html",
  styleUrls: ["./name-initial.component.css"],
})
export class NameInitialComponent implements OnChanges , OnInit {
  @Input("user") userName: any;
  charSum: number = 0;
  navigatorLan:string=''

  constructor() { }

  ngOnInit(): void {
    this.navigatorLan = navigator.language
  }

  ngOnChanges(changes: SimpleChanges): void { 
  }

  getFullName() {
    // const name = this.user?.fullName;
    if (this.userName) {
      const arr = this.userName.split(" ");
      for (let i = 0; i < arr.length; i++) {
        arr[i] = arr[i].slice(0, 1).toUpperCase() + arr[i].slice(1);
      }
      return arr.join(" ");
    }
    return "User not found";
  }

  getInitialName() {
    const nameArr = this.userName?.split(" ");
    let name = "";
    this.charSum = 0;
    if (nameArr) {
      for (let n of nameArr) {
        if (!isNaN(n.charCodeAt(0))) {
          this.charSum += n.charCodeAt(0);
        }
        if (name.length < 2) {
          name += n.slice(0, 1);
        } else {
          break;
        }
      }
    }
    if (this.charSum === 0) {
      this.charSum = NaN;
    }
    return name;
  }
}
