import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';
import { NavigationEnd, Router, Event } from '@angular/router';
import { filter } from 'rxjs/operators';

interface ISnackbar {
    duration?: number;
    type?: string;
    verticalPosition?: MatSnackBarVerticalPosition;
    horizontalPosition?: MatSnackBarHorizontalPosition;
}

interface IPanelClass {
    success: Array<string>;
    error: Array<string>;
    warning: Array<string>;
}

@Injectable()
export class SnackBarService {
    static panelClass: IPanelClass = {
        success: ['dp-toast-success'],
        error: ['dp-toast-error'],
        warning: ['dp-toast-warning']
    };

    private toastConfig: MatSnackBarConfig = {
        duration: 2000,
        panelClass: ['snackbar-panel-class'],
        verticalPosition: 'top',
        horizontalPosition: 'center'
    };

    constructor(private snackBar: MatSnackBar, private router: Router) {
        this.detectRouterChanges();
    }

    private detectRouterChanges() {
        this.router.events
            .pipe(
                filter((event: Event): event is NavigationEnd => event instanceof NavigationEnd)
            )
            .subscribe((event: NavigationEnd) => {
                this.snackBar.dismiss()
            });
    }

    open(message: string, action: string, config?: ISnackbar) {
        if (config) {
            const type = config.type || '';
            if (type && SnackBarService.panelClass.hasOwnProperty(type)) {
                this.toastConfig.panelClass = SnackBarService.panelClass[type];
            }
            if (type === 'error') {
                delete this.toastConfig.duration;
                action = 'x';
            } else {
                this.toastConfig.duration = 2000
            }
            this.toastConfig.verticalPosition = config.verticalPosition || 'top';
            this.toastConfig.horizontalPosition = config.horizontalPosition || 'center';
        }
        const snackBarRef = this.snackBar.open(message, action, this.toastConfig);
        snackBarRef.onAction().subscribe(() => {
            snackBarRef.dismiss();
        });
    }


    close() {
        this.snackBar.dismiss();
    }
}
