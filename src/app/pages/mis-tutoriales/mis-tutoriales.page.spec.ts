import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MisTutorialesPage } from './mis-tutoriales.page';

describe('MisTutorialesPage', () => {
  let component: MisTutorialesPage;
  let fixture: ComponentFixture<MisTutorialesPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(MisTutorialesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
