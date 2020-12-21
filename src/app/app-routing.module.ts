import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
// region Components import
import {AuthComponent} from './_components/auth/auth.component';
import {ErrorComponent} from './_components/error/error.component';
import {NotFoundComponent} from './_components/not-found/not-found.component';
import {RootComponent} from './_components/root/root.component';
import {WelcomeComponent} from './_components/root/welcome/welcome.component';
import {StageComponent} from './_components/root/work-flow-machine/configurator/process/stage/stage.component';
import {WorkFlowMachineComponent} from './_components/root/work-flow-machine/work-flow-machine.component';
import {ConfiguratorComponent} from './_components/root/work-flow-machine/configurator/configurator.component';
import {ProcessComponent} from './_components/root/work-flow-machine/configurator/process/process.component';
import {ViewerComponent} from './_components/root/work-flow-machine/viewer/viewer.component';
import {ErrorsComponent} from './_components/root/system/errors/errors.component';
import {CommandTesterComponent} from './_components/root/system/command-tester/command-tester.component';
import {AdaptersComponent} from './_components/root/system/adapters/adapters.component';
import {SystemComponent} from './_components/root/system/system.component';
import {ProcessInfoComponent} from './_components/root/work-flow-machine/viewer/process-info/process-info.component';
import {MerchantsComponent} from './_components/root/system/merchants/merchants.component';
// endregion

const routes: Routes = [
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
            path: 'merchants', component: MerchantsComponent,
          },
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
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { relativeLinkResolution: 'legacy' })],
  exports: [RouterModule]
})
export class AppRoutingModule {
}
