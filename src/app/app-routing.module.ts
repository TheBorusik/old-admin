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
import {AdaptersComponent} from './_components/root/system/adapters/adapters.component';
import {SystemComponent} from './_components/root/system/system.component';
import {ProcessInfoComponent} from './_components/root/work-flow-machine/viewer/process-info/process-info.component';
import {MerchantsComponent} from './_components/root/system/merchants/merchants.component';
import {UsersComponent} from './_components/root/system/users/users.component';
import {OperatorsComponent} from './_components/root/system/operators/operators.component';
import {TerminalsComponent} from './_components/root/system/terminals/terminals.component';
import {RateFactoryComponent} from './_components/root/rate-factory/rate-factory.component';
import {RateProcessorsComponent} from './_components/root/rate-factory/rate-processors/rate-processors.component';
import {FeeTypesComponent} from './_components/root/rate-factory/fee-types/fee-types.component';
import {ChannelTypesComponent} from './_components/root/rate-factory/channel-types/channel-types.component';
import {GateTypesComponent} from './_components/root/rate-factory/gate-types/gate-types.component';
import {OperationTypesComponent} from './_components/root/rate-factory/operation-types/operation-types.component';
import {PaymentSystemTypesComponent} from './_components/root/rate-factory/payment-system-types/payment-system-types.component';
import {MerchantDetailComponent} from './_components/root/system/merchants/merchant-detail/merchant-detail.component';
import {UserSettingsComponent} from './_components/root/system/merchants/merchant-detail/user-settings/user-settings.component';
import {SettingRatesComponent} from './_components/root/system/merchants/merchant-detail/user-settings/setting-rates/setting-rates.component';
import {PermissionsComponent} from './_components/root/system/permissions/permissions.component';
import {RolesComponent} from './_components/root/system/roles/roles.component';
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
        path: 'system', component: SystemComponent,
        children: [
          {
            path: 'adapters', component: AdaptersComponent,
          },
          {
            path: 'errors', component: ErrorsComponent,
          },
          {
            path: 'merchants', component: MerchantsComponent,
            // children: [
            //   {
            //     path: ':id', component: MerchantDetailComponent,
            //     children: [
            //       {
            //         path: 'users/:id', component: UserSettingsComponent,
            //         children: [{
            //           path: 'settings/:id', component: SettingRatesComponent
            //         }]
            //       }
            //     ]
            //   }
            // ]
          },
          {
            path: 'users', component: UsersComponent,
          },
          {
            path: 'operators', component: OperatorsComponent,
          },
          {
            path: 'terminals', component: TerminalsComponent,
          },
          {
            path: 'permissions', component: PermissionsComponent,
          },
          {
            path: 'roles', component: RolesComponent,
          },
        ]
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
        path: 'rate-factory', component: RateFactoryComponent,
        children: [
          {
            path: 'processors', component: RateProcessorsComponent,
          },
          {
            path: 'fee-type', component: FeeTypesComponent,
          },
          {
            path: 'channel-type', component: ChannelTypesComponent,
          },
          {
            path: 'gate-type', component: GateTypesComponent,
          },
          {
            path: 'operation-type', component: OperationTypesComponent,
          },
          {
            path: 'payment-system-type', component: PaymentSystemTypesComponent,
          },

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
  imports: [RouterModule.forRoot(routes, {relativeLinkResolution: 'legacy'})],
  exports: [RouterModule]
})
export class AppRoutingModule {
}
