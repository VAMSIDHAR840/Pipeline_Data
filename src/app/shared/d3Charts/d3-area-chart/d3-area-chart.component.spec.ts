import { ComponentFixture, TestBed } from '@angular/core/testing';

import { D3AreaChartComponent } from './d3-area-chart.component';

describe('D3AreaChartComponent', () => {
  let component: D3AreaChartComponent;
  let fixture: ComponentFixture<D3AreaChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ D3AreaChartComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(D3AreaChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
