import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';

import {ViewerComponent} from './viewer.component';
import {HttpClientTestingModule} from '@angular/common/http/testing';
import {RouterTestingModule} from '@angular/router/testing';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {Overlay} from '@angular/cdk/overlay';
import {MatSnackBar, MatSnackBarModule} from '@angular/material/snack-bar';
import {FormBuilder} from '@angular/forms';
import {NotFoundComponent} from '../../../not-found/not-found.component';
import {WorkFlowMachineComponent} from '../work-flow-machine.component';
import {StageComponent} from '../configurator/process/stage/stage.component';
import {AdaptersComponent} from '../../system/adapters/adapters.component';
import {RootComponent} from '../../root.component';
import {ProcessInfoComponent} from './process-info/process-info.component';
import {ErrorsComponent} from '../../system/errors/errors.component';
import {ErrorComponent} from '../../../error/error.component';
import {AuthComponent} from '../../../auth/auth.component';
import {WelcomeComponent} from '../../welcome/welcome.component';
import {ProcessComponent} from '../configurator/process/process.component';
import {CommandTesterComponent} from '../../system/command-tester/command-tester.component';
import {ConfiguratorComponent} from '../configurator/configurator.component';
import {SystemComponent} from '../../system/system.component';
import {MatTabsModule} from '@angular/material/tabs';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatSortModule} from '@angular/material/sort';
import {MatInputModule} from '@angular/material/input';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';

describe('ViewerComponent', () => {
  let component: ViewerComponent;
  let fixture: ComponentFixture<ViewerComponent>;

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
        MatTabsModule, MatFormFieldModule, MatInputModule, MatIconModule, MatSortModule],
      providers: [MatDialog, Overlay, MatSnackBar, FormBuilder],
      declarations: [ViewerComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
