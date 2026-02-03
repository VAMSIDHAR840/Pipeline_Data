import { trigger, state, style, transition, animate, AnimationTriggerMetadata } from '@angular/animations';

export const panelState = trigger('panelState', [
    state('inactive', style({ height: '0', opacity: '0', overflow: 'hidden' })),
    state('active', style({ height: '*', opacity: '1', overflow: 'hidden' })),
    transition('inactive => active', [
        animate('300ms ease-out', style({ height: '*', opacity: '1', overflow: 'hidden' })),
    ]),
    transition('active => inactive', [
        animate('100ms ease-in', style({ height: '0', opacity: '0', overflow: 'hidden' })),
    ]),
])

export function createDrawerAnimation(direction: 'LtoR' | 'RtoL'): AnimationTriggerMetadata {
    // let translateX 
    // const isArabic = navigator.language
    //  if(isArabic === 'ar'){
    //     translateX = direction === 'LtoR' ? '100%' : '-100%';
    //  }else{
    //     translateX = direction === 'LtoR' ? '-100%' : '100%';
    //  }

    const isArabic = navigator.language === 'ar';
    const translateX = direction === 'LtoR'
        ? (isArabic ? '100%' : '-100%')
        : (isArabic ? '-100%' : '100%');

    return trigger(`${direction}DrawerAnimation`, [
        state('open', style({ transform: `translateX(0)` })),
        state('closed', style({ transform: `translateX(${translateX})` })),
        transition('open <=> closed', [animate('0.15s ease-in-out')]),
    ]);
}

export const LtoRDrawerAnimation = createDrawerAnimation('LtoR');
export const RtoLDrawerAnimation = createDrawerAnimation('RtoL');

export function buttonExpantion(name: string, openWidth: string, closeWidth): AnimationTriggerMetadata {
    return trigger(name, [
        state('open', style({ width: openWidth })),
        state('closed', style({ width: closeWidth })),
        transition('open => closed, closed => open', [animate('0.15s ease-in-out')]),
    ]);
}
export const jobBtnExpantion = buttonExpantion('jobBtnExpantion', 'auto', '25.8rem');
export const drawerAnimation = buttonExpantion('drawerAnimation', 'auto', '25.8rem');