import { NgModule, Optional, SkipSelf } from '@angular/core';
import { HttpRequestService } from './http/request.service';
import { SnackBarService } from './helper/snack-bar.service';
import { HelperService } from './helper/helper.service';

@NgModule({
    imports: [],
    exports: [],
    declarations: [],
    providers: [
        HttpRequestService,
        SnackBarService,
        HelperService
    ]
})
export class CoreModule {
    constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
        if (parentModule) {
            throw new Error('CoreModule is already loaded. Import it in the AppModule only');
        }
    }

    static forRoot() {
        return {
            ngModule: CoreModule,
            providers: []
        };
    }
}
