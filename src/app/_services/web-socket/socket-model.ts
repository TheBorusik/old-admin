export enum MessageTypes {
  Login = 'Login',
  AuthResult = 'AuthResult',
  ReAuth = 'ReAuth',
  ReAuthResult = 'ReAuthResult',
  Logout = 'Logout',
  LogoutResult = 'LogoutResult',
  Request = 'Request',
  Response = 'Response',
  Event = 'Event',
  Error = 'Error',
  Ping = 'Ping',
  Pong = 'Pong',
  ChangePassword = 'ChangePassword',
  RequireConfirm = 'RequireConfirm',
  ConfirmOperation = 'ConfirmOperation',
  CancelConfirmOperation = 'CancelConfirmOperation',
  RenewConfirmationCode = 'RenewConfirmationCode',
  Subscribe = 'Subscribe',
  Unsubscribe = 'Unsubscribe',
  UnsubscribeAll = 'UnsubscribeAll',
  GetPermissions = 'GetAllPermissions',
  SessionValidate = 'SessionValidate',
  SessionProlongation = 'SessionProlongate',
}

export enum EventTypes {
  NewMerchantEvent = 'NewMerchantEvent',
  NewOperatorEvent = 'NewOperatorEvent',
  NewWebsiteEvent = 'NewWebsiteEvent',
  NewTicketAnswerEvent = 'NewTicketAnswerEvent',
  ReleaseUpdatedEvent = 'AdminArea.Releases.ReleaseUpdatedEvent',
  NewTicketQuestionEvent = 'NewTicketQuestionEvent',
  NewTicketEvent = 'NewTicketEvent',
  ProcessAddEvent = 'ProcessAddEvent',
  InProcessTicketEvent = 'InProcessTicketEvent',
  WaitTicketEvent = 'WaitTicketEvent',
  CompletedTicketEvent = 'CompletedTicketEvent',
  CanceledTicketEvent = 'CanceledTicketEvent',
  DeleteTicketMessageEvent = 'DeleteTicketMessageEvent',
  NotificationEvent = 'NotificationEvent'
}

export enum Command {

  // region Auth
  AuthsGetAll = 'Auths.GetAll',
  AuthsAdd = 'Auths.Add',
  AuthsUpdate = 'Auths.Update',
  AuthsChangeActivity = 'Auths.ChangeActivity',
  AuthsMerchantGet = 'Auths.GetMerchantAuths',

  AdminAreaCatalogsTreeGetAll = 'AdminArea.Catalogs.Tree.GetAll',
  AdminAreaCatalogsAdd = 'AdminArea.Catalogs.Add',
  AdminAreaCatalogsDelete = 'AdminArea.Catalogs.Delete',
  AdminAreaCatalogsMove = 'AdminArea.Catalogs.Move',
  AdminAreaCatalogsContentAdd = 'AdminArea.Catalogs.Content.Add',
  AdminAreaCatalogsContentDelete = 'AdminArea.Catalogs.Content.Delete',
  AdminAreaCatalogsContentMove = 'AdminArea.Catalogs.Content.Move',

  AuthsResetCache = 'AuthServer.ResetCache',
  AuthsGetPermissionId = 'Auth.GetPermissionId',
  AuthsGetPermissionTree = 'Auth.GetPermissionTree',
  AuthsGetPermissionCatalogs = 'Auth.GetPermissionCatalogs',
  AuthsGetPermissions = 'Auth.GetPermissions',
  AuthsGetAuthIdPermissions = 'Auth.GetAuthIdPermissions',
  AuthsGetAuthIdRoles = 'Auth.GetAuthIdRoles',
  AuthsGetRoles = 'Auth.GetRoles',
  AuthsGetRolePermissions = 'Auth.GetRolePermissions',
  AuthsUpsertPermissionCatalog = 'Auth.UpsertPermissionCatalog',
  AuthsRemovePermissionCatalog = 'Auth.RemovePermissionCatalog',
  AuthsUpsertPermission = 'Auth.UpsertPermission',
  AuthsRemovePermission = 'Auth.RemovePermission',
  AuthsUpsertRole = 'Auth.UpsertRole',
  AuthsAssignPermissionsToRole = 'Auth.AssignPermissionsToRole',
  AuthsDenyPermissionsForRole = 'Auth.DenyPermissionsForRole',
  AuthsRemoveRole = 'Auth.RemoveRole',
  AuthsRemovePermissionsFromRole = 'Auth.RemovePermissionsFromRole',
  AuthsAddRolesToAuthId = 'Auth.AddRolesToAuthId',
  AuthsRemoveRolesFromAuthId = 'Auth.RemoveRolesFromAuthId',
  AuthsAssignPermissionsToAuthId = 'Auth.AssignPermissionsToAuthId',
  AuthsRemovePermissionsFromAuthId = 'Auth.RemovePermissionsFromAuthId',
  // endregion

