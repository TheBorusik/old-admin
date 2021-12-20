import {Injectable} from '@angular/core';
import {WebSocketSubject, WebSocketSubjectConfig} from 'rxjs/webSocket';
import {distinctUntilChanged, share, takeWhile} from 'rxjs/operators';
import {interval, Observable, Observer, Subject, SubscriptionLike} from 'rxjs';
import {Router} from '@angular/router';
import {AppService} from '../app/app.service';

import hmac_sha1 from 'hmacsha1';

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
    WFMProcessesGet = 'WFM.GetProcesses',
    WFMRestartProcess = 'WFM.RestartProcess',
    WFMProcessVersionStore = 'WFM.StoreProcessVersion',
    WFMGetProcessConfiguration = 'WFM.GetProcessConfiguration',
    WFMSetProcessDefaultVersion = 'WFM.SetProcessDefaultVersion',
    WFMEnableProcess = 'WFM.EnableProcess',
    WFMLockProcessVersion = 'WFM.LockProcessVersion',
    WFMUnLockProcessVersion = 'WFM.UnLockProcessVersion',
    WFMSetProcessDescription = 'WFM.SetProcessDescription',
    WFMSetProcessType = 'WFM.SetProcessType',
    WFMSaveProcessVersion = 'WFM.SaveProcessVersion',
    WFMLoadProcessVersion = 'WFM.LoadProcessVersion',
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
    // endregion

    // region Operators
    OperatorsGetMerchant = 'Operators.GetMerchantOperators',
    OperatorsAdd = 'Operators.Add',
    OperatorsUpdate = 'Operators.Update',
    OperatorsChangeActivity = 'Operators.ChangeActivity',
    OperatorsResetPassword = 'Operators.ResetPasssword',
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
    // endregion

    // region AdminArea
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
    OrdersCurrentActivities = 'AdminArea.Orders.CurrentActivities',
    OrdersList = 'AdminArea.Orders.List',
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

    FeeGroupGetAll = 'AdminArea.FeeGroup.GetAll',
    FeeGroupAdd = 'AdminArea.FeeGroup.Add',
    FeeGroupsRelatedData = 'AdminArea.FeeGroup.GetRelatedData',

    FeeGroupFeeRateGetAll = 'AdminArea.FeeGroup.FeeRate.GetAll',
    FeeGroupFeeRateAdd = 'AdminArea.FeeGroup.FeeRate.Add',
    FeeGroupFeeRateUpdate = 'AdminArea.FeeGroup.FeeRate.Update',
    FeeGroupFeeRateChangeOrder = 'AdminArea.FeeGroup.FeeRate.ChangeOrder',
    FeeGroupFeeRatesRelatedData = 'AdminArea.FeeGroup.FeeRate.GetRelatedData',

    CloneRelatedData = 'AdminArea.Auths.Clone.GetRelatedData',
    CloneSettings = 'AdminArea.Auths.Clone',
    ChargeBacksAddList = 'AdminArea.ChargeBacks.AddList',
    ChargeBacksGetAll = 'AdminArea.ChargeBacks.GetAll',
    ChargeBacksValidate = 'AdminArea.ChargeBacks.Validate',

    RegistryGetList = 'AdminArea.Registry.GetList',
    RegistryGenerate = 'AdminArea.Registry.Generate',
    RegistryGetFile = 'AdminArea.Registry.GetFile',

    ProvidersGetAll = 'AdminArea.Providers.GetAll',
    ProvidersChangeVisibility = 'AdminArea.Providers.ChangeVisibility',
    ProvidersChangeConnectionStatus = 'AdminArea.Providers.ChangeConnectionStatus',

    GetPaymentRoutes = 'AdminArea.PaymentRoutes.GetList',

    // endregion

    // region Matching

    MatchingLoadersFiles = 'Matching.Loaders.ProcessFiles',
    MatchingLoadersCheckResource = 'Matching.Loaders.CheckResource',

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

    MatchingSummaryTransactions = 'Matching.Summary.Transactions',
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

    UpsertTest = 'Front.TesterTests.Upsert',
    GetTests = 'Front.TesterTests.GetAll',
    GetTestCases = 'Front.TesterCases.ByTest',
    UpsertTestCase = 'Front.TesterCases.Upsert',

    // endregion

    // region History
    GetHistoryData = 'Front.UserAction.ByDetail',
    GetHistoryReferences = 'Front.UserAction.References',

    // endregion

    // region Other
    AdaptersInfoGet = 'AdapterInfo.GetAdaptersInfo',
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

