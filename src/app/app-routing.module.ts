import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
// region Components import
import {AuthComponent} from './_components/auth/auth.component';
import {ErrorComponent} from './_components/error/error.component';
import {NotFoundComponent} from './_components/not-found/not-found.component';
import {RootComponent} from './_components/root/root.component';
import {WelcomeComponent} from './_components/root/welcome/welcome.component';
import {StageComponent} from './_components/root/work-flow-machine/configurator/process/stage/stage.component';
import {ConfiguratorComponent} from './_components/root/work-flow-machine/configurator/configurator.component';
import {ProcessComponent} from './_components/root/work-flow-machine/configurator/process/process.component';
import {ViewerComponent} from './_components/root/work-flow-machine/viewer/viewer.component';
import {ErrorsComponent} from './_components/root/system/errors/errors.component';
import {AdaptersComponent} from './_components/root/system/adapters/adapters.component';
import {ProcessInfoComponent} from './_components/root/work-flow-machine/viewer/process-info/process-info.component';
import {MerchantsComponent} from './_components/root/gateway/merchants/merchants.component';
import {TerminalsComponent} from './_components/root/gateway/terminals/terminals.component';
import {RateProcessorsComponent} from './_components/root/references/rate-processors/rate-processors.component';
import {FeeTypesComponent} from './_components/root/references/fee-types/fee-types.component';
import {ChannelTypesComponent} from './_components/root/references/channel-types/channel-types.component';
import {GateTypesComponent} from './_components/root/references/gate-types/gate-types.component';
import {OperationTypesComponent} from './_components/root/references/operation-types/operation-types.component';
import {
  PaymentSystemTypesComponent
} from './_components/root/references/payment-system-types/payment-system-types.component';
import {PermissionsComponent} from './_components/root/system/permissions/permissions.component';
import {RolesComponent} from './_components/root/system/roles/roles.component';
import {AccountsComponent} from './_components/root/finance/accounts/accounts.component';
import {FraudComponent} from './_components/root/gateway/fraud/fraud.component';
import {ChargebacksComponent} from './_components/root/finance/chargebacks/chargebacks.component';
import {SupportComponent} from './_components/root/gateway/support/support.component';
import {SupportTicketComponent} from './_components/root/gateway/support/support-ticket/support-ticket.component';
import {CoursesComponent} from './_components/root/references/courses/courses.component';
import {GenericEditorComponent} from './_components/root/crud/generic-editor/generic-editor.component';
import {UsersComponent} from './_components/root/system/users/users.component';
import {LimitsComponent} from './_components/root/finance/limits/limits.component';
import {TransactionsComponent} from './_components/root/gateway/transactions/transactions.component';
import {ShortMessageComponent} from './_components/root/gateway/short-message/short-message.component';
import {FeesComponent} from './_components/root/finance/fees/fees.component';
import {SchedulerComponent} from './_components/root/system/scheduler/scheduler.component';
import {MatchingComponent} from './_components/root/finance/mathcing/matching.component';
import {ErrorMappingComponent} from './_components/root/system/error-mapping/error-mapping.component';
import {ReportsComponent} from './_components/root/finance/reports/reports.component';
import {ProvidersComponent} from './_components/root/gateway/providers/providers.component';
import {AutoTesterComponent} from './_components/root/system/auto-tester/auto-tester.component';
import {DocumentsComponent} from './_components/root/finance/documents/documents.component';
import {PaymentRoutesComponent} from './_components/root/gateway/payment-routes/payment-routes.component';
import {HistoryComponent} from './_components/root/system/history/history.component';
import {
  PaymentMethodTypesComponent
} from './_components/root/references/payment-method-types/payment-method-types.component';
import {BillingComponent} from './_components/root/finance/billing/billing.component';
import {
  PaymentRoutesDetailComponent
} from './_components/root/gateway/payment-routes/payment-routes-detail/payment-routes-detail.component';
import {PaymentFormsComponent} from './_components/root/gateway/payment-forms/payment-forms.component';
import {PaymentLinksComponent} from './_components/root/gateway/payment-links/payment-links.component';
import {IndicatorsComponent} from './_components/root/system/indicators/indicators.component';
import {ReleasesComponent} from './_components/root/system/releases/releases.component';
import {LocalizationComponent} from './_components/root/references/localization/localization.component';
import {CatalogsComponent} from './_components/root/system/catalogs/catalogs.component';
import {TurnoversComponent} from './_components/root/finance/turnovers/turnovers.component';
import {FileBindingsComponent} from './_components/root/system/file-bindings/file-bindings.component';
import {EmailTemplatesComponent} from "./_components/root/gateway/email-templates/email-templates.component";
import {BinListComponent} from "./_components/root/system/bin-lists/bin-list.component";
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
        path: 'system',
        children: [
          {
            path: 'adapters', component: AdaptersComponent,
          },
          {
            path: 'catalogs', component: CatalogsComponent,
          },
          {
            path: 'errors', component: ErrorsComponent,
          },
          {
            path: 'tester', component: AutoTesterComponent,
          },
          {
            path: 'indicators', component: IndicatorsComponent,
          },
          {
            path: 'releases', component: ReleasesComponent,
          },
          {
            path: 'scheduler', component: SchedulerComponent,
          },
          {
            path: 'history', component: HistoryComponent,
          },
          {
            path: 'error_mapping', component: ErrorMappingComponent,
          },
          {
            path: 'file_bindings', component: FileBindingsComponent,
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
          {
            path: 'bin_list', component: BinListComponent,
          },
        ]
      },
      {
        path: 'gateway',
        children: [
          {
            path: 'merchants', component: MerchantsComponent,
          },
          {
            path: 'transactions', component: TransactionsComponent,
          },
          {
            path: 'payment_routes', component: PaymentRoutesComponent,
            children: [
              {
                path: 'detail/:id', component: PaymentRoutesDetailComponent,
              }
            ]
          },
          {
            path: 'payment_links', component: PaymentLinksComponent
          },
          {
            path: 'payment_forms', component: PaymentFormsComponent,
          },
          {
            path: 'fraud', component: FraudComponent,
          },
          {
            path: 'terminals', component: TerminalsComponent,
          },
          {
            path: 'providers', component: ProvidersComponent,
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
          {
            path: 'email_templates', component: EmailTemplatesComponent,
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
            path: 'turnovers', component: TurnoversComponent,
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
            path: 'billing', component: BillingComponent,
          },
          {
            path: 'reports', component: ReportsComponent,
          }
        ]
      },
      {
        path: 'wfm',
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
        path: 'references',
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
            path: 'gate-type', component: GateTypesComponent,
          },
          {
            path: 'operation-type', component: OperationTypesComponent,
          },
          {
            path: 'payment-system-type', component: PaymentSystemTypesComponent,
          },
          {
            path: 'payment-method-type', component: PaymentMethodTypesComponent,
          },
          {
            path: 'localization', component: LocalizationComponent,
          }
        ]
      },
      {
        path: 'crud',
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
  imports: [RouterModule.forRoot(routes, {})],
  exports: [RouterModule]
})
export class AppRoutingModule {
}