  // region WFM
  WFMGetStageContext = 'WFM.GetStageContext',
  WFMProcessesGet = 'WFM.GetProcesses',
  WFMTypedProcessGetAll = 'WFM.TypedProcess.GetAll',
  WFMRestartProcess = 'WFM.RestartProcess',
  WFMRestartProcess2 = 'WFM.RestartProcess2',
  WFMRestartProcessWithNewData = 'WFM.RestartProcessWithNewData',
  WFMProcessVersionStore = 'WFM.StoreProcessVersion',
  WFMGetProcessConfiguration = 'WFM.GetProcessConfiguration',
  WFMProcessAssemblyCommit = 'WFM.ProcessAssembly.Commit',
  WFMProcessAssemblyLoad = 'WFM.ProcessAssembly.Load',
  WFMProcessAssemblyValidateCode = 'WFM.ProcessAssembly.ValidateCode',
  WFMProcessAssemblyValidateGlobalModel = 'WFM.ProcessAssembly.ValidateGlobalModel',
  WFMProcessAssemblyFormatCode = 'WFM.ProcessAssembly.FormatCode',
  WFMProcessAssemblyGet = 'WFM.ProcessAssembly.Get',
  WFMProcessAssemblyCreate = 'WFM.ProcessAssembly.Create',
  WFMProcessAssemblyGetCode = 'WFM.ProcessAssembly.GetCode',
  WFMProcessAssemblyUpsert = 'WFM.ProcessAssembly.Upsert',
  WFMProcessAssemblyGetModels = 'WFM.ProcessAssembly.GetModels',

  SystemWFMProcessGetTree = 'System.WFM.Process.GetTree',
  SystemWFMGetApiRelatedData = 'System.WFM.API.GetRelatedData',
  SystemWFMApiUpsert= 'System.WFM.API.Upsert',

  WFMProcessAssemblyRemoveDraft= 'WFM.ProcessAssembly.RemoveDraft',

  WFMProcessAssemblyGetGlobalModels = 'WFM.ProcessAssembly.GetGlobalModels',
  WFMProcessAssemblyAddGlobalModels = 'WFM.ProcessAssembly.AddGlobalModel',
  WFMProcessAssemblyGetChangedModels = 'WFM.ProcessAssembly.GetChangedModels',
  WFMProcessAssemblyTryParseDynamicProcessToModels = 'WFM.ProcessAssembly.TryParseDynamicProcessToModels',

  WFMSetProcessDefaultVersion = 'WFM.SetProcessDefaultVersion',
  WFMEnableProcess = 'WFM.EnableProcess',
  WFMEnableReleaseProcess = 'WFM.EnableReleaseProcess',
  WFMLockProcessVersion = 'WFM.LockProcessVersion',
  WFMUnLockProcessVersion = 'WFM.UnLockProcessVersion',
  WFMSetProcessDescription = 'WFM.SetProcessDescription',
  WFMSetProcessType = 'WFM.SetProcessType',
  WFMSaveProcessVersion = 'WFM.ProcessAssembly.Pack',
  WFMLoadProcessVersion = 'WFM.ProcessAssembly.Unpack',
  WFMCreateProcessVersion = 'WFM.CreateProcessVersion',
  WFMRemoveProcessVersion = 'WFM.RemoveProcessVersion',
  WFMRemoveProcess = 'WFM.RemoveProcess',
  WFMGetReleaseFile = 'WFM.GetReleaseFile',
  WFMCreateRelease = 'WFM.CreateRelease',
  WFMGetReleases = 'WFM.GetReleases',
  WFMExportProcesses = 'WFM.ExportProcesses',
  WFMChangeProcessesStatus = 'WFM.Process.ChangeStatus',
  WFMProcessesMoveFromCompleted = 'WFM.Process.MoveFromCompleted',
  WFMProcessesMoveToCompleted = 'WFM.Process.MoveToCompleted',
  // endregion

