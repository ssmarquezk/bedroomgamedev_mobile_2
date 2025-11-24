import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrearTutorialPage } from './crear-tutorial.page';

describe('CrearTutorialPage', () => {
  let component: CrearTutorialPage;
  let fixture: ComponentFixture<CrearTutorialPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CrearTutorialPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
