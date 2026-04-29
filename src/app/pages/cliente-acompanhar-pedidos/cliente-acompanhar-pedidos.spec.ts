import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClienteAcompanharPedidos } from './cliente-acompanhar-pedidos';

describe('ClienteAcompanharPedidos', () => {
  let component: ClienteAcompanharPedidos;
  let fixture: ComponentFixture<ClienteAcompanharPedidos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClienteAcompanharPedidos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClienteAcompanharPedidos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
