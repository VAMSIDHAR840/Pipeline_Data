import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClusterEventDataChannelComponent } from './cluster-event-data-channel.component';

describe('ClusterEventDataChannelComponent', () => {
  let component: ClusterEventDataChannelComponent;
  let fixture: ComponentFixture<ClusterEventDataChannelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClusterEventDataChannelComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClusterEventDataChannelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