  // region Observer
  ObserverCommandsGet = 'Observer.GetCommands',
  ObserverAdaptersHealthGet = 'Observer.GetAdaptersHealth',
  ObserverAdapterHealthDelete = 'Observer.DeleteAdapterHealth',
  ObserverCommandErrorsGet = 'Observer.GetCommandErrors',
  ObserverCommandResultErrorsGet = 'Observer.GetCommandResultErrors',
  ObserverEventErrorsGet = 'Observer.GetEventErrors',
  ObserverWfmErrorsGet = 'Observer.GetWfmErrors',
  OtherErrorsGet = 'Observer.GetOtherErrors',
  ObserverResend = 'Observer.Resend',
  ObserverResendWithNewData = 'Observer.ResendWithNewData',
  ObserverSendCommandResult = 'Observer.SendCommandResult',
  ObserverDeleteNotHandled = 'Observer.DeleteNotHandled',
  // endregion

  // region Merchants
  MerchantsGetTree = 'Merchants.GetTree',
  MerchantsGetAll = 'Merchants.GetAll',
  MerchantsGetDetails = 'Merchants.Details',
  MerchantsAdd = 'Merchants.Add',
  MerchantsUpdate = 'Merchants.Update',
  MerchantsChangeActivity = 'Merchants.ChangeActivity',

  MerchantsTerminalAccessChangeActivity = 'Merchants.TerminalAccess.ChangeActivity',
  MerchantsTerminalAccessGetRelatedData = 'Merchants.TerminalAccess.ChangeAttributes.GetRelatedData',
  MerchantsTerminalAccessChangeAttributes = 'Merchants.TerminalAccess.ChangeAttributes',
  MerchantsProviderAccessChangeName = 'Merchants.ProviderAccess.ChangeName',

  MerchantsAuthMethodsGetAll = 'Merchants.AuthMethods.GetAll',
  MerchantsAuthMethodsAddListGetRelatedData = 'Merchants.AuthMethods.AddList.GetRelatedData',
  MerchantsAuthMethodsAddList = 'Merchants.AuthMethods.AddList',
  MerchantsAuthMethodsChangeActivity = 'Merchants.AuthMethods.ChangeActivity',
  // endregion

  // region Operators
  OperatorsGetMerchant = 'Operators.GetMerchantOperators',
  OperatorsAdd = 'Operators.Add',
  OperatorsUpdate = 'Operators.Update',
  OperatorsChangeActivity = 'Operators.ChangeActivity',
  OperatorsResetPassword = 'Operators.ResetPasssword',
  Disable2FA = 'AdminArea.User.Disable2FA',
  // endregion

  // region Directors
  DirectorsGetAll = 'AdminArea.Directors.GetAll',
  DirectorsAdd = 'AdminArea.Directors.Add',
  DirectorsUpdate = 'AdminArea.Directors.Update',
  DirectorsChangeActivity = 'AdminArea.Directors.ChangeActivity',
  DirectorsResetPassword = 'AdminArea.Directors.ResetPassword',
  // endregion

  // region System Operators
  SystemOperatorsChangeActivity = 'System.Operators.ChangeActivity',
  SystemOperatorsResetPassword = 'System.Operators.ResetPassword',
  SystemOperatorsUpdate = 'System.Operators.Update',
  // endregion

  // region Settings
  SettingsGetRelatedData = 'Settings.GetRelatedData',
  SettingsUpdate = 'Settings.Update',
  SettingsChangeActivity = 'Settings.ChangeActivity',
  // endregion

