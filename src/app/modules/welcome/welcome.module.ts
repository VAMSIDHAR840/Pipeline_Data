import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Routes, RouterModule } from "@angular/router";
import { WelcomeComponent } from "./welcome.component";
import { MaterialModule } from "../../material.module";
import { SharedModule } from "../../shared/shared.module";

const routes: Routes = [
  {
    path: "",
    component: WelcomeComponent,
  },
];

@NgModule({
  imports: [CommonModule ,MaterialModule ,SharedModule, RouterModule.forChild(routes)],
  declarations: [WelcomeComponent],
  exports: []
})
export class WelcomeModule { }
