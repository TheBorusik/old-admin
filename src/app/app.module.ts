import {BrowserModule} from '@angular/platform-browser';
import {NgModule} from '@angular/core';

import {AppRoutingModule} from './app-routing.module';
import {AppComponent} from './app.component';
import {AuthComponent} from './_components/auth/auth.component';
import {NotFoundComponent} from './_components/not-found/not-found.component';
import {ErrorComponent} from './_components/error/error.component';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import {MatToolbarModule} from '@angular/material/toolbar';
import {MatIconModule} from '@angular/material/icon';
import {MatSidenavModule} from '@angular/material/sidenav';
import {MatInputModule} from '@angular/material/input';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import {HttpClientModule} from '@angular/common/http';
import {RootComponent} from './_components/root/root.component';
import {WelcomeComponent} from './_components/root/welcome/welcome.component';
import {MatTabsModule} from '@angular/material/tabs';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatChipsModule} from '@angular/material/chips';
import {MatTableModule} from '@angular/material/table';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {MatMenuModule} from '@angular/material/menu';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatTooltipModule} from '@angular/material/tooltip';
import {MatDialogModule} from '@angular/material/dialog';
import {MatSnackBarModule} from '@angular/material/snack-bar';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {DragDropModule} from '@angular/cdk/drag-drop';
import {MatSelectModule} from '@angular/material/select';
import {AppDialogComponent} from './_components/app-dialog/app-dialog.component';
import {MatCardModule} from '@angular/material/card';
import {StageComponent} from './_components/root/work-flow-machine/configurator/process/stage/stage.component';
import {SystemComponent} from './_components/root/system/system.component';
import {WorkFlowMachineComponent} from './_components/root/work-flow-machine/work-flow-machine.component';
import {ConfiguratorComponent} from './_components/root/work-flow-machine/configurator/configurator.component';
import {ViewerComponent} from './_components/root/work-flow-machine/viewer/viewer.component';
import {ProcessComponent} from './_components/root/work-flow-machine/configurator/process/process.component';
import {AdaptersComponent} from './_components/root/system/adapters/adapters.component';
import {CommandTesterComponent} from './_components/root/system/command-tester/command-tester.component';
import {ErrorsComponent} from './_components/root/system/errors/errors.component';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {ProcessInfoComponent} from './_components/root/work-flow-machine/viewer/process-info/process-info.component';
import {MatBadgeModule} from '@angular/material/badge';
import {ViewFilterComponent} from './_components/root/work-flow-machine/viewer/view-filter/view-filter.component';
import {MatRadioModule} from '@angular/material/radio';
import {MatTreeModule} from '@angular/material/tree';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MAT_DATE_LOCALE, MatNativeDateModule, MatRippleModule} from '@angular/material/core';
import {MonacoEditorModule} from '@materia-ui/ngx-monaco-editor';
import {MerchantsComponent} from './_components/root/gateway/merchants/merchants.component';
import {UsersComponent} from './_components/root/system/users/users.component';
import {OperatorsComponent} from './_components/root/system/operators/operators.component';
import {TerminalsComponent} from './_components/root/gateway/terminals/terminals.component';
import {References} from './_components/root/references/references.component';
import {ChannelTypesComponent} from './_components/root/references/channel-types/channel-types.component';
import {FeeTypesComponent} from './_components/root/references/fee-types/fee-types.component';
import {GateTypesComponent} from './_components/root/references/gate-types/gate-types.component';
import {OperationTypesComponent} from './_components/root/references/operation-types/operation-types.component';
import {
  PaymentSystemTypesComponent
} from './_components/root/references/payment-system-types/payment-system-types.component';
import {RateConfigureComponent} from './_components/root/references/rate-configure/rate-configure.component';
import {RateProcessorsComponent} from './_components/root/references/rate-processors/rate-processors.component';
import {PermissionsComponent} from './_components/root/system/permissions/permissions.component';
import {RolesComponent} from './_components/root/system/roles/roles.component';
import {AccountsComponent} from './_components/root/finance/accounts/accounts.component';
import {FraudComponent} from './_components/root/gateway/fraud/fraud.component';
import {ChargebacksComponent} from './_components/root/finance/chargebacks/chargebacks.component';
import {DragAndDropDirective} from './_directives/drag-and-drop.directive';
import {SupportComponent} from './_components/root/gateway/support/support.component';
import {SupportTicketComponent} from './_components/root/gateway/support/support-ticket/support-ticket.component';
import {CoursesComponent} from './_components/root/references/courses/courses.component';
import {GenericEditorComponent} from './_components/root/crud/generic-editor/generic-editor.component';
import {CrudComponent} from './_components/root/crud/crud.component';
import {
  JsonEditorDialogComponent
} from './_components/root/crud/generic-editor/add-update-delete-dialog/json-editor-dialog/json-editor-dialog.component';
import {
  AddUpdateDeleteDialogComponent
} from './_components/root/crud/generic-editor/add-update-delete-dialog/add-update-delete-dialog.component';
import {MatDividerModule} from '@angular/material/divider';
import {MatStepperModule} from '@angular/material/stepper';
import {LimitsComponent} from './_components/root/finance/limits/limits.component';
import {TransactionsComponent} from './_components/root/gateway/transactions/transactions.component';
import {CallbackPipe} from './pipes/CallBack';
import {ShortMessageComponent} from './_components/root/gateway/short-message/short-message.component';
import {FeesComponent} from './_components/root/finance/fees/fees.component';
import {AddUpdateDialogComponent} from './_components/root/finance/fees/add-update-dialog/add-update-dialog.component';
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
  AddFeeGroupDialogComponent
} from './_components/root/finance/fees/add-feegroup-dialog/add-fee-group-dialog.component';
import {MatListModule} from '@angular/material/list';
import {
  PaymentRoutesDetailComponent
} from './_components/root/gateway/payment-routes/payment-routes-detail/payment-routes-detail.component';
import {CloneFeeDialogComponent} from './_components/root/finance/fees/clone-fee-dialog/clone-fee-dialog.component';
import {
  PaymentMethodTypesComponent
} from './_components/root/references/payment-method-types/payment-method-types.component';
import {BillingComponent} from './_components/root/finance/billing/billing.component';
import {
  GateTransactionsComponent
} from './_components/root/gateway/transactions/gate-transactions/gate-transactions.component';
import {PaymentFormsComponent} from './_components/root/gateway/payment-forms/payment-forms.component';
import {PaymentLinksComponent} from './_components/root/gateway/payment-links/payment-links.component';
import {IndicatorsComponent} from './_components/root/system/indicators/indicators.component';
import {MatProgressBarModule} from '@angular/material/progress-bar';
import {LocalizationComponent} from './_components/root/references/localization/localization.component';
import {CatalogsComponent} from './_components/root/system/catalogs/catalogs.component';
import {
  AddCatalogContentDialogComponent
} from './_components/root/system/catalogs/add-catalog-content-dialog/add-catalog-content-dialog.component';
import {TurnoversComponent} from './_components/root/finance/turnovers/turnovers.component';
import {
  LocalizationExportDialogComponent
} from './_components/root/references/localization/localization-export-dialog/localization-export-dialog.component';
import {
  LocalizationImportDialogComponent
} from './_components/root/references/localization/localization-import-dialog/localization-import-dialog.component';
import {FileBindingsComponent} from './_components/root/system/file-bindings/file-bindings.component';
import {ReleasesComponent} from './_components/root/system/releases/releases.component';
import {
  AddScriptDialogComponent
} from './_components/root/system/releases/add-script-dialog/add-script-dialog.component';
import {
  AddSystemDialogComponent
} from './_components/root/system/releases/add-system-dialog/add-system-dialog.component';
import {PushDialogComponent} from './_components/root/system/releases/push-dialog/push-dialog.component';
import {EmailTemplatesComponent} from "./_components/root/gateway/email-templates/email-templates.component";
import { AddRepositoryDialogComponent } from './_components/root/system/releases/add-system-dialog/add-repository-dialog/add-repository-dialog.component';
import { AddRestartDialogComponent } from './_components/root/system/releases/add-restart-dialog/add-restart-dialog.component';
import { JoinReleasesDialogComponent } from './_components/root/system/releases/join-releases-dialog/join-releases-dialog.component';
import { AggregateReleasesDialogComponent } from './_components/root/system/releases/aggregate-releases-dialog/aggregate-releases-dialog.component';
import {BinListComponent} from "./_components/root/system/bin-lists/bin-list.component";
import {SearchPipe} from "./pipes/search.pipe";
import { SelectStageTypeDialogComponent } from './_components/root/work-flow-machine/configurator/process/select-stage-type-dialog/select-stage-type-dialog.component';
import { EditModelDialogComponent } from './_components/root/work-flow-machine/configurator/process/edit-model-dialog/edit-model-dialog.component';
import { EditClassDialogComponent } from './_components/root/work-flow-machine/configurator/process/edit-class-dialog/edit-class-dialog.component';
import { FullCodeEditDialogComponent } from './_components/root/work-flow-machine/configurator/process/full-code-edit-dialog/full-code-edit-dialog.component';
import { CommitDialogComponent } from './_components/root/work-flow-machine/configurator/process/commit-dialog/commit-dialog.component';
import { EditGlobalModelsDialogComponent } from './_components/root/work-flow-machine/configurator/process/edit-global-models-dialog/edit-global-models-dialog.component';
import { AddGlobalModelDialogComponent } from './_components/root/work-flow-machine/configurator/process/edit-global-models-dialog/add-global-model-dialog/add-global-model-dialog.component';
import { EditApiDialogComponent } from './_components/root/work-flow-machine/configurator/process/edit-api-dialog/edit-api-dialog.component';

