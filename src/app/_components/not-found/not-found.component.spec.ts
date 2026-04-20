import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';

import {NotFoundComponent} from './not-found.component';
import {RouterTestingModule} from '@angular/router/testing';
import {HttpClientTestingModule} from '@angular/common/http/testing';
import {WorkFlowMachineComponent} from '../root/work-flow-machine/work-flow-machine.component';
import {ViewerComponent} from '../root/work-flow-machine/viewer/viewer.component';
import {StageComponent} from '../root/work-flow-machine/configurator/process/stage/stage.component';
import {AdaptersComponent} from '../root/system/adapters/adapters.component';
import {RootComponent} from '../root/root.component';
import {ProcessInfoComponent} from '../root/work-flow-machine/viewer/process-info/process-info.component';
import {ErrorsComponent} from '../root/system/errors/errors.component';
import {ErrorComponent} from '../error/error.component';
import {AuthComponent} from '../auth/auth.component';
import {WelcomeComponent} from '../root/welcome/welcome.component';
import {ProcessComponent} from '../root/work-flow-machine/configurator/process/process.component';
import {CommandTesterComponent} from '../root/system/command-tester/command-tester.component';
import {ConfiguratorComponent} from '../root/work-flow-machine/configurator/configurator.component';
import {SystemComponent} from '../root/system/system.component';

describe('NotFoundComponent', () => {
  let component: NotFoundComponent;
  let fixture: ComponentFixture<NotFoundComponent>;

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
      ]), HttpClientTestingModule],
      declarations: [NotFoundComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NotFoundComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