@Injectable({
    providedIn: 'root'
})
export class WebSocketService {
    websocket: WebSocketSubject<any>;
    internetConnectionInterval;
    public messages: Subject<any> = new Subject<any>();
    public events: Subject<any> = new Subject<any>();
    public isConnected: boolean;

    public status: Observable<boolean>;
    public reconnectInterval: number;
    public reconnectAttempts: number;

    public serverTime: string;
    public pingTime: string;
    public sessionTTL: number;
    private SessionValidateInterval: any;

    private config: WebSocketSubjectConfig<any>;
    private messagesSub: SubscriptionLike;
    private eventsSub: SubscriptionLike;
    private statusSub: SubscriptionLike;
    private reconnection: Observable<number>;
    private connection: Observer<boolean>;

    constructor(private app: AppService, private router: Router) {
        this.app.getDeviceId().then(result => {
            this.app.DeviceId = result;
            this.app.getSession('Admin_' + this.app.DeviceId).then(value => {
                const session = JSON.parse(value);
                if (session) {
                    this.app.Login = session.Login;
                    this.app.TokenId = session.TokenId;
                    this.app.HOTPKey = session.HOTP;
                } else {
                    this.app.clearSession();
                }
                this.app.getSettings().then(result => {
                    if (result) {
                        this.start();
                    }
                });
            });
        });
        this.checkInternetConnection();
    }

    Command(Type, Payload, noLoader?: boolean): Promise<any> {
        const Command = new Request();
        Command.CorrelationId = `${Type}_${(Math.random() * (999)).toString()}`;
        Command.Payload.Type = Type;
        Command.Payload.Payload = Payload;
        this.sendMessage(Command, true, noLoader);
        return new Promise<any>((resolve, reject) => {
            const sub = this.messages.subscribe(result => {
                if (result.CorrelationId === Command.CorrelationId) {
                    if (result.Type === 'Response') {
                        resolve(result.Payload);
                    } else {
                        const {Payload: {Code, Message}} = result;
                        this.app.say('warn', 'Error: ' + Code + (Message ? ' ' + Message : ''));
                        reject(Code + (Message ? ' ' + Message : ''));
                    }
                    sub.unsubscribe();
                }
            });
        });
    }

    checkInternetConnection() {
        clearInterval(this.internetConnectionInterval);
        this.internetConnectionInterval = setInterval(() => {
            if (window.navigator.onLine === false) {
                if (this.app.Authorized) {
                    this.app.say('warn', 'No Internet Connection', 10000, null, null, 'OK');
                    this.app.Authorized = false;
                }
            } else {
                if (!this.app.Authorized && this.app.HOTPKey && this.app.Login && this.app.TokenId) {
                    this.app.say('accent', 'Reconnecting, trying to authorize ...');
                    this.start();
                } else if (!this.app.HOTPKey || !this.app.Login || !this.app.TokenId) {
                    if (this.app.Authorized) {
                        this.app.clearAppData();
                    }
                }
            }
        }, 5000);
    }

    // region Auth
    login(login: string, password: string) {
        const interval = setInterval(() => {
            if (!this.isConnected) {
                this.start();
            }
            if (this.isConnected && this.app.DeviceId) {
                clearInterval(interval);
                this.app.generateRSAKey().then(key => {
                    const hash = hmac_sha1(password, this.app.DeviceId);
                    const authMessage = {} as Payload;
                    authMessage.CorrelationId = 'Login_' + ((Math.random() * (999)).toString());
                    authMessage.TimeStamp = new Date().toJSON();
                    authMessage.Type = MessageTypes.Login;
                    authMessage.Payload = {
                        Login: login,
                        Password: hash,
                        DeviceId: this.app.DeviceId,
                        Encrypted: this.app.settings.encrypted,
                        PublicKey: this.app.b64EncodeUnicode(JSON.stringify(key, null, 2))
                    };
                    const auth = this.messages.subscribe(data => {
                        if (data.CorrelationId === authMessage.CorrelationId) {
                            if (data.Type === MessageTypes.AuthResult) {
                                this.app.Login = login;
                                this.setSessionData(data);
                            } else if (data.Type === 'Error' && data.Payload.Code === 'UserAlreadyAuthenticated') {
                                this.app.Authorized = true;
                                if (this.router.url === '/') {
                                    setTimeout(() => {
                                        this.app.navigate('/home');
                                    }, 100);
                                }
                            }
                            auth.unsubscribe();
                        }
                    });
                    this.sendMessage(authMessage, false);
                });
            }
        }, 100);
    }

