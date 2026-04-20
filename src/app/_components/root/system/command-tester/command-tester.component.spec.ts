import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';

import {CommandTesterComponent} from './command-tester.component';
import {HttpClientTestingModule} from '@angular/common/http/testing';
import {RouterTestingModule} from '@angular/router/testing';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {Overlay} from '@angular/cdk/overlay';
import {MatSnackBar, MatSnackBarModule} from '@angular/material/snack-bar';
import {NotFoundComponent} from '../../../not-found/not-found.component';
import {WorkFlowMachineComponent} from '../../work-flow-machine/work-flow-machine.component';
import {ViewerComponent} from '../../work-flow-machine/viewer/viewer.component';
import {StageComponent} from '../../work-flow-machine/configurator/process/stage/stage.component';
import {AdaptersComponent} from '../adapters/adapters.component';
import {RootComponent} from '../../root.component';
import {ProcessInfoComponent} from '../../work-flow-machine/viewer/process-info/process-info.component';
import {ErrorsComponent} from '../errors/errors.component';
import {ErrorComponent} from '../../../error/error.component';
import {AuthComponent} from '../../../auth/auth.component';
import {WelcomeComponent} from '../../welcome/welcome.component';
import {ProcessComponent} from '../../work-flow-machine/configurator/process/process.component';
import {ConfiguratorComponent} from '../../work-flow-machine/configurator/configurator.component';
import {SystemComponent} from '../system.component';

describe('CommandTesterComponent', () => {
  let component: CommandTesterComponent;
  let fixture: ComponentFixture<CommandTesterComponent>;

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
      providers: [MatDialog, Overlay, MatSnackBar],
      declarations: [CommandTesterComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CommandTesterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
