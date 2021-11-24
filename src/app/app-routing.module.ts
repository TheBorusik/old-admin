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
import {MerchantsComponent} from './_components/root/gateway/merchants/merchants.component';
import {TerminalsComponent} from './_components/root/gateway/terminals/terminals.component';
import {References} from './_components/root/references/references.component';
import {RateProcessorsComponent} from './_components/root/references/rate-processors/rate-processors.component';
import {FeeTypesComponent} from './_components/root/references/fee-types/fee-types.component';
import {ChannelTypesComponent} from './_components/root/references/channel-types/channel-types.component';
import {GateTypesComponent} from './_components/root/references/gate-types/gate-types.component';
import {OperationTypesComponent} from './_components/root/references/operation-types/operation-types.component';
import {PaymentSystemTypesComponent} from './_components/root/references/payment-system-types/payment-system-types.component';
import {PermissionsComponent} from './_components/root/system/permissions/permissions.component';
import {RolesComponent} from './_components/root/system/roles/roles.component';
import {AccountsComponent} from './_components/root/finance/accounts/accounts.component';
import {FraudComponent} from './_components/root/gateway/fraud/fraud.component';
import {GatewayComponent} from './_components/root/gateway/gateway.component';
import {ChargebacksComponent} from './_components/root/finance/chargebacks/chargebacks.component';
import {SupportComponent} from './_components/root/gateway/support/support.component';
import {SupportTicketComponent} from './_components/root/gateway/support/support-ticket/support-ticket.component';
import {CoursesComponent} from './_components/root/references/courses/courses.component';
import {CrudComponent} from './_components/root/crud/crud.component';
import {GenericEditorComponent} from './_components/root/crud/generic-editor/generic-editor.component';
import {UsersComponent} from './_components/root/system/users/users.component';
import {LimitsComponent} from './_components/root/finance/limits/limits.component';
import {TransactionsComponent} from './_components/root/gateway/transactions/transactions.component';
import {ShortMessageComponent} from './_components/root/gateway/short-message/short-message.component';
import {FeesComponent} from './_components/root/finance/fees/fees.component';
import {SchedulerComponent} from './_components/root/system/scheduler/scheduler.component';
import {MatchingComponent} from './_components/root/finance/mathcing/matching.component';
import {ErrorMappingComponent} from './_components/root/references/error-mapping/error-mapping.component';
import {ReportsComponent} from './_components/root/finance/reports/reports.component';
import {ProvidersComponent} from './_components/root/references/providers/providers.component';
import {AutoTesterComponent} from './_components/root/system/auto-tester/auto-tester.component';
import {DocumentsComponent} from './_components/root/finance/documents/documents.component';
import {PaymentRoutesComponent} from './_components/root/gateway/payment-routes/payment-routes.component';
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
            path: 'tester', component: AutoTesterComponent,
          },
          {
            path: 'scheduler', component: SchedulerComponent,
          },
          {
            path: 'users', component: UsersComponent,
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
        path: 'gateway', component: GatewayComponent,
        children: [
          {
            path: 'merchants', component: MerchantsComponent,
          },
          {
            path: 'transactions', component: TransactionsComponent,
          },
          {
            path: 'routes', component: PaymentRoutesComponent,
          },
          {
            path: 'fraud', component: FraudComponent,
          },
          {
            path: 'terminals', component: TerminalsComponent,
          },
          {
            path: 'support', component: SupportComponent,
            children: [
              {
                path: 'ticket/:id', component: SupportTicketComponent,
              }
            ]
          },
          {
            path: 'sms', component: ShortMessageComponent,
          },
        ]
      },
      {
        path: 'finance',
        children: [
          {
            path: 'accounts', component: AccountsComponent,
          },
          {
            path: 'documents', component: DocumentsComponent,
          },
          {
            path: 'fees', component: FeesComponent,
          },
          {
            path: 'limits', component: LimitsComponent,
          },
          {
            path: 'chargebacks', component: ChargebacksComponent,
          },
          {
            path: 'matching', component: MatchingComponent,
          },
          {
            path: 'reports', component: ReportsComponent,
          }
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
        path: 'references', component: References,
        children: [
          {
            path: 'courses', component: CoursesComponent,
          },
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
            path: 'providers', component: ProvidersComponent,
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
          {
            path: 'error-mapping', component: ErrorMappingComponent,
          }
        ]
      },
      {
        path: 'crud', component: CrudComponent,
        children: [
          {
            path: 'generic-editor', component: GenericEditorComponent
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
  imports: [RouterModule.forRoot(routes, {relativeLinkResolution: 'legacy'})],
  exports: [RouterModule]
})
export class AppRoutingModule {
}