    reAuth() {
        const interval = setInterval(() => {
            if (!this.isConnected) {
                this.start();
            }
            if (this.isConnected && this.app.DeviceId) {
                clearInterval(interval);
                this.app.generateRSAKey().then(key => {
                    const reAuthMessage = {} as Payload;
                    reAuthMessage.CorrelationId = 'ReAuth_' + ((Math.random() * (999)).toString());
                    reAuthMessage.TimeStamp = new Date().toJSON();
                    reAuthMessage.Type = MessageTypes.ReAuth;
                    reAuthMessage.Payload = {
                        TokenId: this.app.TokenId,
                        Encrypted: this.app.settings.encrypted,
                        DeviceId: this.app.DeviceId,
                        PublicKey: this.app.b64EncodeUnicode(JSON.stringify(key, null, 2))
                    };
                    const reAuth = this.messages.subscribe(data => {
                        if (data.CorrelationId === reAuthMessage.CorrelationId) {
                            if (data.Type === MessageTypes.ReAuthResult) {
                                this.setSessionData(data);
                            } else if (data.Type === 'Error' && data.Payload.Code === 'UserAlreadyAuthenticated') {
                                this.app.Authorized = true;
                                if (this.router.url === '/') {
                                    this.app.navigate('/home');
                                }
                            }
                            reAuth.unsubscribe();
                        }
                    });
                    this.sendMessage(reAuthMessage, false);
                });
            }
        }, 100);
    }