  // region Terminals
  TerminalsGetAll = 'Terminals.GetAll',
  TerminalAccessGetRelatedData = 'Merchants.TerminalAccess.Add.GetRelatedData',
  // endregion

  // region AdminArea

  PrefilledDataAdd = 'AdminArea.PrefilledData.Add',
  PrefilledDataUpdate = 'AdminArea.PrefilledData.Update',
  PrefilledDataDelete = 'AdminArea.PrefilledData.Delete',
  MerchantsTransactionFinancialGroupByRelatedData = 'AdminArea.Merchants.Transaction.Financial.GroupBy.GetRelatedData',
  MerchantsTransactionFinancialGroupBy = 'AdminArea.Merchants.Transaction.Financial.GroupBy',


  TicketsAnswerAttachFiles = 'AdminArea.Supports.Tickets.Answer.AttachFiles',
  TicketMessagesDelete = 'AdminArea.Supports.TicketMessages.Delete',
  SettingsAddList = 'AdminArea.Settings.AddList',
  RatesAddList = 'AdminArea.Settings.Rates.AddList',
  GateAccessesGetAll = 'AdminArea.GateAccesses.GetAll',
  AddGateAccesses = 'AdminArea.GateAccesses.Add',
  LimitsGetAll = 'AdminArea.Limits.GetAll',
  LimitsGet = 'AdminArea.Limits.Get',
  LimitsDelete = 'AdminArea.Limits.Delete',
  LimitsAdd = 'AdminArea.Limits.Add',
  LimitsChangeActivity = 'AdminArea.Limits.ChangeActivity',

  GetTransactionList = 'AdminArea.Transaction.List',
  GetTransactionRelatedData = 'AdminArea.Transaction.GetRelatedData',
  GetOrderDetails = 'AdminArea.Transaction.GetDetails',
  CreateTransactionsCorrection = 'AdminArea.Transaction.CreateCorrection',

  ResendCallback = 'AdminArea.ResendCallback',
  DeliverySmsGet = 'AdminArea.Delivery.GetSmsMessages',
  GetCountries = 'AdminArea.References.Country.GetAll',

  TicketsNew = 'AdminArea.Supports.Tickets.New',
  TicketsSetInProcess = 'AdminArea.Supports.Tickets.SetInProcess',
  TicketsSetWait = 'AdminArea.Supports.Tickets.SetWait',
  TicketsSetCanceled = 'AdminArea.Supports.Tickets.SetCanceled',
  TicketsSetCompleted = 'AdminArea.Supports.Tickets.SetCompleted',

  FeeSettingGetAll = 'AdminArea.Fee.Setting.GetAll',
  FeeSettingAdd = 'AdminArea.Fee.Setting.Add',
  FeeSettingAddList = 'AdminArea.Fee.Setting.AddList',

  FeeCommonGetAll = 'AdminArea.Fee.Common.GetAll',
  FeeCommonAdd = 'AdminArea.Fee.Common.Add',
  FeeCommonUpdate = 'AdminArea.Fee.Common.Update',
  FeeCommonRelatedData = 'AdminArea.Fee.Common.GetRelatedData',

  FeeMerchantsGetAll = 'AdminArea.Fees.Merchants.GetAll',
  FeeGroupGetAll = 'AdminArea.FeeGroup.GetAll',
  FeeGroupGetByTerminal = 'AdminArea.FeeGroup.GetByTerminal',
  FeeGroupAdd = 'AdminArea.FeeGroup.Add',
  FeeGroupsCloneList = 'AdminArea.FeeGroup.CloneList',
  FeeGroupsRelatedData = 'AdminArea.FeeGroup.GetRelatedData',
  FeeGroupsCloneRelatedData = 'AdminArea.FeeGroup.Clone.GetRelatedData',

  FeeGroupFeeRateGetAll = 'AdminArea.FeeGroup.FeeRate.GetAll',
  FeeGroupFeeRateAdd = 'AdminArea.FeeGroup.FeeRate.Add',
  FeeGroupFeeRateUpdate = 'AdminArea.FeeGroup.FeeRate.Update',
  FeeGroupFeeRateChangeOrder = 'AdminArea.FeeGroup.FeeRate.ChangeOrder',
  FeeGroupFeeRatesRelatedData = 'AdminArea.FeeGroup.FeeRate.GetRelatedData',

