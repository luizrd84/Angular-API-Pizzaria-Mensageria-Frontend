import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PizzariaDashboardPedidos } from './pizzaria-dashboard-pedidos';

describe('PizzariaDashboardPedidos', () => {
  let component: PizzariaDashboardPedidos;
  let fixture: ComponentFixture<PizzariaDashboardPedidos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PizzariaDashboardPedidos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PizzariaDashboardPedidos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
