import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PizzariaDashboardEstoque } from './pizzaria-dashboard-estoque';

describe('PizzariaDashboardEstoque', () => {
  let component: PizzariaDashboardEstoque;
  let fixture: ComponentFixture<PizzariaDashboardEstoque>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PizzariaDashboardEstoque]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PizzariaDashboardEstoque);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
