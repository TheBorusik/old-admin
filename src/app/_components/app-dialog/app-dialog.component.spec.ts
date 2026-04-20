import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';

import {AppDialogComponent} from './app-dialog.component';
import {RouterTestingModule} from '@angular/router/testing';
import {HttpClientTestingModule} from '@angular/common/http/testing';
import {FormBuilder} from '@angular/forms';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {Overlay} from '@angular/cdk/overlay';
import {MatSnackBar, MatSnackBarModule} from '@angular/material/snack-bar';
import {AuthComponent} from '../auth/auth.component';
import {RootComponent} from '../root/root.component';
import {WelcomeComponent} from '../root/welcome/welcome.component';
import {WorkFlowMachineComponent} from '../root/work-flow-machine/work-flow-machine.component';
import {ConfiguratorComponent} from '../root/work-flow-machine/configurator/configurator.component';
import {NotFoundComponent} from '../not-found/not-found.component';
import {ViewerComponent} from '../root/work-flow-machine/viewer/viewer.component';
import {StageComponent} from '../root/work-flow-machine/configurator/process/stage/stage.component';
import {AdaptersComponent} from '../root/system/adapters/adapters.component';
import {ProcessComponent} from '../root/work-flow-machine/configurator/process/process.component';
import {CommandTesterComponent} from '../root/system/command-tester/command-tester.component';
import {ProcessInfoComponent} from '../root/work-flow-machine/viewer/process-info/process-info.component';
import {SystemComponent} from '../root/system/system.component';
import {ErrorsComponent} from '../root/system/errors/errors.component';
import {ErrorComponent} from '../error/error.component';

describe('AppDialogComponent', () => {
  let component: AppDialogComponent;
  let fixture: ComponentFixture<AppDialogComponent>;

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
      ]), HttpClientTestingModule, MatDialogModule, MatSnackBarModule],
      providers: [MatDialog, Overlay, MatSnackBar, FormBuilder],
      declarations: [AppDialogComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