    setSessionData(data) {
        this.app.setSession('MessageCount_' + this.app.DeviceId, JSON.stringify({
            MessageKeyCount: 0
        }));
        this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.EncryptedKey)).then(decrypt => {
            this.app.importAES(this.app.textDecode(new Uint8Array(decrypt)));
        });
        this.app.decryptRSA(this.app.base64ToArrayBuffer(data.Payload.HOTPKey)).then(decrypt => {
            const days = data.Payload.SessionExpire.split('.');
            const time = data.Payload.SessionExpire.slice(data.Payload.SessionExpire.indexOf('.') + 1).split(':');
            this.sessionTTL = ((Number(time[2]) * 1000) + (Number(time[1]) * 60000) + ((Number(time[0]) * 60000) * 60) +
                (days.length > 1 ? ((Number(days[0]) * 60000) * 60) * 24 : 0)) - 90000;
            this.app.TokenId = data.Payload.TokenId;
            this.app.HOTPKey = this.app.textDecode(new Uint8Array(decrypt));
            this.app.setSession('Admin_' + this.app.DeviceId, JSON.stringify({
                Login: this.app.Login,
                TokenId: data.Payload.TokenId,
                HOTP: this.app.HOTPKey
            }));
            document.cookie = 'FileAccessCookie' + '=' + (data.Payload.FileAccessCookie || '') + '; path=/';
            this.getPermissions();
            this.eventSubscribe();
            this.app.Authorized = true;
            if (this.router.url === '/') {
                this.app.navigate('/home');
            }
        });
    }

    logOut() {
        const logOutMessage = {} as Payload;
        logOutMessage.CorrelationId = 'LogOut_' + ((Math.random() * (999)).toString());
        logOutMessage.TimeStamp = new Date().toJSON();
        logOutMessage.Type = MessageTypes.Logout;
        logOutMessage.Payload = {};
        this.sendMessage(logOutMessage, this.app.settings.encrypted);
        const timeout = setTimeout(() => {
            if (this.app.Authorized) {
                this.app.clearSession();
                sub.unsubscribe();
            }
        }, 1000);
        const sub = this.messages.subscribe(result => {
            if (result.Type === MessageTypes.LogoutResult) {
                clearTimeout(timeout);
                this.app.clearSession();
            }
            sub.unsubscribe();
        });
    }

    timeOfSession(type: string) {
        if (type !== MessageTypes.Pong && type !== MessageTypes.ReAuth && type !== MessageTypes.Logout && this.sessionTTL) {
            clearTimeout(this.app.sessionTimeOut);
            clearTimeout(this.SessionValidateInterval);
            this.app.SessionExpire = new Date(new Date().getTime() + this.sessionTTL).toJSON();
            this.app.log('bold', 'Time of session: ' + new Date(new Date().getTime() + this.sessionTTL).toLocaleTimeString() + ' (' + this.sessionTTL + 'ms)');
            this.app.sessionTimeOut = setTimeout(() => {
                clearTimeout(this.app.sessionTimeOut);
                const dialog = this.app.dialogue('TimeOut', 'schedule',
                    'Session will expire', null, null, {Submit: 'Extend session'});
                dialog.afterOpened().subscribe(() => {
                    this.app.log('warn', 'Session will expire');
                    dialog.componentInstance.TimeOut = 59;
                    dialog.componentInstance.TimeOutInterval = setInterval(() => {
                        dialog.componentInstance.TimeOut -= 1;
                        if (dialog.componentInstance.TimeOut <= 0) {
                            clearInterval(dialog.componentInstance.TimeOutInterval);
                            this.app.dialog.getDialogById('TimeOut-dialog').close();
                        }
                    }, 1000);
                });
                dialog.afterClosed().subscribe(() => {
                    clearInterval(dialog.componentInstance.TimeOutInterval);
                    if (dialog.componentInstance.Submit) {
                        this.sessionProlongation();
                    } else if (this.app.SessionExpire > new Date().toJSON()) {
                        this.app.log('warn', 'Time out session');
                        this.logOut();
                    } else {
                        this.app.log('warn', 'Time out session');
                        this.app.clearSession();
                    }
                });
            }, this.sessionTTL);
        }
    }

    getPermissions() {
        const GetPermissions = {} as Payload;
        GetPermissions.CorrelationId = 'GetPermission_' + ((Math.random() * (999)).toString());
        GetPermissions.TimeStamp = new Date().toJSON();
        GetPermissions.Type = MessageTypes.GetPermissions;
        GetPermissions.Payload = {};
        const sub = this.messages.subscribe(result => {
            if (result.CorrelationId === GetPermissions.CorrelationId) {
                if (result.Type === MessageTypes.GetPermissions) {
                    this.app.AuthId = result.Payload.AuthId;
                    this.app.Permissions = [...new Set<number>(result.Payload.Permissions.reduce((arr: number[], item) => {
                        let permission: number = item.PermissionId;
                        arr.push(permission);
                        return arr;
                    }, []))];
                    this.app.Roles = [...new Set<number>(result.Payload.Roles.reduce((arr: number[], item) => {
                        let role: number = item.RoleId;
                        arr.push(role);
                        return arr;
                    }, []))];
                    // if (!this.app.Permissions.includes(527)) {
                    //   this.app.say('warn', 'No Access', 100, null, null, 'OK');
                    //   this.app.clearSession();
                    //   this.logOut();
                    // }
                    sub.unsubscribe();
                }
            }
        });
        this.sendMessage(GetPermissions, true);
    }

    sessionProlongation() {
        const SessionProlongation = {} as Payload;
        SessionProlongation.CorrelationId = 'SessionProlongation_' + ((Math.random() * (999)).toString());
        SessionProlongation.TimeStamp = new Date().toJSON();
        SessionProlongation.Type = MessageTypes.SessionProlongation;
        SessionProlongation.Payload = {};
        const sub = this.messages.subscribe(result => {
            if (result.CorrelationId === SessionProlongation.CorrelationId) {
                if (result.Type === MessageTypes.SessionProlongation) {
                    this.app.SessionExpire = new Date(new Date().getTime() + this.sessionTTL).toJSON();
                    document.cookie = 'FileAccessCookie' + '=' + (result.Payload.FileAccessCookie || '') + '; path=/';
                    this.app.log('warn', 'Session Extended');
                    sub.unsubscribe();
                }
            }
        });
        this.sendMessage(SessionProlongation, true);
    }

    sessionValidate(): Promise<any> {
        return new Promise<any>((resolve, reject) => {
            const SessionValidate = {} as Payload;
            SessionValidate.CorrelationId = 'SessionValidate_' + ((Math.random() * (999)).toString());
            SessionValidate.TimeStamp = new Date().toJSON();
            SessionValidate.Type = MessageTypes.SessionValidate;
            SessionValidate.Payload = {};
            const sub = this.messages.subscribe(result => {
                if (result.CorrelationId === SessionValidate.CorrelationId) {
                    if (result.Type === MessageTypes.SessionValidate) {
                        resolve(result.Payload);
                        sub.unsubscribe();
                    } else {
                        reject('Error');
                    }
                }
            });
            this.sendMessage(SessionValidate, true, true);
        });
    }

    ping() {
        const PingMessage = {} as Payload;
        PingMessage.CorrelationId = 'Ping_' + ((Math.random() * (999)).toString());
        PingMessage.TimeStamp = new Date().toJSON();
        PingMessage.Type = MessageTypes.Ping;
        PingMessage.Payload = {
            TimeStamp: new Date().toJSON(),
        };
        this.sendMessage(PingMessage, this.app.Authorized, true);
    }

    pong(CorrelationId) {
        const PongMessage = {} as Payload;
        PongMessage.CorrelationId = CorrelationId;
        PongMessage.TimeStamp = new Date().toJSON();
        PongMessage.Type = MessageTypes.Pong;
        PongMessage.Payload = {
            TimeStamp: new Date().toJSON(),
        };
        this.sendMessage(PongMessage, this.app.Authorized, true);
    }

    ConfirmOperation(data) {
        const title = data.Payload.Type ===
        'Token' ? 'Your confirmation code from token ' + data.Payload.AdditionalData.TokenName :
            'Your confirmation code send to ' + '+ * *** *** ' + data.Payload.AdditionalData.LastPhoneNumber;
        const dialog = this.app.dialogue('InputRequest', 'contactless',
            title, null, null,
            {
                width: '20%',
                InputRequest: 'Confirmation code',
                Submit: 'Submit'
            });
        dialog.afterClosed().subscribe(() => {
            if (dialog.componentInstance.Submit) {
                const requireConfirm = this.messages.subscribe(result => {
                    if (result.CorrelationId === data.CorrelationId) {
                        if (result.Type === MessageTypes.Error) {
                            this.ConfirmOperation(data);
                            requireConfirm.unsubscribe();
                        }
                    }
                });
                const ConfirmOperation = {} as Payload;
                ConfirmOperation.CorrelationId = data.CorrelationId;
                ConfirmOperation.TimeStamp = new Date().toJSON();
                ConfirmOperation.Type = MessageTypes.ConfirmOperation;
                ConfirmOperation.Payload = {
                    OperationCorrelationId: data.Payload.OperationCorrelationId,
                    ConfirmCode: dialog.componentInstance.InputRequestForm.get('InputRequest').value
                };
                this.sendMessage(ConfirmOperation, this.app.Authorized);
            } else {
                const CancelConfirmOperation = {} as Payload;
                CancelConfirmOperation.CorrelationId = data.CorrelationId;
                CancelConfirmOperation.TimeStamp = new Date().toJSON();
                CancelConfirmOperation.Type = MessageTypes.CancelConfirmOperation;
                CancelConfirmOperation.Payload = {
                    OperationCorrelationId: data.Payload.OperationCorrelationId
                };
                this.sendMessage(CancelConfirmOperation, this.app.Authorized);
            }
        });
    }

    // endregion

    // region Events
    eventSubscribe(EventMask?: [string]) {
        const eventMessage = {} as Payload;
        eventMessage.CorrelationId = 'EventsSubscribe_' + ((Math.random() * (999)).toString());
        eventMessage.TimeStamp = new Date().toJSON();
        eventMessage.Type = MessageTypes.Subscribe;
        eventMessage.Payload = {
            EventMask: EventMask ? EventMask : ['.*']
        };
        this.sendMessage(eventMessage, true);
    }

    // eventUnsubscribe(EventMask?: [string]) {
    //   const eventMessage = {} as Payload;
    //   eventMessage.CorrelationId = 'EventsUnsubscribe_' + ((Math.random() * (999)).toString());
    //   eventMessage.TimeStamp = new Date().toJSON();
    //   eventMessage.Type = MessageTypes.Unsubscribe;
    //   eventMessage.Payload = {
    //     EventMask: EventMask ? EventMask : ['.*']
    //   };
    //   this.sendMessage(eventMessage, true);
    // }
    //
    // eventUnsubscribeAll() {
    //   const eventMessage = {} as Payload;
    //   eventMessage.CorrelationId = 'EventsUnsubscribeAll_' + ((Math.random() * (999)).toString());
    //   eventMessage.TimeStamp = new Date().toJSON();
    //   eventMessage.Type = MessageTypes.Unsubscribe;
    //   eventMessage.Payload = {};
    //   this.sendMessage(eventMessage, true);
    // }

    // endregion

    // region Socket
    public start(): void {
        this.reconnectInterval = this.app.settings.ws_config.reconnectInterval; // pause between connections
        this.reconnectAttempts = this.app.settings.ws_config.reconnectAttempts; // number of connection attempts
        this.config = {
            url: this.app.settings.ws_config.url,
            closeObserver: {
                next: () => {
                    this.websocket = null;
                    this.connection.next(false);
                }
            },
            openObserver: {
                next: () => {
                    this.connection.next(true);
                }
            }
        };
        this.websocket = new WebSocketSubject(this.config);
        this.status = new Observable<boolean>((observer) => {
            this.connection = observer;
        }).pipe(share(), distinctUntilChanged());
        this.messages = new Subject<any>();
        this.events = new Subject<any>();
        this.messagesSub = null;
        this.eventsSub = null;
        this.statusSub = null;
        this.statusSub = this.status.subscribe((isConnected) => {
            this.isConnected = isConnected;
            this.app.log('h3', 'WebSocket connected: ' + isConnected);
            if (!this.reconnection && !isConnected && this.app.SessionExpire > new Date().toJSON()) {
                this.reconnect();
                this.app.log('bold', 'reconnect...');
            } else if (this.app.SessionExpire < new Date().toJSON()) {
                this.app.clearSession();
            }
            if (isConnected === true && this.app.HOTPKey && this.app.Login && this.app.TokenId) {
                this.reAuth();
            }
        });
        this.messagesSub = this.messages.subscribe({
            next: (data: any) => {
                this.serverTime = data.Payload.ServerTime ? data.Payload.ServerTime : data.TimeStamp;
                this.app.log('res', `${data.Type.toUpperCase()} ${data.CorrelationId}`, data);
                if (data.Type === MessageTypes.Error) {
                    switch (data.Payload.Code) {
                        case 'SessionAlreadyAnonymous': {
                            this.app.clearAppData();
                            break;
                        }
                        case 'NotImplemented': {
                            this.app.clearAppData();
                            break;
                        }
                        case 'InvalidRequest': {
                            this.app.log('warn', data.Payload.Message);
                            break;
                        }
                        case 'InvalidUserNameOrPassword': {
                            this.app.say('warn', 'Invalid Login Or Password', 5, undefined, 'right');
                            break;
                        }
                        case 'UserNotFound': {
                            this.app.say('warn', 'User not found', 5, undefined, 'right');
                            break;
                        }
                        case 'UserAlreadyAuthenticated': {
                            this.app.Authorized = true;
                            break;
                        }
                        case 'InvalidMessageCode': {
                            this.app.clearSession();
                            this.stop(false);
                            break;
                        }
                        case 'TokenInvalidTokenId': {
                            this.app.clearSession();
                            this.stop(false);
                            break;
                        }
                        case 'TokenNotFound': {
                            this.app.clearSession();
                            this.stop(false);
                            break;
                        }
                        case 'InsufficientPermission': {
                            this.app.say('warn', 'Error: Insufficient Permission',
                                10, undefined, undefined, 'OK');
                            break;
                        }
                        case '2faNotConfigured': {
                            this.app.say('warn', 'Two Factor Authentication: Not Configured',
                                10, undefined, undefined, 'OK');
                            break;
                        }
                        case '2faOperationNotFound': {
                            this.app.say('warn', 'Two Factor Authentication: Operation Not Found',
                                10, undefined, undefined, 'OK');
                            break;
                        }
                        case '2faRenewNotAvailable': {
                            this.app.say('warn', 'Two Factor Authentication: Renew Not Available',
                                10, undefined, undefined, 'OK');
                            break;
                        }
                        case '2faOperationCanceled': {
                            this.app.say('warn', 'Two Factor Authentication: Operation Canceled',
                                10, undefined, undefined, 'OK');
                            break;
                        }
                        case '2faError': {
                            this.app.say('warn', 'Two Factor Authentication: Error',
                                10, undefined, undefined, 'OK');
                            break;
                        }
                        case '2faConfirmationCodeIsInvalid': {
                            this.app.say('warn', 'Two Factor Authentication: Confirmation Code Is Invalid',
                                10, undefined, undefined, 'OK');
                            break;
                        }
                        default: {
                            this.app.log('error', 'Error: ', data.Payload);
                            this.app.say('warn', 'Error: ' + data.Payload.Code + ' ' + data.Payload.Message,
                                10, undefined, undefined, 'OK');
                            break;
                        }
                    }
                }
                if (data.Type === MessageTypes.Ping) {
                    this.pong(data.CorrelationId);
                    this.pingTime = data.Payload.Timestamp;
                }
                if (data.Type === MessageTypes.Pong) {
                    // public DateTime Timestamp { get; set; }
                    // public string SessionId { get; set; }
                    // public long AuthId { get; set; }
                }
                if (data.Type === MessageTypes.RequireConfirm) {
                    this.ConfirmOperation(data);
                }
                if (data.Type !== MessageTypes.Ping &&
                    data.Type !== MessageTypes.Pong &&
                    data.Type !== MessageTypes.Subscribe) {
                    this.app.isLoaded = false;
                }
            },
            error: (error: ErrorEvent) => {
                if (this.websocket) {
                    // this.reconnect();
                    this.app.log('error', 'WebSocket_ERROR!', error);
                    this.app.say('warn', 'Connection error, retry later...', 10000, null, null, 'OK');
                }
            },
            complete: () => {
                this.messagesSub.unsubscribe();
                this.app.log('warn', 'Messages_COMPLETE!');
            }
        });
        this.eventsSub = this.events.subscribe({
            next: (data: any) => {
                this.serverTime = data.Payload.ServerTime ? data.Payload.ServerTime : data.TimeStamp;
                this.app.log('res', 'EVENT:', data);
                const {Payload: {Type}} = data;
                switch (Type) {
                    case EventTypes.ProcessAddEvent : {
                        this.app.say('accent', 'Added new process: ' +
                            data.Payload.Payload.Process.Name + (data.Payload.Payload.Process.Description ? ' - ' +
                                data.Payload.Payload.Process.Description : null), 10, 'bottom', 'right');
                        break;
                    }
                    case EventTypes.NewTicketQuestionEvent : {
                        this.app.say('accent', 'Received a new message from the merchant', 10, 'bottom', 'right');
                        break;
                    }
                    case EventTypes.NewTicketAnswerEvent : {
                        break;
                    }
                    case EventTypes.NewTicketEvent : {
                        this.app.say('accent', 'Received a new appeal from the merchant', 10, 'bottom', 'right');
                        break;
                    }
                    case EventTypes.InProcessTicketEvent : {
                        // this.app.say('accent', '' + data.Payload.Payload, 10, 'bottom', 'right');
                        break;
                    }
                    case EventTypes.WaitTicketEvent : {
                        // this.app.say('accent', '' + data.Payload.Payload , 10, 'bottom', 'right');
                        break;
                    }
                    case EventTypes.CompletedTicketEvent : {
                        // this.app.say('accent', '' + data.Payload.Payload, 10, 'bottom', 'right');
                        break;
                    }
                    case EventTypes.CanceledTicketEvent : {
                        // this.app.say('accent', '' + data.Payload.Payload , 10, 'bottom', 'right');
                        break;
                    }
                    case EventTypes.DeleteTicketMessageEvent : {
                        // this.app.say('accent', '' + data.Payload.Payload, 10, 'bottom', 'right');
                        break;
                    }
                    case EventTypes.NewMerchantEvent : {
                        // this.app.say('accent', '' + data.Payload.Payload, 10, 'bottom', 'right');
                        break;
                    }
                    case EventTypes.NewOperatorEvent : {
                        // this.app.say('accent', '' + data.Payload.Payload, 10, 'bottom', 'right');
                        break;
                    }
                    case EventTypes.NewWebsiteEvent : {
                        // this.app.say('accent', '' + data.Payload.Payload, 10, 'bottom', 'right');
                        break;
                    }
                    case EventTypes.NotificationEvent : {
                        // this.app.say('accent', 'Received a new notification - ' + JSON.stringify(data.Payload.Payload, null, 2), 10, 'bottom', 'right');
                        break;
                    }
                    default : {
                        this.app.say('accent', 'Received a new event: ' + JSON.stringify(data.Payload.Payload, null, 2), 10, 'bottom', 'right');
                        break;
                    }
                }
            },
            complete: () => {
                this.eventsSub.unsubscribe();
                this.app.log('warn', 'Events_COMPLETE!');
            }
        });
        this.websocket.subscribe({
            next: (data: any) => {
                if (data.Encrypted) {
                    this.app.decryptAES(data.Payload, data.Nonce).then(result => {
                        const response = JSON.parse(this.app.textDecode(new Uint8Array(result)));
                        if (response.Type === MessageTypes.Event) {
                            this.events.next(response);
                        } else {
                            this.messages.next(response);
                        }
                    });
                } else {
                    const response = JSON.parse(this.app.b64DecodeUnicode(data.Payload));
                    if (response.Type === MessageTypes.Event) {
                        this.events.next(response);
                    } else {
                        this.messages.next(response);
                    }
                }
            },
            error: (error: Event) => this.messages.error(error)
        });
    }

    public sendMessage(data: Request | Payload, encrypted: boolean, noLoader?: boolean): void {
        const interval = setInterval(() => {
            if (!this.isConnected) {
                this.start();
            }
            if (this.isConnected && this.app.DeviceId) {
                clearInterval(interval);
                let sendMessage;
                data.TTL = data.TTL ? data.TTL : this.app.settings.commandTimeOut;
                if (data.Type !== MessageTypes.Login) {
                    if (encrypted) {
                        this.app.getMessageKey(this.app.HOTPKey).then(messageCount => {
                            const nonce = window.crypto.getRandomValues(new Uint8Array(12));
                            const additional = {
                                MessageCode: messageCount.Key,
                                MessageKeyCount: messageCount.Count,
                                StartHOTP: this.app.HOTPKey.slice(0, 4),
                                EndHOTP: this.app.HOTPKey.slice(this.app.HOTPKey.length - 4)
                            };
                            this.app.encryptAES(JSON.stringify(data), nonce, JSON.stringify(additional)).then(result => {
                                sendMessage = {
                                    AdditionalData: this.app.b64EncodeUnicode(JSON.stringify(additional)),
                                    Payload: this.app.arrayBufferToBase64(result),
                                    Encrypted: encrypted,
                                    Nonce: this.app.arrayBufferToBase64(nonce)
                                };
                                this.timeOfSession(data.Type);
                                this.websocket.next(sendMessage);
                                this.app.log('req', `${data.Type.toUpperCase()} ${data.CorrelationId} (${messageCount.Count})`, data);
                                if (!noLoader) {
                                    this.app.isLoaded = true;
                                }
                            });
                        });
                    } else {
                        this.app.getMessageKey(this.app.HOTPKey).then(messageCount => {
                            const additional = {
                                MessageCode: messageCount.Key,
                                MessageKeyCount: messageCount.Count,
                            };
                            sendMessage = {
                                AdditionalData: this.app.b64EncodeUnicode(JSON.stringify(additional)),
                                Payload: this.app.b64EncodeUnicode(JSON.stringify(data)),
                            };
                            this.timeOfSession(data.Type);
                            this.websocket.next(sendMessage);
                            this.app.log('req', `${data.Type.toUpperCase()} ${data.CorrelationId} (${messageCount.Count})`, data);
                        });
                    }
                } else {
                    sendMessage = {
                        Payload: this.app.b64EncodeUnicode(JSON.stringify(data))
                    };
                    this.timeOfSession(data.Type);
                    this.websocket.next(sendMessage);
                    this.app.log('req', `${data.Type.toUpperCase()} ${data.CorrelationId}`, data);
                }
            }
        }, 100);
    }

    public stop(disconnect?: boolean): void {
        if (disconnect) {
            this.reconnectInterval = 0;
            this.reconnectAttempts = 0;
        }
        if (this.websocket) {
            this.messages.complete();
            this.events.complete();
            this.websocket.unsubscribe();
            this.websocket = null;
            this.connection.next(false);
        }
    }

    private reconnect(): void {
        this.reconnection = interval(this.reconnectInterval)
            .pipe(takeWhile((v, index) => index < this.reconnectAttempts && !this.websocket));
        this.reconnection.subscribe({
            next: () => {
                if (this.sessionTTL > 0) {
                    this.start();
                } else {
                    this.logOut();
                    this.stop(false);
                }
            },
            complete: () => {
                this.reconnection = null;
                if (!this.websocket) {
                    this.messages.complete();
                    this.connection.next(false);
                    this.app.log('warn', 'reconnecting failure');
                }
            }
        });
    }

    // endregion

}
