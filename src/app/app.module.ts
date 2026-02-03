import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import { APP_INITIALIZER, NgModule } from "@angular/core";
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { TagInputModule } from 'ngx-chips';
import { MaterialModule } from './material.module';
import { AppComponent } from './app.component';
import { CoreModule } from './core/core.module';
import { AppRoutes } from './app.routing';
import { EditorModule } from './modules/editor/workflow-editor/editor.module';
import { HeaderComponent } from './header/header.component';
import { PipelineService } from './modules/service/pipeline.service';
import { SchedulerService } from './modules/service/scheduler.service';
import { HttpInterceptorService } from './core/http/http-interceptor.service';
import { ComponentConfigurationService } from './modules/service/component-configuration.service';
import { AppDialogComponent } from './modules/settings/modal-dialog/dialog';
import { SharedModule } from '../app/shared/shared.module';
import { MetricChartDialogComponent } from './modules/monitoring/metric-chart-dialog/metric-chart-dialog.component';
import { BdcWalkModule } from 'bdc-walkthrough';
import { JobsService } from './modules/service/jobs.service';
import { JobWorkflowService } from './modules/service/job-workflow.service';
import { TaskMetaGeneratorService } from './modules/editor/job-editor/task-meta-generator/task-meta-generator.service';
import { TaskMetaFormService } from './modules/editor/job-editor/task-meta-generator/task-meta-form.service';
import { JobBaseInfoService } from './modules/service/job-base-info.service';
import { TrashService } from './modules/service/trash.service';
import { ChartDialogComponent } from './modules/monitoring/chartDialog/chart-dialog.component';
import { TourComponent } from "./modules/Tour/tour.component";
import { JobTrigggerComponent } from "./modules/job-triggger/job-triggger.component";
import { ComponentLibraryModule } from "component-library";
import { TranslateServiceService } from "./core/services/translate-service/translate-service.service";
import { chatReducer } from "./modules/jobs/NgRx/chat-data/chat.reducer";
import { messageReducer } from "./modules/jobs/NgRx/chat-message/message.reducer";
export function setupTranslateFactory(service: TranslateServiceService): Function {
    const langArr = ["en-US", "fr-FR", "ar", "es", "fr"];
    let locale =
        (navigator.languages && navigator.languages[0]) ||
        navigator.language ||
        navigator["userLanguage"] ||
        "en-US";
    if (langArr.indexOf(locale) == -1) {
        locale = "en-US";
    }
    let bodyTag = document.querySelector("body");
    locale === "ar" ? (bodyTag.dir = "rtl") : (bodyTag.dir = "ltr");
    return async () => await service.use(locale);
}

@NgModule({
    imports: [
        BrowserAnimationsModule,
        HttpClientModule,
        FormsModule,
        ReactiveFormsModule,
        MaterialModule,
        CoreModule.forRoot(),
        AppRoutes,
        SharedModule,
        RouterModule,
        EditorModule,
        BdcWalkModule,
        TagInputModule,
        StoreModule.forRoot({ 'chat': chatReducer , 'message' : messageReducer }),
        EffectsModule.forRoot([]),
        ComponentLibraryModule
    ],
    declarations: [
        AppComponent,
        HeaderComponent,
        AppDialogComponent,
        ChartDialogComponent,
        MetricChartDialogComponent,
        TourComponent,
        JobTrigggerComponent
    ],
    providers: [
        PipelineService,
        JobsService,
        JobWorkflowService,
        JobBaseInfoService,
        TaskMetaFormService,
        TaskMetaGeneratorService,
        SchedulerService,
        TrashService,
        ComponentConfigurationService,
        {
            provide: HTTP_INTERCEPTORS,
            useClass: HttpInterceptorService,
            multi: true
        },
        TranslateServiceService,
        {
            provide: APP_INITIALIZER,
            useFactory: setupTranslateFactory,
            deps: [TranslateServiceService],
            multi: true,
        }
    ],
    bootstrap: [AppComponent]
})
export class AppModule { }
