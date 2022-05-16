import {ComponentFixture, TestBed} from '@angular/core/testing';

import {ViewFilterComponent2} from './view-filter.component';
import {HttpClientTestingModule} from '@angular/common/http/testing';
import {RouterTestingModule} from '@angular/router/testing';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {MatSnackBar, MatSnackBarModule} from '@angular/material/snack-bar';
import {Overlay} from '@angular/cdk/overlay';
import {ViewerComponent2} from '../viewer.component';
import {FormBuilder} from '@angular/forms';
import {NotFoundComponent} from '../../../../not-found/not-found.component';
import {WorkFlowMachineComponent} from '../../work-flow-machine.component';
import {StageComponent} from '../../configurator/process/stage/stage.component';
import {AdaptersComponent} from '../../../system/adapters/adapters.component';
import {RootComponent} from '../../../root.component';
import {ProcessInfoComponent2} from '../process-info/process-info.component';
import {ErrorsComponent} from '../../../system/errors/errors.component';
import {ErrorComponent} from '../../../../error/error.component';
import {AuthComponent} from '../../../../auth/auth.component';
import {WelcomeComponent} from '../../../welcome/welcome.component';
import {ProcessComponent} from '../../configurator/process/process.component';
import {CommandTesterComponent} from '../../../system/command-tester/command-tester.component';
import {ConfiguratorComponent} from '../../configurator/configurator.component';
import {SystemComponent} from '../../../system/system.component';
import {MatTabsModule} from '@angular/material/tabs';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatBadgeModule} from '@angular/material/badge';
import {MatInputModule} from '@angular/material/input';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';

describe('ViewFilterComponent', () => {
  let component: ViewFilterComponent2;
  let fixture: ComponentFixture<ViewFilterComponent2>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([
        {
          path: '', component: AuthComponent
        },
        {
          path: 'home', component: RootComponent,
          children: [
            {
              path: '', component: WelcomeComponent
            },
            {
              path: 'wfm', component: WorkFlowMachineComponent,
              children: [
                {
                  path: 'configurator', component: ConfiguratorComponent,
                  children: [
                    {
                      path: ':id', component: ProcessComponent,
                      children: [
                        {
                          path: 'stage/:id', component: StageComponent
                        }
                      ]
                    }
                  ]
                },
                {
                  path: 'viewer', component: ViewerComponent2,
                  children: [
                    {
                      path: ':id', component: ProcessInfoComponent2,
                    }
                  ]
                }
              ]
            },
            {
              path: 'system', component: SystemComponent,
              children: [
                {
                  path: 'adapters', component: AdaptersComponent,
                },
                {
                  path: 'command_tester', component: CommandTesterComponent,
                },
                {
                  path: 'errors', component: ErrorsComponent,
                }
              ]
            }
          ]
        },
        {
          path: 'error', component: ErrorComponent
        },
        {
          path: '**', component: NotFoundComponent
        }
      ]), BrowserAnimationsModule,
        HttpClientTestingModule, MatDialogModule, MatSnackBarModule,
        MatTabsModule, MatFormFieldModule, MatIconModule, MatInputModule, MatBadgeModule],
      providers: [MatDialog, Overlay, MatSnackBar, ViewerComponent2, FormBuilder],
      declarations: [ViewFilterComponent2]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewFilterComponent2);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