  CardsReferencesBin = 'AdminArea.Cards.References.Bin',

  CloneRelatedData = 'AdminArea.Auths.Clone.GetRelatedData',
  CloneSettings = 'AdminArea.Auths.Clone',
  ChargeBacksAddList = 'AdminArea.ChargeBacks.AddList',
  ChargeBacksGetAll = 'AdminArea.ChargeBacks.GetAll',
  ChargeBacksValidate = 'AdminArea.ChargeBacks.Validate',

  RegistryGetList = 'AdminArea.Registry.GetList',
  RegistryGenerate = 'AdminArea.Registry.Generate',
  RegistryGetRelatedData = 'AdminArea.Registry.Generate.GetRelatedData',
  RegistryGetFile = 'AdminArea.Registry.GetFile',

  ProvidersGetAll = 'AdminArea.Providers.GetAll',
  ProvidersChangeVisibility = 'AdminArea.Providers.ChangeVisibility',
  ProvidersChangeConnectionStatus = 'AdminArea.Providers.ChangeConnectionStatus',

  GetAllBprTemplate = 'AdminArea.BprTemplate.GetAll',
  GetBprTemplate = 'AdminArea.BprTemplate.Get',
  AddBprTemplate = 'AdminArea.BprTemplate.Add',
  UpdateBprTemplate = 'AdminArea.BprTemplate.Update',
  ValidateBprTemplate = 'AdminArea.BprTemplate.Validate',
  ChangeActivityBprTemplate = 'AdminArea.BprTemplate.ChangeActivity',
  RecalculateFees = 'AdminArea.Fees.Recalculate',
  RecalculateFeesGetRelatedData = 'AdminArea.Fees.Recalculate.GetRelatedData',

  // region PaymentRoutes

  GetAllPaymentRoutes = 'AdminArea.PaymentRoute.GetAll',
  GetRelatedDataPaymentRoutes = 'AdminArea.PaymentRoute.GetRelatedData',

  GetPaymentRouteRules = 'AdminArea.PaymentRoute.Rule.GetAll',
  GetPaymentRouteRuleRelatedData = 'AdminArea.PaymentRoute.Rule.GetRelatedData',
  SetPriorityPaymentRouteRule = 'AdminArea.PaymentRoute.Rule.SetPriority',
  UpdatePaymentRouteRule = 'AdminArea.PaymentRoute.Rule.Update',

  // endregion

  // region PaymentLinks
  GetAllPaymentLink = 'AdminArea.PaymentLink.GetAll',
  GetTransactionsPaymentLink = 'AdminArea.PaymentLink.GetTransactions',
  // endregion

  // region Checkout Page

  CheckoutPageGetAll = 'AdminArea.CheckoutPage.GetAll',
  CheckoutPageAdd = 'AdminArea.CheckoutPage.Add',
  CheckoutPageGetRelatedData = 'AdminArea.CheckoutPage.Add.GetRelatedData',
  CheckoutPageSetActive = 'AdminArea.CheckoutPage.SetActive',
  CheckoutPageUpdate = 'AdminArea.CheckoutPage.Update',
  CheckoutPageDelete = 'AdminArea.CheckoutPage.Delete',

  // endregion

  // region Permission Roles
  PermissionRolesGetAll = 'AdminArea.Merchants.RoleGroups.GetAll',
  PermissionRolesChangeActivity = 'AdminArea.Merchants.RoleGroups.SetAll',


  // region Indicators

  IndicatorsTypesGetAll = 'AdminArea.Indicators.Types.GetAll',
  IndicatorsTypesUpsert = 'AdminArea.Indicators.Types.Upsert',
  IndicatorsTypesGetRelatedData = 'AdminArea.Indicators.Types.GetRelatedData',
  IndicatorsTypesValidate = 'AdminArea.Indicators.Types.Validate',
  IndicatorsTypesChangeActivity = 'AdminArea.Indicators.Types.ChangeActivity',

