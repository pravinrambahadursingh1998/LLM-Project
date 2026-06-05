import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeListing } from './employee-listing';

describe('EmployeeListing', () => {
  let component: EmployeeListing;
  let fixture: ComponentFixture<EmployeeListing>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeListing]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeListing);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
