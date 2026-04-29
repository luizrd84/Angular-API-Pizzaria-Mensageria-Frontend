import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardDashboardPedidos } from './card-dashboard-pedidos';

describe('CardDashboardPedidos', () => {
  let component: CardDashboardPedidos;
  let fixture: ComponentFixture<CardDashboardPedidos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardDashboardPedidos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardDashboardPedidos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