  IndicatorsCountersGetAll = 'AdminArea.Indicators.Counters.GetAll',
  IndicatorsCountersUpsert = 'AdminArea.Indicators.Counters.Upsert',
  IndicatorsCountersGetRelatedData = 'AdminArea.Indicators.Counters.GetRelatedData',
  IndicatorsCountersChangeActivity = 'AdminArea.Indicators.Counters.ChangeActivity',

  // endregion

  // region Releases

  ReleasesMetaDataGetRelatedData = 'AdminArea.Releases.MetaData.GetRelatedData',
  ReleasesConfigurationsGetRelatedData = 'AdminArea.Releases.Configurations.GetRelatedData',
  ReleasesProcessesGetRelatedData = 'AdminArea.Releases.Processes.GetRelatedData',
  GetCurrentAdaptersVersion = 'ReleaseManager.GetCurrentAdaptersVersion',
  ReleasesPatchGetAll = 'AdminArea.Releases.Patch.GetAll',
  ReleasesGetAll = 'AdminArea.Releases.GetAll',
  ReleasesUpdate = 'AdminArea.Releases.Update',
  ReleasesInstructionUpdate = 'AdminArea.Releases.Instruction.Update',
  ReleasesProcessesUpdate = 'AdminArea.Releases.Processes.Update',
  ReleasesConfigurationsUpdate = 'AdminArea.Releases.Configurations.Update',
  ReleasesMetaDataUpdate = 'AdminArea.Releases.MetaData.Update',
  ReleasesMetaDataScriptAdd = 'AdminArea.Releases.MetaData.Script.Add',
  ReleasesMetaDataScriptDelete = 'AdminArea.Releases.MetaData.Script.Delete',
  ReleasesMetaDataChangeOrder = 'AdminArea.Releases.MetaData.Script.ChangeOrder',
  ReleasesMakeFile = 'AdminArea.Releases.MakeFile',
  ReleasesCreate = 'AdminArea.Releases.Create',
  ReleasesPatchCreate = 'AdminArea.Releases.Patch.Create',
  ReleasesBlock = 'AdminArea.Releases.Block',
  ReleasesDelete = 'AdminArea.Releases.Delete',
  // endregion

  // region Translate
  KeyFilterRelatedData = 'AdminArea.Localization.Key.GetListFiltered.GetRelatedData',
  KeyGetListFiltered = 'AdminArea.Localization.Key.GetListFiltered',
  KeyAddRelatedData = 'AdminArea.Localization.Key.Add.GetRelatedData',
  KeyAdd = 'AdminArea.Localization.Key.Add',
  KeyUpdateGetRelatedData = 'AdminArea.Localization.Key.Update.GetRelatedData',
  KeyUpdate = 'AdminArea.Localization.Key.Update',
  KeyDelete = 'AdminArea.Localization.Key.Delete',

  TranslateFilterGetRelatedData = 'AdminArea.Localization.Translate.GetListFiltered.GetRelatedData',
  TranslateGetListFiltered = 'AdminArea.Localization.Translate.GetListFiltered',
  TranslateAddRelatedData = 'AdminArea.Localization.Translate.Add.GetRelatedData',
  TranslateAdd = 'AdminArea.Localization.Translate.Add',
  TranslateUpdateGetRelatedData = 'AdminArea.Localization.Translate.Update.GetRelatedData',
  TranslateUpdate = 'AdminArea.Localization.Translate.Update',
  TranslateDelete = 'AdminArea.Localization.Translate.Delete',
  TranslateExport = 'AdminArea.Localization.Export',
  TranslateImport = 'AdminArea.Localization.Import',

  // endregion

  // endregion

  // region GateProcessing
  GetGateTransaction = 'GateProcessing.GetTransaction',
  GetGateCompletedTransaction = 'GateProcessing.GetCompletedTransaction',
  GetGateTransactions = 'GateProcessing.GetTransactions',
  GetGateCompletedTransactions = 'GateProcessing.GetCompletedTransactions',
  // endregion

