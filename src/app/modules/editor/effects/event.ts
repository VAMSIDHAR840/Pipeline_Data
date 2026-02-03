import { Injectable } from '@angular/core';
import { Actions, Effect, ofType } from '@ngrx/effects';
import * as eventActions from '../actions/event';
import { switchMap, map, catchError, flatMap } from 'rxjs/operators';
import { EventService } from '../../service/event.service';

@Injectable()
export class EventEffects {
    constructor(
        private eventService: EventService,
        private actions$: Actions
    ) { }

    @Effect() loadEvents$ = this.actions$.pipe(
        ofType(eventActions.LOAD),
        switchMap(action => this.eventService.getAllEvent(action['payload']).pipe(
            map(events => (new eventActions.LoadSuccess(events))))
        )
    );

    @Effect() addEvents$ = this.actions$.pipe(
        ofType(eventActions.ADD_EVENT),
        switchMap(action => this.eventService.createEvent(action['payload']).pipe(
            map(events => (new eventActions.AddEventSuccess(events))),
            catchError(err => [new eventActions.AddEventFail(err)])
        )
        )
    );

    @Effect() updateEvents$ = this.actions$.pipe(
        ofType(eventActions.UPDATE_EVENT),
        switchMap(action => this.eventService.updateEvent(action['payload']).pipe(
            map(events => (new eventActions.UpdateEventSuccess(events))),
            catchError(err => [new eventActions.UpdateEventFail(err)])
        )
        )
    );

    @Effect() deleteEvents$ = this.actions$.pipe(
        ofType(eventActions.REMOVE_EVENT),
        flatMap(action => this.eventService.deleteEvent(action['payload']).pipe(
            map(events => new eventActions.RemoveEventSuccess(events)),
            catchError(err => [new eventActions.RemoveEventFail(err)])
        )
        )
    );

    @Effect() flushEvent$ = this.actions$.pipe(
        ofType(eventActions.FLUSH_EVENT),
        flatMap(action => this.eventService.flushEvent(action['payload']).pipe(
            map(events => new eventActions.FlushEventSuccess(events)),
            catchError(err => [new eventActions.FlushEventFail(err)])
        )
        )
    );

    // @Effect() getSharedEvents$ = this.actions$.pipe(
    //     ofType(eventActions.GET_SHARED_EVENT),
    //     flatMap(action => this.eventService.getSharedEvent(action['payload']).pipe(
    //         map(events => new eventActions.GetSharedEventSuccess(events)))
    //     )
    // )
}
