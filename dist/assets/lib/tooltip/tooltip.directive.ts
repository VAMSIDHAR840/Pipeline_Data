import { Directive, Input, ElementRef, HostListener, Renderer2, SimpleChanges } from '@angular/core';
import { TranslatePipeService } from '../../../app/core/services/translate-service/translate-pipe.service';

declare var tippy: any;

@Directive({
  selector: '[mattooltip1]'
})
export class TooltipDirective {

  @Input('mattooltip1')
  public content: string;

  @Input()
  public placement: 'top' | 'top-start' | 'top-end' | 'right' | 'right-start' | 'right-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'left-start' | 'left-end'
    | 'auto' | 'auto-start' | 'auto-end' = "bottom";

  public element: HTMLElement;
  private tooltipInstance: any;

  constructor(private el: ElementRef,private TranslatePipeService: TranslatePipeService) {
    this.element = el.nativeElement;
  }

  formatJson(json: any): string {
    if (json) {
      const formattedJson = Object.entries(json).map(([key, value]) => {
        if (key || value) {
          if(key === 'Status' || key === 'Completed At' || key ==='Stopped At' || key === 'Started At'){
            key = key === 'Status' ? this.TranslatePipeService.BDBtranslateService('pipelineAllData.toolTip.status') :
                  key === 'Completed At'? this.TranslatePipeService.BDBtranslateService('pipelineAllData.toolTip.completed_At') :
                  key === 'Stopped At'? this.TranslatePipeService.BDBtranslateService('pipelineAllData.toolTip.stopped_At') :
                  key === 'Started At'? this.TranslatePipeService.BDBtranslateService('pipelineAllData.toolTip.started_At') : ''
          }
          return `<div style="display: flex; justify-content: space-between;column-gap: .25rem;"><strong>${key }:</strong> <div> ${value ? value : '-'}</div></div>`;
        } else {
          return ''
        }
      }).join('');
      if (formattedJson) {
        return `<div style="text-align: left; white-space: pre;">${formattedJson}</div>`;
      }
    } else {
      return ''
    }
  }

  ngOnChanges() {
    if (this.tooltipInstance) {
      this.tooltipInstance.destroy();
    }
    if (typeof this.content === 'object') {
      this.content = this.content === "Monitor" ? this.TranslatePipeService.BDBtranslateService('pipelineAllData.label.monitor') 
      : this.content === "View" ? this.TranslatePipeService.BDBtranslateService('pipelineAllData.PipelineOverviewComponent.view') : this.content
      this.content = this.formatJson(this.content);
    }
    if (this.content) {
      this.tooltipInstance = tippy(this.element, {
        content: this.content,
        placement: this.placement,
        allowHTML: true
      });
    }
  }

}