  // region Matching
  AdminAreaMatchingLoadFileAndMatch = 'AdminArea.Matching.LoadFileAndMatch',
  AdminAreaMatchingLoadFileAndMatchGetRelatedData = 'AdminArea.Matching.LoadFileAndMatch.GetRelatedData',
  AdminAreaMatchingCheckResourcesAndMatch = 'AdminArea.Matching.CheckResourcesAndMatch',
  AdminAreaMatchingGateMatch = 'AdminArea.Matching.GateMatch',
  MatchingLoadersProtocolByDate = 'Matching.Loaders.ProtocolByDate',
  MatchingLoadersProtocolByRegistryDate = 'Matching.Loaders.ProtocolByRegistryDate',
  MatchingMerchantsRegistryProtocol = 'Matching.Merchants.RegistryProtocol',
  MatchingLoadersAllData = 'Matching.Loaders.AllData',
  MatchingLoadersSetMatched = 'Matching.Loaders.SetMatched',
  MatchingLoadersUnmatched = 'Matching.Loaders.Unmatched',
  MatchingLoadersClearMatched = 'Matching.Loaders.ClearMatched',
  MatchingMerchantsAllData = 'Matching.Merchants.AllData',
  MatchingMerchantsUnmatched = 'Matching.Merchants.Unmatched',
  MatchingMerchantsClearMatched = 'Matching.Merchants.ClearMatched',
  AdminAreaMatchingSummaryTransactions = 'AdminArea.Matching.SummaryTransactions',
  // endregion

  // region FileAccessServer
  FileAccessServerRegister = 'FileAccessServer.RegisterUploadFile',
  // endregion

  // region Rates
  RatesAdd = 'Rates.Add',
  RatesDelete = 'Rates.Delete',
  RatesGetBySetting = 'Rates.GetBySetting',
  UserRatesGetBySetting = 'UserRates.GetBySetting',
  FeeRatesAdd = 'FeeRates.Add',
  FeeRatesUpdate = 'FeeRates.Update',
  FeeRatesDelete = 'FeeRates.Delete',
  FeeRatesConfiguresByProperties = 'FeeRates.ConfiguresByProperties',
  FeeRatesWorkingConfigures = 'FeeRates.WorkingConfigures',
  // endregion

  // region Config
  AdapterTypesGet = 'Config.AdapterTypes.Get',
  AdapterTypesUpsert = 'Config.AdapterType.Upsert',
  AdapterTypesDelete = 'Config.AdapterType.Delete',
  AdapterConfigurationGet = 'Config.AdapterConfiguration.Get',
  AdapterConfigurationCreate = 'Config.AdapterConfiguration.Create',
  AdapterConfigurationCreateBaseBack = 'Config.AdapterConfiguration.CreateBaseBack',
  AdapterConfigurationCreateBaseFront = 'Config.AdapterConfiguration.CreateBaseFront',
  AdapterConfigurationClone = 'Config.AdapterConfiguration.Clone',
  AdapterConfigurationCloneInherited = 'Config.AdapterConfiguration.CloneInherited',
  AdapterConfigurationUpdate = 'Config.AdapterConfiguration.Update',
  AdapterConfigurationSetDefault = 'Config.AdapterConfiguration.SetDefault',
  AdapterConfigurationDelete = 'Config.AdapterConfiguration.Delete',
  SectionGet = 'Config.Section.Get',
  SectionBaseGet = 'Config.Section.GetBase',
  SectionCreate = 'Config.Section.Create',
  SectionUpdate = 'Config.Section.Update',
  SectionDelete = 'Config.Section.Delete',
  CompletedSectionDataGet = 'Config.GetCompletedSectionData',
  ConfigurationGet = 'Config.GetConfiguration',
  ConfigExport = 'Config.Export',
  ConfigImport = 'Config.Import',
  GetAllTables = 'Config.Table.GetAllTables',
  GetTableMeta = 'Config.Table.GetMeta',
  GetTableData = 'Config.Table.Get',
  UpsertTableData = 'Config.Table.Upsert',
  DeleteTableData = 'Config.Table.Delete',
  // endregion

