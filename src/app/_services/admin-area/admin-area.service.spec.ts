import {TestBed} from '@angular/core/testing';

import {AdminAreaService} from './admin-area.service';
import {HttpClientTestingModule} from '@angular/common/http/testing';
import {RouterTestingModule} from '@angular/router/testing';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {Overlay} from '@angular/cdk/overlay';
import {MatSnackBar, MatSnackBarModule} from '@angular/material/snack-bar';
import {NotFoundComponent} from '../../_components/not-found/not-found.component';
import {WorkFlowMachineComponent} from '../../_components/root/work-flow-machine/work-flow-machine.component';
import {ViewerComponent} from '../../_components/root/work-flow-machine/viewer/viewer.component';
import {StageComponent} from '../../_components/root/work-flow-machine/configurator/process/stage/stage.component';
import {AdaptersComponent} from '../../_components/root/system/adapters/adapters.component';
import {RootComponent} from '../../_components/root/root.component';
import {ProcessInfoComponent} from '../../_components/root/work-flow-machine/viewer/process-info/process-info.component';
import {ErrorsComponent} from '../../_components/root/system/errors/errors.component';
import {ErrorComponent} from '../../_components/error/error.component';
import {AuthComponent} from '../../_components/auth/auth.component';
import {WelcomeComponent} from '../../_components/root/welcome/welcome.component';
import {ProcessComponent} from '../../_components/root/work-flow-machine/configurator/process/process.component';
import {CommandTesterComponent} from '../../_components/root/system/command-tester/command-tester.component';
import {ConfiguratorComponent} from '../../_components/root/work-flow-machine/configurator/configurator.component';
import {SystemComponent} from '../../_components/root/system/system.component';

describe('AdminAreaService', () => {
  let service: AdminAreaService;

  beforeEach(() => {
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
      providers: [MatDialog, Overlay, MatSnackBar]
    });
    service = TestBed.inject(AdminAreaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
