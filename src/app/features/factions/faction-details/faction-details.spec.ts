import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTestServices } from '../../../testing/test-providers';

import { FactionDetails } from './faction-details';

describe('FactionDetails', () => {
  let component: FactionDetails;
  let fixture: ComponentFixture<FactionDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FactionDetails],
      providers: [provideTestServices()],
    }).compileComponents();

    fixture = TestBed.createComponent(FactionDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