  // region Scheduler
  SchedulerInformationGet = 'Scheduler.GetInformation',
  SchedulerJobAdd = 'Scheduler.JobAdd',
  SchedulerTriggerAdd = 'Scheduler.TriggerAdd',
  SchedulerTriggerDelete = 'Scheduler.TriggerDelete',
  // endregion

  // region AutoTester

  UpsertTest = 'AdminArea.AutoTester.Tests.Upsert',
  GetTests = 'AdminArea.AutoTester.Tests.GetAll',
  GetTestCases = 'AdminArea.AutoTester.TestCases.ByTest',
  UpsertTestCase = 'AdminArea.AutoTester.Cases.Upsert',
  GetAllAutoTesterSettings = 'AdminArea.AutoTester.Settings.GetAll',
  UpsertAutoTesterSettings = 'AdminArea.AutoTester.Settings.Upsert',
  PrepareAutoTesterPayload = 'AdminArea.AutoTester.PreparePayload',
  GetAutoTesterResults = 'AdminArea.AutoTester.Results.GetFiltered',
  GetAutoTesterGroupResults = 'AdminArea.AutoTester.GroupResults.GetFiltered',
  GetDetailAutoTesterGroupResults = 'AdminArea.AutoTester.GroupResults.GetDetails',

  // endregion

  // region History
  GetHistoryData = 'Front.UserAction.ByDetail',
  GetHistoryReferences = 'Front.UserAction.References',

  // endregion

  // region Billing
  GetBillingInvoices = 'AdminArea.BillingInvoice.GetList',
  GetFileBillingInvoices = 'AdminArea.BillingInvoice.GetFile',
  CreateBillingInvoices = 'AdminArea.BillingInvoice.New',
  UpdateBillingInvoices = 'AdminArea.BillingInvoice.Update',
  // endregion

  // region CRUD
  GenericCRUDAction = 'GenericCRUD.Action',
  GenericCRUDUpdateConfigTable = 'GenericCRUD.UpdateConfigTable',
  // endregion

  // region File Bindings
  BindingFileGetOwners = 'AdminArea.BindingFile.GetOwners',
  BindingFileGetAll = 'AdminArea.BindingFile.GetAll',
  BindingFileDelete = 'AdminArea.BindingFile.Delete',
  BindingFileUpdate = 'AdminArea.BindingFile.Update',
  // endregion

  // region Email Templates
  GetAllEmailTemplates = 'AdminArea.EmailTemplates.GetAll',
  AddEmailTemplates = 'AdminArea.EmailTemplates.Add',
  UpdateEmailTemplates = 'AdminArea.EmailTemplates.Update',
  DeleteEmailTemplate = 'AdminArea.EmailTemplates.Delete',
  // endregion

  // region Bin List
  GetBinList = 'System.BinList.GetListFiltered',
  GetBinListRelatedData = 'System.BinList.GetRelatedData',
  GetAddOrUpdateBinListRelatedData = 'System.BinList.AddOrUpdate.GetRelatedData',
  DeleteBin = 'System.BinList.Delete',
  AddBin = 'System.BinList.Add',
  UpdateBin = 'System.BinList.Update',
  // endregion

  // region ReleaseManager
  // ReleaseManagerGetRepositoryBranches = 'ReleaseManager.GetRepositoryBranches',
  ReleaseManagerGetRepositoryFiles = 'ReleaseManager.GetBranchFiles',
  // endregion


  // region Other
  AdaptersInfoGet = 'AdapterInfo.GetAdaptersInfo',
  GetBinInfo = 'AdminArea.Cards.BinInfo.Get',
  GetBankInfo = 'AdminArea.Cards.References.Bank',
  // endregion

}

export interface Payload {
  Type: MessageTypes;
  CorrelationId: string;
  TimeStamp: string;
  TTL: string;
  ExecutionDuration: string;
  Payload: object;
}

export class Request {
  CorrelationId = 'Request_' + ((Math.random() * (999)).toString());
  TimeStamp = new Date().toJSON();
  Type = 'Request';
  TTL = null;
  Payload = {
    Type: null,
    Payload: {},
    Priority: 'Normal'
  };
}