@NgModule({
  declarations: [
    AppComponent,
    DragAndDropDirective,
    AuthComponent,
    NotFoundComponent,
    ErrorComponent,
    RootComponent,
    WelcomeComponent,
    AppDialogComponent,
    SystemComponent,
    WorkFlowMachineComponent,
    ConfiguratorComponent,
    ViewerComponent,
    ProcessComponent,
    StageComponent,
    AdaptersComponent,
    CommandTesterComponent,
    ErrorsComponent,
    ProcessInfoComponent,
    ViewFilterComponent,
    MerchantsComponent,
    UsersComponent,
    OperatorsComponent,
    TerminalsComponent,
    References,
    ChannelTypesComponent,
    FeeTypesComponent,
    GateTypesComponent,
    OperationTypesComponent,
    PaymentSystemTypesComponent,
    RateConfigureComponent,
    RateProcessorsComponent,
    PermissionsComponent,
    RolesComponent,
    AccountsComponent,
    FraudComponent,
    ChargebacksComponent,
    SupportComponent,
    SupportTicketComponent,
    CoursesComponent,
    GenericEditorComponent,
    CrudComponent,
    JsonEditorDialogComponent,
    AddUpdateDeleteDialogComponent,
    LimitsComponent,
    TransactionsComponent,
    CallbackPipe,
    ShortMessageComponent,
    FeesComponent,
    AddUpdateDialogComponent,
    SchedulerComponent,
    MatchingComponent,
    ErrorMappingComponent,
    ReportsComponent,
    ProvidersComponent,
    AutoTesterComponent,
    DocumentsComponent,
    PaymentRoutesComponent,
    HistoryComponent,
    AddFeeGroupDialogComponent,
    PaymentRoutesDetailComponent,
    AddFeeGroupDialogComponent,
    CloneFeeDialogComponent,
    PaymentMethodTypesComponent,
    BillingComponent,
    GateTransactionsComponent,
    PaymentFormsComponent,
    PaymentLinksComponent,
    IndicatorsComponent,
    CatalogsComponent,
    AddCatalogContentDialogComponent,
    LocalizationComponent,
    TurnoversComponent,
    LocalizationExportDialogComponent,
    LocalizationImportDialogComponent,
    FileBindingsComponent,
    ReleasesComponent,
    AddScriptDialogComponent,
    AddScriptDialogComponent,
    AddSystemDialogComponent,
    AddSystemDialogComponent,
    PushDialogComponent,
    PushDialogComponent,
    EmailTemplatesComponent,
    AddRepositoryDialogComponent,
    AddRestartDialogComponent,
    JoinReleasesDialogComponent,
    AggregateReleasesDialogComponent,
    BinListComponent,
    SearchPipe,
    SelectStageTypeDialogComponent,
    EditModelDialogComponent,
    EditClassDialogComponent,
    FullCodeEditDialogComponent,
    CommitDialogComponent,
    EditGlobalModelsDialogComponent,
    AddGlobalModelDialogComponent,
    EditApiDialogComponent,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    MatToolbarModule,
    MatIconModule,
    MatSidenavModule,
    MatInputModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatTabsModule,
    MatCheckboxModule,
    MatChipsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatMenuModule,
    MatExpansionModule,
    MatTooltipModule,
    MatDialogModule,
    MatSnackBarModule,
    MatSlideToggleModule,
    DragDropModule,
    MatSelectModule,
    MatButtonToggleModule,
    FormsModule,
    MatCardModule,
    MatAutocompleteModule,
    MatProgressSpinnerModule,
    MatBadgeModule,
    MatRadioModule,
    MatTreeModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MonacoEditorModule,
    MatRippleModule,
    MatDividerModule,
    MatStepperModule,
    MatListModule,
    MatProgressBarModule,
  ],
  providers: [
    {provide: MAT_DATE_LOCALE, useValue: 'ru-RU'}
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
}
