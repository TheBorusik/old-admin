import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';

import {ErrorsComponent} from './errors.component';
import {RouterTestingModule} from '@angular/router/testing';
import {HttpClientTestingModule} from '@angular/common/http/testing';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {Overlay} from '@angular/cdk/overlay';
import {MatSnackBar, MatSnackBarModule} from '@angular/material/snack-bar';
import {AuthComponent} from '../../../auth/auth.component';
import {RootComponent} from '../../root.component';
import {WelcomeComponent} from '../../welcome/welcome.component';
import {WorkFlowMachineComponent} from '../../work-flow-machine/work-flow-machine.component';
import {ConfiguratorComponent} from '../../work-flow-machine/configurator/configurator.component';
import {ProcessComponent} from '../../work-flow-machine/configurator/process/process.component';
import {StageComponent} from '../../work-flow-machine/configurator/process/stage/stage.component';
import {ViewerComponent} from '../../work-flow-machine/viewer/viewer.component';
import {ProcessInfoComponent} from '../../work-flow-machine/viewer/process-info/process-info.component';
import {SystemComponent} from '../system.component';
import {AdaptersComponent} from '../adapters/adapters.component';
import {CommandTesterComponent} from '../command-tester/command-tester.component';
import {ErrorComponent} from '../../../error/error.component';
import {NotFoundComponent} from '../../../not-found/not-found.component';
import {MatTabsModule} from '@angular/material/tabs';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatSortModule} from '@angular/material/sort';
import {MatInputModule} from '@angular/material/input';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';

describe('ErrorsComponent', () => {
  let component: ErrorsComponent;
  let fixture: ComponentFixture<ErrorsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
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
                  path: 'viewer', component: ViewerComponent,
                  children: [
                    {
                      path: ':id', component: ProcessInfoComponent,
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
        MatTabsModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSortModule],
      providers: [MatDialog, Overlay, MatSnackBar],
      declarations: [ErrorsComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ErrorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
