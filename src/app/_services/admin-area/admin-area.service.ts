import {Injectable} from '@angular/core';
import {WebSocketService} from '../web-socket/web-socket.service';
import {Command} from '../web-socket/socket-model';
import {AppService} from '../app/app.service';
import {HttpClient} from '@angular/common/http';
import {MatTableDataSource} from '@angular/material/table';
import {FormGroup} from '@angular/forms';

export interface Merchant {
  Id: number;
  AdminId: number;
  Name: string;
  Company: string;
  CompanyEng: string;
  AgreementNumber: string;
  AgreementDate: string;
  INN: string;
  OKPP: string;
  OGRN: string;
  License: string;
  DirectorName: string;
  DirectorSurname: string;
  Domain: string;
  Phone: string;
  Email: string;
  EmailForReporting: string;
  IgnoreBalancesControl: boolean;
  Enabled: boolean;
  AdditionalInfo: string;
  Created: string;
  Updated: string;
  ViewAgreementDate?: string;

  UnreadMessage?: number;

  TicketSource?: MatTableDataSource<Ticket>;
  WebsiteSource?: MatTableDataSource<Auth>;
  OperatorSource?: MatTableDataSource<Operator>;
  TransactionSource?: MatTableDataSource<Transaction>;
  RouteSource?: MatTableDataSource<PaymentRoute>;
  CheckoutSource?: MatTableDataSource<CheckoutPage>;
  LimitsSource?: MatTableDataSource<Indicator>;
  ProviderSource?: MatTableDataSource<Provider>;
  PermissionRolesSource?: MatTableDataSource<PermissionRole>;

  expandedWebsite?: Auth;
  expandedTicket?: Ticket;
  expandedTransaction?: Transaction;
  expandedRoute?: PaymentRoute;
}

export interface Auth {
  Name: string;
  Surname: string;
  FailedUrl: string;
  SuccessUrl: string;
  AuthId: number;
  MercId: number;
  Enabled: boolean;
  EcomAllowed: boolean;
  HybridAllowed: boolean;
  ClientPublicKey: string;
  AdditionalData: string;
  Created: string;
  Updated: string;
  MethodSource?: MatTableDataSource<AuthMethod>;
}

export interface Operator {
  AuthId: number;
  MercId: number;
  Name: string;
  Surname: string;
  Email: string;
  Phone: string;
  Enabled: boolean;
  AdditionalData: string;
  Created: string;
  Updated: string;
}

export interface Director {
  AuthId: number;
  Id: number;
  FirstName: string;
  LastName: string;
  Email: string;
  Phone: string;
  Enabled: boolean;
  AdditionalData: string;
  Created: string;
  Updated: string;
  JobTitle: string;
}

export interface AccountingType {
  AccountingTypeId: number;
  Name: string;
  Enabled: string;
  Description: string;
}

export interface Account {
  AccountId: number;
  AccountType: string;
  AccountingType: string;

  Name: string;

  MercId: number;
  Gate: string;

  RestAmount: any;
  ExecutiveAmount: any;
  Currency: string;
  MinorUnits: number;

  Acquiring: boolean;
  Payouts: boolean;
  WireTransfers: boolean;
  Enabled: boolean;
}

export interface Terminal {
  Id: number;
  MercId: number;
  TerminalId: number;
  ProviderId: number;
  TerminalName: string;
  TerminalAccessId: number;
  AccessName: string;
  Name: string;
  Created: string;
  Updated: string;
  Gate: string;
  Currency: string;
  PrivateSettings: string;
  PublicSettings: string;
  AccountId: number;
  ChargebackAccountId: number;
  RollingReserveAccountId: number;
  DaysReserve: number;
  FraudSettingId: number;
  Enabled: boolean;
  Attributes: any;
}

export interface GateAccess {
  Created: string;
  Enabled: boolean;
  Gate: string;
  Id: number;
  MercId: number;
  Name: string;
  State: string;
  Updated: string;
}

export interface FeeGroupMerchant {
  Id: number;
  Name: string;
  Email: string;
  HasRates: boolean;
}

export interface FeeGroup {
  Id: number;
  MercId: number;
  TerminalId: number;
  Gate: string;
  Currency: string;
  Operation: string;
  FeeType: string,
  Status: string,
}

export interface FeeRate {
  Id: number;
  FeeGroupId: number;
  Order: number;
  Rate: number;
  RateMode?: string;
  Min?: number;
  MinMode?: string;
  Max?: number;
  MaxMode?: string;
  Fix?: number;
  FixMode?: string;
  RoundingMode: string;
  RoundingDigit: number;
  Comment: string;
  Conditions?: FeeCondition[];
}

export interface FeeCondition {
  PropName: string,
  Operator: string;
  Value: any;
}

export interface CommonFee {
  Id: number;
  Name: string;
  Formula: number;
  BeginDate: string;
  EndDate: string;
  MercId?: number,
  AuthId?: number,
  Operation: string,
  PaymentSystem: string,
  Gate: string,
  Channel: string,
  Currency: string,
  Country: string,
  RateData: RateData[]
}

export interface RateData {
  Rate: string;
  Min?: string;
  Max?: string;
  Fix?: string;
  Currency?: string;
  RightOperator?: string;
  LeftOperator?: string;
  LeftAmount?: number;
  RightAmount?: number;
}

export interface Rate {
  Id: number;
  SettingId: number;
  Name: string;
  Rate: string;
  Min: string;
  Max: string;
  BeginAmount: string;
  EndAmount: string;
  Currency: string;
  RightOperator: string;
  LeftOperator: string;
  Formula: string;
  BeginDate: string;
  EndDate: string;
  RateData: RateData[];
  TimeOfAction?;
}

export interface Api {
  Id: number;
  Json: string;
}

export interface Fraud {
  Id: number;
  Name: string;
  Description: string;
  MercId: number;
  Settings: string;
}

export interface Order {
  ToolzoId: number;
  TransactionId: string;
  OrderId: string;
  Website: string;
  MerchantId: number;
  DateTime: string;
  ExecDateTime: string;
  UpdateDateTime: string;
  Amount: any;
  TotalFee?: any;
  State: string;
  StatusDescription: string;
  AdditionalInfo: object;
  Rrn: string;
  Arn: string;
  Provider: string;
  Channel: string;
  Currency: string;
  Terminal: string;
  PaymentSystem: string;
  PaymentMethod: string;
  Description: string;
  CardNumber: string;
  CardHolder: string;
  Country: string;
  CardHolderEmail: string;
  CardHolderPhone: string;
  CardIssuingBank: string;
  Eci: string;
  IpAddress: string;
}

export interface Chargeback {
  CaseId: string;
  Amount: number;
  ClaimType: string;
  Code: string;
  CreationDate: string;
  Currency: string;
  Deadline: string;
  TransactionDate: string;
  TransactionId: string;
  Category: string;
  AcquiringFee: number;
  AcquiringFeeCurrency: string;
  Fee: number;
  FeeCurrency: string;
  MercId: number;
  AuthId: number;
  Order?: Order;
  Errors: [];
}

export interface Ticket {
  Id: number;
  AuthId: number;
  OperatorName: string;
  MercId: number;
  MerchantName: string;
  Website: string;
  WorkId: string;
  WorkName: string;
  Type: string;
  Reason: string;
  Status: string;
  Description: string;
  Created: string;
  Updated: string;
  UnreadedCount: number;
  AdditionalData: any;
  Messages?: TicketMessage[];
  Files?: File[];
}

export interface TicketMessage {
  Id: number;
  TicketId: number;
  AuthId: number;
  From: string;
  Text: string;
  Created: string;
  Files: File[];
  MerchantReaded: boolean;
  SupportReaded: boolean;
  Time?: string;
}

export interface File {
  StoreId: string;
  FileName: string;
  FileType?: string;
  Description?: string;
  FileLink?: string;
  DateTime?: string;
}

export interface Transaction {
  AdditionalInfo: any;
  DateTime: string;
  ExecDateTime: string;
  TransactionId: string;
  OrderId: string;
  Website: string;
  TransactionMethod: string;
  State: string;
  PaymentSystem: string;
  CardNumber: string;
  Eci: string;
  MerchantId: number;
  ToolzoId: number;
  StatusDescription: string;
  UpdateDateTime: string;
  Provider: string;
  Terminal: string;
  Description: string;
  CardHolder: string;
  CardHolderEmail: string;
  CardHolderPhone: string;
  Country: string;
  CardIssuingBank: string;

  FixFee?: any;
  PercentFee?: any;

  PaymentMethod: string;
  Channel: string;
  IpAddress: string;
  Arn: string;
  Rrn: string;

  Amount: {
    Value: any;
    Currency: string;
    MinorUnits: number;
  };
  TotalFee: {
    Value: any;
    Currency: string;
    MinorUnits: number;
    Rate: number,
    Fix: number,
  };
  RollingReserve: {
    Value: any;
    Currency: string;
    MinorUnits: number;
  };
  CreationDate: string;
  Status: string;
  Direction: string;
  Place: string;
  Purpose: string;
  Details: { Order: number, Name: string, Type: string, Value: any }[];
}

export interface Indicator {
  Id?: number,
  MercId: number,
  Enabled: boolean,
  OperType?: string
  Terminal?: number,
  Gate?: string,
  PaymentSystem?: string,
  Channel?: string,
  Currency?: string,
  CardNumber?: string
  Limit?: Limit;
}

export interface Limit {
  Id: number,
  IndicatorId: number,
  Type: string,
  Days: number,
  InitDate: string
  PeriodStart: string,
  PeriodEnd: string,
  CurrentAmount: any,
  MaxAmount: any,
  MinAmount: any,
  LimitAmount: any
}

export interface SMS {
  DateTime: string;
  GateName: string;
  Phone: string;
  SmsCId: string;
  Status: string;
  Text: string;
  UpdateDateTime: string;
}

export interface Scheduled {
  Group: string;
  JobName: string;
  JobAction: string;
  JobContext: string;
  TriggerName: string;
  State: string;
  NextRun: string;
  PrevRun: string;
  NextRunView?: string;
  PrevRunView?: string;
  TTL?: string;
  Triggers: any[];
  TriggerSource?: MatTableDataSource<Scheduled>;
}

export interface Protocol {
  Id: number;
  DateTime: string;
  Note: {
    Value?: {
      Message: string;
    };
    Gate?: string;
    Elapsed?: string;
    Message?: string;
    Errors?: object[];
    Properties?: object;
  };
  Status?: string;
  GateLoaderId?: number;
  RegistryDate?: string;
  Hid?: number;
  ActionId?: number;
}

export interface LoaderProtocol {
  Id: number;
  DateTime: string;
  Status: string;
  Protocols: Protocol[];
  Gate?: string;
  Source?: string;
  Action?: string;
  RegistryId?: number;
  Hid?: number;
}

export interface MerchantProtocol {
  Id: number;
  MercId: number;
  RegistryDate: string;
  DateTime: string;
  Number: string;
  Status: string;
  LastActionId: number;
  Actions: LoaderProtocol[];
}

export interface LoaderTransaction {
  BprDataId: number;
  DetailId: number;
  RegistryDate: string;
  Gate: string;
  GateTransactionId: string;
  Deleted: boolean;
  OrderDate: string;
  ExecDate: string;
  ExternalId: string;
  CardNumber: string;
  Mps: string;
  Amount: any;
  FeeAmount: any;
  Currency: string;
  MinorUnits: number;
  AllData: object;
  MatchedType: string;
  MatchedInfo: object;
  DateTime: string;
  Source: string;
  PayTransactionId: number;
  TransactionId: string;
  AccpTransactionId: number;
}

export interface MerchantTransaction {
  TransactionId: string;
  MercId: number;
  AuthId: number;
  OrderIdId: string;
  Gate: string;
  Matched: true,
  RegistryDate: string;
  Amount: any;
  FeeAmount: any;
  Currency: string;
  MinorUnits: number;
  Rrn: string;
  Mps: string;
  AdditionalInfo: object;
  MatchedType: string;
  MatchedInfo: object;
  GateTransactionId: string;
  AccountingDocumentId: number;
  RegistryId: number;
  ExecDateTime: string;
}

export interface SummaryTransaction {
  Gate: string;
  RegistryDate: string;
  OperType: string;
  Currency: string;
  MinorUnits: number;
  Amount: any;
  FeeAmount: any;
  Provider: any[];
  Our: any[];
}

export interface Report {
  Id: number;
  MercId: number;
  AuthId: number;
  DateTime: string;
  Status: string;
  State: string;
  FileLink: string;
  Name: string;
  OperatorName: string;
  MercName: string;
  ReportGroup: string;
  ReportType: string;
  Settings: {
    MercId: number;
    PeriodEnd: string;
    PeriodStart: string;
    Websites: []
    Currencies: []
    PaymentsSystems: []
    Providers: []
    Terminals: []
    TransactionTypes: []
  };
}

export interface PaymentRout {
  Id: number;
  Name: string;
  PaymentSystem: string;
  Website: string;
  State: 'Blocked' | 'Active' | 'NotConfigured';
  Terminals: {
    Name: string;
    Rules: {
      Type: string;
      Amount: {
        Value: number;
        Currency: string;
        MinorUnits: number;
      };
      Priority: number;
      Period?: 'Day' | 'Week' | 'Month';
    }[];
    Priority: number;
  }[];
  Countries: string[];
  Priority: number;
}

export interface Provider {
  Id: number;
  Name: string;
  Gate: string;
  MercId: number;
  ProviderId: number;
  Status: string;

  Disabled?: boolean;
}

export interface PermissionRole {
  name: string;
  value: boolean;
}

export interface Test {
  Id?: number;
  Name: string;
  Description: string;
  StepByStep: boolean;
  Enabled: boolean;
  Edited?: boolean;

  Cases?: Case[];
  DateExecute?: string;
  CasesSource?: MatTableDataSource<Case>;
}

export interface Case {
  Id: number;
  TestId: number;
  TransactionId: string;
  Name: string;
  Description: string;
  CaseType: 'Positive' | 'Negative';
  Method: string;
  Request: any;
  RequestSchema?: any;
  Response: {
    JSchema: any;
    Values: any | CheckValue[];
    ValuesSource?: MatTableDataSource<CheckValue>;
  };
  LastResult: AutoTesterResult;
  Enabled: boolean;

  DateExecute?: string;
  Result?: string;
  Data?: string;
}

export interface CheckValue {
  CaseId: number;
  Name: string;
  Path: string;
  Type: string;
  Compare: 'Unknown' | 'Equal' | 'NotEqual' | 'IsNullOrEmpty' | 'IsNotNullOrEmpty';
  Value?: string;
}

export interface AccountTransaction {
  AccountId: number;
  Name: string;
  TransactionId: string;
  DocumentId: number;
  Direction: string;
  Delta: any;
  Amount: any;
  OldBalance: any;
  NewBalance: any;
  BalanceType: string;
  Currency: string;
  MinorUnits: number;
  DateTime: string;
  Status: string;
  IsRevoked: boolean;
  Attribute: {};
}

export interface AccountDocument {
  DocumentId: number;
  OwnerId: number;
  DocumentType: string;
  Description: string;
  Status: string;
  DateTime: string;
  Attribute: {};
}

export interface PaymentRoute {
  Id: number;
  Name: string;
  AuthId: number;
  Currency: string;
  PaymentMethodId: number;
  Direction: string;
  Priority: number;

  IsConfigured: boolean;

  State: 'Blocked' | 'Active' | 'NotConfigured';
  Rules: {
    Rule: PaymentRouteRule,
    Provider: string;
    Terminal: Terminal
  }[];

  Website: {
    AuthId: number;
    Name: string;
  };
  PaymentMethod: {
    Id: number;
    Name: string;
    Logo: string;
  };

  rulesDataSource?: MatTableDataSource<{ Rule: PaymentRouteRule, Provider: string; Terminal: Terminal }>;
  Conflict?: boolean;
  MenuTrigger?: boolean;
}

export interface PaymentRouteRule {
  MercId?: number;
  Id: number;
  PaymentRouteId: number;
  TerminalAccessId: number;
  Priority: number;

  PaymentSystems: [];

  CardTypes: [];
  CardCategories: [];

  BinList: [];
  IPCountries: string[];
  IPCountriesView?: string[];
  BinCountries: string[];
  BinCountriesView?: string[];
  CardBanks: [];

  MinAmount: number;
  MaxAmount: number;
  FixAmount: number;

  CardCount: {
    Failed: number;
    Success: number;
    Period: 'Hour' | 'Day' | 'Month';
    FailedCounterId: number;
    SuccessCounterId: number;
  };
  TerminalCount: {
    Failed: number;
    Success: number;
    Period: 'Hour' | 'Day' | 'Month';
    FailedCounterId: number;
    SuccessCounterId: number;
  };

  Conflict?: boolean;
  TerminalAccess?: {
    Id: number;
    Name: string;
  };
}

export interface PaymentRouteTerminal {
  Id: number;
  TerminalAccessId: number;
  Name: string;
  ProviderName: string;
  RouteId: number;
  Rules: PaymentRouteTerminalRule[];
  Priority: number;
  Conflict?: boolean;
}

export interface PaymentRouteTerminalRule {
  Id: number;
  RouteTerminalsId: number;
  Type: 'Min Transaction Amount' | 'Max Transaction Amount' | 'Fix Transaction Amount' | 'Turnover' | 'BIN Allow' | 'BIN Disallow';
  Amount: any;
  Priority: number;
  BinList?: string[];
  Period?: 'Day' | 'Week' | 'Month';
}

export interface PaymentLink {
  Id: number;
  AuthId: number;
  MercId: number;
  Name: string;
  Description: string;
  CreatedDate: string;
  ExpiryDate: string;
  Status: string;
  Amount: any;
  Currency: {
    Code: string;
    MinorUnits: number;
  };
  PaymentMethods: any[];
  IsApiLink: boolean;
  Link: string;

  TransactionSource?: MatTableDataSource<Transaction>;
  expandedTransaction?: Transaction;
}

export interface Country {
  Id: number;
  Alpha2: string;
  Alpha3: string;
  Digital: string;
  HasState: boolean;
  Name: string;
  Enabled: boolean;
}

export interface HistoryData {
  Id: number;
  Action: string;
  AuthId: number;
  MercId: number;
  SessionId: string;
  CorrelationId: string;
  OperationId: string;
  ProcessId: number;
  EntryId: number;
  EntryType: string;
  DateTime: string;
  Data: {
    Data: any;
    Diff: any;
  };
}

export interface BinInfo {
  Bin: number;
  BankName: string;
  Brand: string,
  CountryIso: string,
  Country2Iso: string,
  Country3Iso: number,
  Country: string,
  BinType: string,
  BinLevel: string;
}

export interface BprTemplate {
  Name: string;
  Gate: string;
  FileType: string;
  TerminalIds: number[];
  Currencies: string[];
  FileConfigure: {
    RegExpr: string;
    RegExpExample?: string;
    Path: string;
    WorksheetPosition?: number;
    Encoding?: string;
    Separators?: string[];
    DateFormats?: string[];
  };
  RegistryConfigure: {
    Type: string;
    TimeZone?: string;
    IsPartial: boolean;
    AmountUnits: 'Major' | 'Minor';
    BreakProcessScript: string;
    PreprocessRowSkipScript: string;
    PostprocessRowSkipScript: string;
  };
  Properties: {
    Column: number;
    PropName: string;
    PropType: 'string' | 'datetime' | 'long' | 'decimal' | 'bool';
    Script: string;
    IsCalculate: boolean;
  }[];
  OperTypes: {
    Order: string;
    OperType: string;
    Script: string;
    Mapping: {
      GateTransactionId: string;
      OrderDate: string;
      ExecDate: string;
      OrderId: string;
      CardNumber: string;
      Mps: string;
      Amount: string;
      Currency: string;
      FeeAmount: string;
      TerminalId: string;
    };
  }[];
  Configured: boolean;
  // only web
  Terminals: Terminal[];
  PropertiesFormGroups: FormGroup[];
  OperationsFormGroups: FormGroup[];
  Summary: string;
}

export interface BillingInvoice {
  Id: number;
  MercId: number;
  Status: string;
  DateTime: string;
  Ttl: string;
  Amount: number;
  Currency: string;
  MinorUnits: number;

  Description: string;
  StatusDescription: string;
}

export interface AuthMethod {
  Id: number;
  PermissionId: number;
  Method: string;
  ApiUrl: string;
  Operation: string;
  Enabled: boolean;
}

export interface AutoTesterSetting {
  Id: number;
  Type: string;
  Name: string;
  Description: string;
  Context: object;
}

export interface AutoTesterResult {
  Id: number;
  TestId: number;
  CaseId: number;
  CaseName: string;
  Contour: string;
  Data: string;
  DateTime: string;
  GroupDateTime: string;
  GroupId: string;
  Result: string;
  TestName: string;
}

export interface AutoTesterGroupResult {
  Index: number;
  GroupId: string;
  DateTime: string;
  DateExecute: string;
  Status: string;
  Tests: Test[];
  TestsSource?: MatTableDataSource<Test>;
}

export interface GateTransaction {
  TransactionId: string;
  MercId: number;
  UId: string;
  OperationId: string;
  ProcessId: number;
  MethodName: string;
  Type: string;
  Status: string;
  Gate: string;
  TerminalId: number;
  ErrorCode: string;
  ErrorMessage: string;
  RegisterTimeStamp: number;
  Ttl: string;
  ContinueProcessId: number;
  TimeStamp: string;
  HandlerType: string;
  InitData: object;
  AdditionalData: object;
  GateError: object;
  UixData: object;
  ResultData: object;
}

export interface CheckoutPage {
  Id?: number;
  Name: string;
  AuthId: number;
  Website: string;
  Languages: { Alpha2: string, Name: string }[];
  PaymentMethods: any[];
  CustomInputs: any[];

  Favicon: string;
  LogoUrl: string;
  FontUrl: string;
  BannerUrl: string;

  FontColor: string;
  BackgroundColor: string;
  BannerColor: string;
  ButtonColor: string;
  ButtonFontColor: string;

  Active: boolean;
  MenuTrigger?: boolean;
}

export interface IndicatorType {
  CounterType: string;
  DatasetType: 'Orders' | 'AccountRest';
  IndicatorType: 'Counter' | 'Keeper';
  Conditions: string;
  Span: 'Hour' | 'Day' | 'Month' | 'Year';
  Configured: boolean;
  Fields: {
    Name: string;
    Type: string;
    Method: 'JPath' | 'C#';
    Script: string;
  }[];
  DefaultFields: {
    Name: string;
    Type: string;
    Method: 'JPath' | 'C#';
    Script: string;
  }[];
  AllFields: {
    Name: string;
    Type: string;
    Method: 'JPath' | 'C#';
    Script: string;
  }[];
  Groups: string[];
  Counters: string[];
  IsPersonal: boolean;
}

export interface IndicatorCounter {
  Id: number;
  CounterType: string;
  Span: string;
  TimeZoneId: string;
  Name: string;
  Enabled: boolean;
  DateTime: string;
  MercId: number;
  RouteId: number;
  RuleId: number;
  IsGlobal: boolean;
  ViewDateTime?: string;
}

export interface AdapterInfo {
  AdapterType: string;
  ServiceName: string;
  ImageName: string;
  ImageTag: string;
  Build: string;
}

export interface Release {
  Version: string;
  ParentRelease: string;
  TimeStamp: string;
  AuthId: number;
  FileId: string;
  IsBlocked: boolean;
  ReleaseData: any;
  Instruction: string;
}

export interface Script {
  Order: number;
  TableName: string;
  ScriptName: string;
  Value: string;
}

export interface EmailTemplate {
  Id: number,
  Name: string,
  Subject: string;
  Body: string;
  Data: { FiledNames: string[] }
}

@Injectable({
  providedIn: 'root'
})
export class AdminAreaService {
  public GATEWAY_FRAUD_DATA: Fraud[] = [];
  public GATEWAY_ACCOUNTS_DATA: Account[] = [];
  public GATEWAY_CHARGEBACKS_DATA: Chargeback[] = [];

  public MerchantDetail: Merchant;
  public UserDetail: Auth;

  constructor(private ws: WebSocketService, public app: AppService, private http: HttpClient) {
  }

  // region Merchants

  // Получить дерево мерчантов
  getMerchantTree(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.MerchantsGetTree, {})
        .then(result => resolve(result.Tree))
        .catch(error => reject(error));
    });
  }

  // Получить список всех мерчантов
  getMerchants(): Promise<Merchant[]> {
    return new Promise<Merchant[]>((resolve, reject) => {
      this.ws.Command(Command.MerchantsGetAll, {})
        .then(result => {
            result.Merchants.sort((a, b) => {
              if (a.Id > b.Id) {
                return -1;
              }
              if (a.Id < b.Id) {
                return 1;
              }
            });
            resolve(result.Merchants);
          }
        )
        .catch(error => reject(error));
    });
  }

  // Получить список всех мерчантов
  getMerchantDetail(MercId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.MerchantsGetDetails, {MercId})
        .then(result => {
            resolve(result.Merchant);
          }
        )
        .catch(error => reject(error));
    });
  }

  // Создать нового мерчанта
  createMerchant(merchant: Merchant): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.MerchantsAdd, merchant)
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Обновить существующего мерчанта
  updateMerchant(merchant: Merchant): Promise<Merchant> {
    return new Promise<Merchant>((resolve, reject) => {
      this.ws.Command(Command.MerchantsUpdate, {
        Merchant: merchant,
        CreateHistory: true
      })
        .then(result => resolve(result.Merchant))
        .catch(error => reject(error));
    });
  }

  // Установить признак блокировки мерчанта
  merchantChangeActivity(mercId: number): Promise<Merchant> {
    return new Promise<Merchant>((resolve, reject) => {
      this.ws.Command(Command.MerchantsChangeActivity, {MercId: mercId})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  getAllGateAccesses(): Promise<GateAccess[]> {
    return new Promise<GateAccess[]>((resolve, reject) => {
      this.ws.Command(Command.GateAccessesGetAll, {})
        .then(result => resolve(result.Operators))
        .catch(error => reject(error));
    });
  }

  getMerchantAuth(MercId: number): Promise<Auth[]> {
    return new Promise<Auth[]>((resolve, reject) => {
      this.ws.Command(Command.AuthsMerchantGet, {MercId})
        .then(result => resolve(result.Auths))
        .catch(error => reject(error));
    });
  }

  getMerchantOperators(MercId: number): Promise<Auth[]> {
    return new Promise<Auth[]>((resolve, reject) => {
      this.ws.Command(Command.OperatorsGetMerchant, {MercId})
        .then(result => resolve(result.Operators))
        .catch(error => reject(error));
    });
  }

  // endregion


  addPrefilledData(name: string, application: string, context: string, data: object): Promise<any[]> {
    return new Promise<any[]>((resolve, reject) =>
      this.ws.Command(Command.PrefilledDataAdd, {
        Name: name,
        Application: application,
        Context: context,
        Data: data
      })
        .then(result => resolve(result.PrefilledData))
        .catch(error => reject(error))
    );
  }

  updatePrefilledData(id: number, data: object): Promise<any[]> {
    return new Promise<any[]>((resolve, reject) =>
      this.ws.Command(Command.PrefilledDataUpdate, {
        Id: id,
        Data: data
      })
        .then(result => resolve(result.PrefilledData))
        .catch(error => reject(error))
    );
  }

  deletePrefilledData(id: number): Promise<any[]> {
    return new Promise<any[]>((resolve, reject) =>
      this.ws.Command(Command.PrefilledDataDelete, {
        Id: id
      })
        .then(result => resolve(result.PrefilledData))
        .catch(error => reject(error))
    );
  }


  // region Limits


  turnOversGroupByRelatedData(): Promise<any[]> {
    return new Promise<any[]>((resolve, reject) =>
      this.ws.Command(Command.MerchantsTransactionFinancialGroupByRelatedData, {})
        .then(result => resolve(result))
        .catch(error => reject(error))
    );
  }


  getTurnOversGroupBy(data: any): Promise<any[]> {
    return new Promise<any[]>((resolve, reject) =>
      this.ws.Command(Command.MerchantsTransactionFinancialGroupBy, data)
        .then(result => resolve(result))
        .catch(error => reject(error))
    );
  }


  createLimit(Operation: Indicator, Limit: Limit): Promise<Indicator> {
    return new Promise<Indicator>((resolve, reject) =>
      this.ws.Command(Command.LimitsAdd, {Operation, Limit})
        .then(result => resolve(result.Limit))
        .catch(error => reject(error))
    );
  }

  deleteLimit(MercId: number, Id: number): Promise<string> {
    return new Promise<string>((resolve, reject) =>
      this.ws.Command(Command.LimitsDelete, {MercId, Id})
        .then(() => resolve('Success'))
        .catch(error => reject(error))
    );
  }

  limitChangeActivity(Id: number): Promise<Indicator> {
    return new Promise<Indicator>((resolve, reject) =>
      this.ws.Command(Command.LimitsChangeActivity, {Id})
        .then(result => resolve(result.Indicator))
        .catch(error => reject(error))
    );
  }

  getAllLimits(): Promise<Indicator[]> {
    return new Promise<Indicator[]>((resolve, reject) =>
      this.ws.Command(Command.LimitsGetAll, {})
        .then(result => resolve(result.Limits))
        .catch(error => reject(error))
    );
  }

  // endregion

  // region Users

  // Получить список пользователей API
  getAllAuths(): Promise<Auth[]> {
    return new Promise<Auth[]>((resolve, reject) => {
      this.ws.Command(Command.AuthsGetAll, {})
        .then(result => resolve(result.Auths))
        .catch(error => reject(error));
    });
  }

  // Создать нового пользователя API
  addAuth(auth: Auth): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AuthsAdd, auth)
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Обновить существующего пользователя API
  updateAuth(auth: Auth): Promise<Auth> {
    return new Promise<Auth>((resolve, reject) => {
      this.ws.Command(Command.AuthsUpdate, {Auth: auth, CreateHistory: true})
        .then(result => resolve(result.Auth))
        .catch(error => reject(error));
    });
  }

  // Установить признак блокировки пользователя API
  authChangeActivity(authId: number): Promise<Auth> {
    return new Promise<Auth>((resolve, reject) => {
      this.ws.Command(Command.AuthsChangeActivity, {AuthId: authId})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Transactions

  // Получить список операций
  getTransactionList(MercId: number, DateFrom: string, DateTo: string, Place: string, Direction: string, Count: number, Filter?, TransactionId?: number): Promise<Transaction[]> {
    return new Promise<Transaction[]>((resolve, reject) => {
      this.ws.Command(Command.GetTransactionList,
        {MercId, DateFrom, DateTo, Place, Direction, Count, TransactionId, Filter})
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  getTransactionRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.GetTransactionRelatedData, {})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Получить детали операции
  GetOrderDetails(TransactionId: string, Place: string): Promise<{
    Corrected: boolean;
    Details: {
      Order: number;
      Name: string;
      Type: string;
      Value: any;
    }[];
  }> {
    return new Promise<{
      Corrected: boolean;
      Details: {
        Order: number;
        Name: string;
        Type: string;
        Value: any;
      }[];
    }>((resolve, reject) => {
      this.ws.Command(Command.GetOrderDetails, {TransactionId, Place}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Повторить отправку вебхука
  resendCallback(TransactionId: string, MercId: number) {
    this.ws.Command(Command.ResendCallback, {TransactionId, MercId})
      .then(() => {
        this.app.say('accent', 'Callback by operation ' + TransactionId + ' Resend', 10);
      })
      .catch();
  }

  // Создать корректировку транзакции
  createTransactionsCorrection(TransactionId: string, Description: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.CreateTransactionsCorrection,
        {TransactionId, Description})
        .then(result => resolve(result.TransactionCorrection))
        .catch(error => reject(error));
    });
  }

  // AdminArea.Transactions.CreateCorrection
  //     "TransactionCorrection": {
  //       "RootTransactionId": 2451450,
  //       "TransactionId": 2451673,
  //       "TransactionId": 1373123,
  //       "OrderId": "8eed7987eb18420e8bdb7b4911f0f3a8",
  //       "MercId": 44,
  //       "DateTime": "2022-07-26T13:53:24.889667Z",
  //       "ExecDateTime": "2022-07-26T13:53:30.508651Z",
  //       "Amount": 500,
  //       "FeeAmount": 2,
  //       "State": "Canceled",
  //       "StateDescription": "Manual correction 2",
  //       "Rrn": "23456789",
  //       "Gate": "MOCKGATE",
  //       "Currency": "RUB",
  //       "TerminalAccessId": 406,
  //       "Mps": "MASTER",
  //       "Method": "CREDIT",
  //       "CardNumber": "639002********0003",
  //       "CardCountry": "RUSSIAN FEDERATION",
  //       "CardCountryIso": "RUS",
  //       "CardHolder": "TEST MC",
  //       "CardIssuingBank": "SBERBANK OF RUSSIA",
  //       "GateTransactionId": "45f992dc2a3b40fd9f688e6e74de0e43",
  //       "AuthId": 219,
  //       "UpdateDateTime": "2022-07-26T14:36:32.2879533Z",
  //       "Ip": "172.22.0.1",
  //       "FeeRateId": 135,
  //       "AdditionalInfo": {}
  // }

  // endregion

  // region Gate Transactions
  getGateTransactions(Count: number, Filters: {
    Name: string,
    Value: string,
    ComparisonOperator: 'Equal'
  }[], StartDate?: string): Promise<{
    TotalCount: number,
    GateTransaction: GateTransaction[]
  }> {
    return new Promise<{
      TotalCount: number,
      GateTransaction: GateTransaction[]
    }>((resolve, reject) => {
      this.ws.Command(Command.GetGateTransactions,
        {
          Count,
          Filters,
          StartDate
        })
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  getGateTransaction(Uid: string): Promise<GateTransaction> {
    return new Promise<GateTransaction>((resolve, reject) => {
      this.ws.Command(Command.GetGateTransaction, {Uid})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  getGateCompletedTransactions(Count: number, Filters: {
    Name: string,
    Value: string,
    ComparisonOperator: 'Equal'
  }[], StartDate?: string): Promise<{
    TotalCount: number,
    GateTransaction: GateTransaction[]
  }> {
    return new Promise<{
      TotalCount: number,
      GateTransaction: GateTransaction[]
    }>((resolve, reject) => {
      this.ws.Command(Command.GetGateCompletedTransactions,
        {
          Count,
          Filters,
          StartDate
        })
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  getGateCompletedTransaction(Uid: string): Promise<GateTransaction> {
    return new Promise<GateTransaction>((resolve, reject) => {
      this.ws.Command(Command.GetGateCompletedTransaction, {Uid})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  //   GetGateTransaction = 'GateProcessing.GetTransaction',
  //   GetGateCompletedTransaction = 'GateProcessing.GetCompletedTransaction',
  //   GetGateTransactions = 'GateProcessing.GetTransactions',
  //   GetGateCompletedTransactions = 'GateProcessing.GetCompletedTransactions',

  // endregion

  // region Scheduler

  // Получить список заданий
  getSchedulerInformation(): Promise<Scheduled[]> {
    return new Promise<Scheduled[]>((resolve, reject) => {
      this.ws.Command(Command.SchedulerInformationGet, {})
        .then(result => resolve(result.Info))
        .catch(error => reject(error));
    });
  }

  // Создать задание
  addSchedulerJob(JobName, ProcessName, CommandName, JobData, CronTrigger, StartDate, EndDate): Promise<Scheduled> {
    return new Promise<Scheduled>((resolve, reject) => {
      this.ws.Command(Command.SchedulerJobAdd,
        {
          JobName,
          ProcessName,
          CommandName,
          JobData,
          CronTrigger,
          StartDate,
          EndDate
        })
        .then(result => resolve(result.Jobs))
        .catch(error => reject(error));
    });
  }

  // Создать триггер
  addSchedulerTrigger(JobGroup, JobName, TriggerName, JobData, CronTrigger, StartDate, EndDate): Promise<Scheduled> {
    return new Promise<Scheduled>((resolve, reject) => {
      this.ws.Command(Command.SchedulerTriggerAdd,
        {
          JobGroup,
          JobName,
          TriggerName,
          JobData,
          CronTrigger,
          StartDate,
          EndDate
        })
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Удалить триггер
  deleteSchedulerTrigger(triggerName): Promise<Scheduled> {
    return new Promise<Scheduled>((resolve, reject) => {
      this.ws.Command(Command.SchedulerTriggerDelete,
        {
          triggerName,
        })
        .then(result => resolve(result.Info))
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Settings

  // Получить справочники для настроек
  getSettingRelatedData(MercId: number): Promise<any> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.SettingsGetRelatedData, {MercId})
        .then(result => resolve(result))
        .catch(error => reject(error))
    );
  }

  // endregion

  // region Fees

  // Создать новую общую комиссию
  addCommonFee(data: any): Promise<CommonFee> {
    return new Promise<CommonFee>((resolve, reject) => {
      this.ws.Command(Command.FeeCommonAdd, {...data})
        .then(result => resolve(result.Fees))
        .catch(error => reject(error));
    });
  }

  createCommonRates = (data: any): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.Command(Command.FeeCommonAdd, data)
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

  updateCommonRate = (data: any): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.Command(Command.FeeCommonUpdate, data)
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

  // Получить список мерчантов комиссий
  getFeesMerchants(): Promise<FeeGroupMerchant[]> {
    return new Promise<FeeGroupMerchant[]>((resolve, reject) => {
      this.ws.Command(Command.FeeMerchantsGetAll, {})
        .then(result => resolve(result.Merchants))
        .catch(error => reject(error))
    });
  }

  // Получить список групп комиссий
  getFeeGroups(mercId: number): Promise<FeeGroup[]> {
    return new Promise<FeeGroup[]>((resolve, reject) => {
        this.ws.Command(Command.FeeGroupGetAll, {MercId: mercId})
          .then(result => resolve(result.FeeGroups))
          .catch(error => reject(error))
      });
  }

  getFeeGroupsByTerminal(terminalId): Promise<FeeGroup[]> {
    return new Promise<FeeGroup[]>((resolve, reject) => {
      this.ws.Command(Command.FeeGroupGetByTerminal, {TerminalId: terminalId})
        .then(result => resolve(result.FeeGroups))
        .catch(error => reject(error));
    });
  }

  // Клонирования настроек с комиссиями
  cloneFeeGroups(terminalId, feeGroups): Promise<any> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.FeeGroupsCloneList, {
        TerminalId: terminalId,
        FeeGroups: feeGroups,
      })
        .then(_ => resolve(true))
        .catch(error => reject(error))
    );
  }

  // Получить справочники для групп коммисий
  getFeeGroupsRelatedData(mercId: number): Promise<any> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.FeeGroupsRelatedData, {MercId: mercId})
        .then(result => resolve(result.RelatedData))
        .catch(error => reject(error))
    );
  }

  // Получить справочники для клонирования настроек с комиссиями
  getFeeGroupsCloneRelatedData(data): Promise<any> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.FeeGroupsCloneRelatedData, data)
        .then(result => resolve(result))
        .catch(error => reject(error))
    );
  }

  createFeeGroup = (data: any): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.Command(Command.FeeGroupAdd, data)
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

  getFeeRates(feeGroup: FeeGroup): Promise<FeeRate[]> {
    return new Promise<FeeRate[]>((resolve, reject) => {
      this.ws.Command(Command.FeeGroupFeeRateGetAll, {FeeGroupId: feeGroup.Id})
        .then(result => resolve(result.FeeRates))
        .catch(error => reject(error));
    });
  }

  createFeeRate = (data: any): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.Command(Command.FeeGroupFeeRateAdd, data)
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

  updateFeeRate = (data: any): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.Command(Command.FeeGroupFeeRateUpdate, data)
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

  changeFeeRateOrder = (data: any): Promise<any> => new Promise<any>((resolve, reject) =>
    this.ws.Command(Command.FeeGroupFeeRateChangeOrder, data)
      .then(result => resolve(result))
      .catch(error => reject(error))
  );

  // Получить справочники для комиссий
  getFeeRatesRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.FeeGroupFeeRatesRelatedData, {})
        .then(result => resolve(result.RelatedData))
        .catch(error => reject(error))
    );
  }

  // Получить справочники для комиссий
  searchCardBinds(data): Promise<any> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.CardsReferencesBin, {
        Filters: [
          {Values: data, ColumnName: 'bin', ComparisonOperator: 'In'}
        ]
      })
        .then(result => resolve(result.Models))
        .catch(error => reject(error))
    );
  }

  recalculateFeesGetRelatedData(): Promise<{
    Merchants: { Id: string, Name: string }[],
    TerminalAccesses: { Id: number, Name: string, MercId: number, }[],
    FeeTypes: { Name: string }[]
  }> {
    return new Promise<{
      Merchants: { Id: string, Name: string }[],
      TerminalAccesses: { Id: number, Name: string, MercId: number, }[],
      FeeTypes: { Name: string }[]
    }>((resolve, reject) =>
      this.ws.Command(Command.RecalculateFeesGetRelatedData, {})
        .then(result => resolve(result))
        .catch(error => reject(error))
    );
  }

  recalculateFees(data: { DateTo: string, DateFrom: string, MercId: number, FeeNames: [], TerminalIds: [] }): Promise<any> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.RecalculateFees, data)
        .then(result => resolve(result))
        .catch(error => reject(error))
    );
  }

  // RecalculateFees = 'AdminArea.Fees.Recalculate',
  //
  // RecalculateFeesGetRelatedData = 'AdminArea.Fees.Recalculate.GetRelatedData',
  //
  // endregion

  // region AuthMethods

  // Получить доступные методы
  getAuthMethods(AuthId: number): Promise<AuthMethod[]> {
    return new Promise<AuthMethod[]>((resolve, reject) =>
      this.ws.Command(Command.MerchantsAuthMethodsGetAll, {AuthId})
        .then(result => resolve(result.AuthMethods))
        .catch(error => reject(error))
    );
  }

  // Получить связанные параметры
  getAuthMethodRelatedData(AuthId: number): Promise<{
    ApiUrl: string;
    PermissionId: number;
    Method: string;
    Operation: string
  }[]> {
    return new Promise<{
      ApiUrl: string;
      PermissionId: number;
      Method: string;
      Operation: string
    }[]>((resolve, reject) =>
      this.ws.Command(Command.MerchantsAuthMethodsAddListGetRelatedData, {AuthId})
        .then(result => resolve(result.Models))
        .catch(error => reject(error))
    );
  }

  // Добавить метод апи пользователю
  addAuthMethod(AuthMethods: { AuthId: number, PermissionIds: number[] }): Promise<AuthMethod[]> {
    return new Promise<AuthMethod[]>((resolve, reject) =>
      this.ws.Command(Command.MerchantsAuthMethodsAddList, AuthMethods)
        .then(result => resolve(result.AuthMethods))
        .catch(error => reject(error))
    );
  }

  // Вкл/Выкл метод для апи пользователя
  methodChangeActivity(AuthMethodId: number): Promise<AuthMethod> {
    return new Promise<AuthMethod>((resolve, reject) => {
      this.ws.Command(Command.MerchantsAuthMethodsChangeActivity, {AuthMethodId})
        .then(result => resolve(result.AuthMethod))
        .catch(error => reject(error));
    });
  }

  permissionRoleChangeActivity(PermissionRoles: PermissionRole[], MercId: number): Promise<PermissionRole[]> {
    return new Promise<PermissionRole[]>((resolve, reject) => {
      this.ws.Command(Command.PermissionRolesChangeActivity, {PermissionRoles, MercId})
        .then(result => resolve(result.PermissionRoles))
        .catch(error => reject(error));
    });
  }


  // endregion

  // region Operators

  // // Получить список пользователей личного кабинета
  getSystemOperators(): Promise<Operator[]> {
    return new Promise<Operator[]>((resolve, reject) => {
      this.ws.Command('System.Operators.GetAll', {})
        .then(result => resolve(result.SupportOperators))
        .catch(error => reject(error));
    });
  }

  // Создать системного пользователя
  createSystemOperators(SystemOperator): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      this.ws.Command('System.Operators.Add', SystemOperator).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // System.Operators.Update
  systemOperatorsUpdate(SystemOperator): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      this.ws.Command(Command.SystemOperatorsUpdate, SystemOperator)
        .then(result => resolve(result.Model))
        .catch(error => reject(error));
    });
  }

  // System.Operators.ChangeActivity
  systemOperatorChangeActivity(AuthId: number): Promise<Operator> {
    return new Promise<Operator>((resolve, reject) => {
      this.ws.Command(Command.SystemOperatorsChangeActivity, {AuthId})
        .then(result => resolve(result.Model))
        .catch(error => reject(error));
    });
  }

  // System.Operators.ResetPassword
  systemOperatorsResetPassword(AuthId: number): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command(Command.SystemOperatorsResetPassword, {AuthId})
        .then(() => resolve('Success'))
        .catch(error => reject(error));
    });
  }

  // Создать нового пользователя личного кабинета
  createOperator(Operator: Operator): Promise<any> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.OperatorsAdd, Operator)
        .then(result => resolve(result))
        .catch(error => reject(error))
    );
  }

  // Обновить существующего пользователя личного кабинета
  updateOperator(Operator: Operator): Promise<Operator> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.OperatorsUpdate, {
        Operator: Operator,
        CreateHistory: true
      })
        .then(result => resolve(result.Operator))
        .catch(error => reject(error))
    );
  }

  // Установить признак блокировки пользователя личного кабинета
  operatorChangeActivity(AuthId: number): Promise<Operator> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.OperatorsChangeActivity, {AuthId})
        .then(result => resolve(result))
        .catch(error => reject(error))
    );
  }

  // Сбросить пароль оператора
  resetOperatorPassword(AuthId: number): Promise<any> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.OperatorsResetPassword, {AuthId})
        .then(() => resolve('Success'))
        .catch(error => reject(error))
    );
  }

  // Отключить двуфаторку оператора
  disableOperator2FA(AuthId: number): Promise<any> {
    return new Promise<any>((resolve, reject) =>
      this.ws.Command(Command.Disable2FA, {AuthId})
        .then(() => resolve('Success'))
        .catch(error => reject(error))
    );
  }

  // endregion

  // region Directors

  getDirectors(): Promise<any[]> {
    return new Promise<any[]>((resolve, reject) => {
      this.ws.Command(Command.DirectorsGetAll, {})
        .then(result => resolve(result.Directors))
        .catch(error => reject(error));
    });
  }

  addDirector(Director: Director): Promise<Director> {
    return new Promise<Director>((resolve, reject) => {
      this.ws.Command(Command.DirectorsAdd, Director)
        .then(result => resolve(result.Director))
        .catch(error => reject(error));
    });
  }

  updateDirector(Director: Director): Promise<Director> {
    return new Promise<Director>((resolve, reject) => {
      this.ws.Command(Command.DirectorsUpdate, Director)
        .then(result => resolve(result.Director))
        .catch(error => reject(error));
    });
  }

  changeActivityDirector(AuthId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.DirectorsChangeActivity, {AuthId})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  resetPasswordDirector(AuthId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.DirectorsResetPassword, {AuthId})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Gates
  addGateAccess(MercId: number, Gate: string): Promise<GateAccess> {
    return new Promise<GateAccess>((resolve, reject) => {
      this.ws.Command(Command.AddGateAccesses, {MercId, Gate})
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Terminals

  // Получить список терминалов
  getTerminals(): Promise<Terminal[]> {
    return new Promise<Terminal[]>((resolve, reject) => {
      this.ws.Command(Command.TerminalsGetAll, {})
        .then(result => {
          resolve(result.Terminals);
        })
        .catch(error => reject(error));
    });
  }

  getMerchantTerminals(MercId: number): Promise<Terminal[]> {
    return new Promise<Terminal[]>((resolve, reject) => {
      this.ws.Command('Terminals.AvailableForMerchant', {MercId}).then(result => {
        resolve(result.Terminals);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список доступных мерчанту терминалов
  getTerminalAccesses(MercId: number): Promise<Terminal[]> {
    return new Promise<Terminal[]>((resolve, reject) => {
      this.ws.Command('TerminalAccesses.GetByMerchant', {MercId}).then(result => {
        resolve(result.TerminalAccesses);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить связанные данные для терминал аксессов
  getTerminalAccessRelatedData(MercId: number): Promise<{
    GateTypes: string[],
    Terminals: Terminal[],
    TerminalAccesses: Terminal[],
    AccountsAccess: Account[],
    ScanFrauds: Fraud[],
    DaysReserve: number[],
  }> {
    return new Promise<{
      GateTypes: string[],
      Terminals: Terminal[],
      TerminalAccesses: Terminal[],
      AccountsAccess: Account[],
      ScanFrauds: Fraud[],
      DaysReserve: number[],
    }>((resolve, reject) => {
      this.ws.Command(Command.TerminalAccessGetRelatedData, {MercId}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить список доступных мерчанту терминалов
  addTerminalAccesses(MercId: number, TerminalId: number, Name: string): Promise<Terminal> {
    return new Promise<Terminal>((resolve, reject) => {
      this.ws.Command('TerminalAccesses.Add', {MercId, TerminalId, Name, DaysReserve: 180}).then(result => {
        resolve(result.TerminalAccess);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Установить признак блокировки доступного терминала
  terminalAccessChangeActivity(TerminalAccessId: number): Promise<Terminal> {
    return new Promise<Terminal>((resolve, reject) => {
      this.ws.Command(Command.MerchantsTerminalAccessChangeActivity, {TerminalAccessId})
        .then(result => {
          resolve(result.TerminalAccess);
        })
        .catch(error => reject(error));
    });
  }

  //
  terminalAccessGetRelatedData(TerminalAccessId: number): Promise<{
    Auths: {
      AuthId: number;
      Name: string;
    }[],
    PayingPaymentMethods: {
      Id: number;
      Name: string;
    }[],
    PayoutPaymentMethods: {
      Id: number;
      Name: string;
    }[]
  }> {
    return new Promise<{
      Auths: {
        AuthId: number;
        Name: string;
      }[],
      PayingPaymentMethods: {
        Id: number;
        Name: string;
      }[],
      PayoutPaymentMethods: {
        Id: number;
        Name: string;
      }[]
    }>((resolve, reject) => {
      this.ws.Command(Command.MerchantsTerminalAccessGetRelatedData, {TerminalAccessId})
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  //
  terminalAccessChangeAttributes(Attributes): Promise<Terminal> {
    return new Promise<Terminal>((resolve, reject) => {
      this.ws.Command(Command.MerchantsTerminalAccessChangeAttributes, Attributes)
        .then(result => {
          resolve(result.TerminalAccess);
        })
        .catch(error => reject(error));
    });
  }

  //
  providerAccessChangeName(Name: string, ProviderAccessId: number): Promise<Terminal> {
    return new Promise<Terminal>((resolve, reject) => {
      this.ws.Command(Command.MerchantsProviderAccessChangeName, {Name, ProviderAccessId})
        .then(result => {
          resolve(result.TerminalAccess);
        })
        .catch(error => reject(error));
    });
  }

  // Merchants.ProviderAccess.ChangeName

  // Удалить доступный мерчанту терминал
  deleteTerminalAccesses(MercId: number, TerminalAccessId: number): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.Command('TerminalAccesses.Delete', {MercId, TerminalAccessId})
        .then(() => {
          resolve('Success');
        })
        .catch(error => reject(error));
    });
  }

  // Обновить существующий терминал аксесс
  updateTerminalAccess(TerminalAccess: Terminal): Promise<Terminal> {
    return new Promise<Terminal>((resolve, reject) => {
      this.ws.Command('TerminalAccesses.Update', {TerminalAccess})
        .then(result => {
          resolve(result.TerminalAccess);
        })
        .catch(error => reject(error));
    });
  }

  // Создать новый терминал
  createTerminal(Terminal: Terminal): Promise<Terminal> {
    return new Promise<Terminal>((resolve, reject) => {
      this.ws.Command('Terminals.Add', Terminal)
        .then(result => {
          resolve(result.Terminal);
        })
        .catch(error => reject(error));
    });
  }

  // Обновить существующий терминал
  updateTerminal(terminal: Terminal): Promise<Terminal> {
    return new Promise<Terminal>((resolve, reject) => {
      this.ws.Command('Terminals.Update', {
        Terminal: terminal,
        CreateHistory: true
      })
        .then(result => {
          resolve(result.Terminal);
        })
        .catch(error => reject(error));
    });
  }

  // Установить признак блокировки терминала
  blockedTerminal(TerminalId: number): Promise<Terminal> {
    return new Promise<Terminal>((resolve, reject) => {
      this.ws.Command('Terminals.ChangeActivity', {TerminalId})
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Account

  // Получить список всех типов аккаунта
  getAccountingTypes(): Promise<AccountingType[]> {
    return new Promise<AccountingType[]>((resolve, reject) => {
      this.ws.Command('Accounting.AccountingType.GetAll', {})
        .then(result => {
          resolve(result.AccountingTypes);
        })
        .catch(error => reject(error));
    });
  }

  // Получить список всех аккаунтов по типу
  getAccountsByType(AccountingType: string, IncludeDisabled: boolean): Promise<Account[]> {
    return new Promise<Account[]>((resolve, reject) => {
      this.ws.Command('Accounting.Accounts.GetByAccountType', {
        AccountingType,
        IncludeDisabled
      })
        .then(result => {
          resolve(result.Models);
        })
        .catch(error => reject(error));
    });
  }

  // Получить список аккаунтов мерчанта
  getAccountByOwner(Owner, IncludeDisabled): Promise<Account[]> {
    return new Promise<Account[]>((resolve, reject) => {
      this.ws.Command('Accounting.Accounts.GetByOwner', {
        AccountType: 'processing',
        Owner,
        IncludeDisabled
      })
        .then(result => {
          resolve(result.Models);
        })
        .catch(error => reject(error));
    });
  }

  // Добавить новый аккаунт
  addAccount(Account): Promise<Account> {
    return new Promise<Account>((resolve, reject) => {
      this.ws.Command('Accounting.Accounts.Add', Account)
        .then(result => {
          resolve(result.Account);
        })
        .catch(error => reject(error));
    });
  }

  // Обновить существующий аккаунт
  updateAccount(Account): Promise<Account> {
    return new Promise<Account>((resolve, reject) => {
      this.ws.Command('Accounting.Accounts.Update', Account)
        .then(result => {
          resolve(result.Account);
        })
        .catch(error => reject(error));
    });
  }

  // Установить признак блокировки аккаунта
  accountChangeActivity(AccountId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('Accounting.Accounts.ChangeActivity', {AccountId})
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  // Добавить новый тип аккаунтов
  addAccountingType(AccountingType): Promise<AccountingType> {
    return new Promise<AccountingType>((resolve, reject) => {
      this.ws.Command('Accounting.AccountingType.Add', AccountingType)
        .then(result => {
          resolve(result.AccountingType);
        })
        .catch(error => reject(error));
    });
  }

  // Установить признак блокировки типа аккаунтов
  accountingTypeChangeActivity(AccountingTypeId: number): Promise<AccountingType> {
    return new Promise<AccountingType>((resolve, reject) => {
      this.ws.Command('Accounting.AccountingType.ChangeActivity', {AccountingTypeId})
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  setRestAmount(AccountId: number, Amount: number, Description: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('Accounting.Accounts.Rest.Set', {
        AccountId,
        Amount,
        Document: {
          Description
        }
      })
        .then(result => {
          resolve(result.Model);
        })
        .catch(error => reject(error));
    });
  }

  changeRestAmount(AccountId: number, Amount: number, Direction: string, Description: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('Accounting.Accounts.Rest.Change', {
        AccountId,
        Amount,
        Direction,
        Document: {
          Description
        }
      })
        .then(result => {
          resolve(result.Model);
        })
        .catch(error => reject(error));
    });
  }

  setExecutiveAmount(AccountId: number, Amount: number, Description: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('Accounting.Accounts.Executive.Set', {
        AccountId,
        Amount,
        Document: {
          Description
        }
      })
        .then(result => {
          resolve(result.Model);
        })
        .catch(error => reject(error));
    });
  }

  changeExecutiveAmount(AccountId: number, Amount: number, Direction: string, Description: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('Accounting.Accounts.Executive.Change', {
        AccountId,
        Amount,
        Direction,
        Document: {
          Description
        }
      })
        .then(result => {
          resolve(result.Model);
        })
        .catch(error => reject(error));
    });
  }

  getAccountingDocuments(MercId: number, AccountType: string, Start: string, End: string, AccountId: number, Count: number, Id: Number): Promise<{
    Transactions: AccountTransaction[],
    Documents: AccountDocument[],
    TotalCount: number
  }> {
    return new Promise<{
      Transactions: AccountTransaction[],
      Documents: AccountDocument[],
      TotalCount: number
    }>((resolve, reject) => {
      this.ws.Command('Accounting.Documents.GetList', {
        MercId,
        AccountType,
        Start,
        End,
        AccountId,
        Count,
        Id
      })
        .then(result => {
          resolve(result);
        })
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Configuration

  // endregion

  // region ExternalServices

  // Получить список фрод настроек
  getScanFraudAll(): Promise<Fraud[]> {
    return new Promise<Fraud[]>((resolve, reject) => {
      this.ws.Command('ExternalServices.ScanFraud.GetAll', {})
        .then(result => {
          resolve(result.ScanFrauds);
        })
        .catch(error => reject(error));
    });
  }

  // Получить список доступных мерчанту фрод настроек
  getScanFraudGetByMerchant(MercId: number): Promise<Fraud[]> {
    return new Promise<Fraud[]>((resolve, reject) => {
      this.ws.Command('ExternalServices.ScanFraud.GetByMerchant', {MercId})
        .then(result => {
          resolve(result.ScanFrauds);
        })
        .catch(error => reject(error));
    });
  }

  // Добавить фрод настройку
  addScanFraud(Fraud): Promise<Fraud> {
    return new Promise<Fraud>((resolve, reject) => {
      this.ws.Command('ExternalServices.ScanFraud.Add', Fraud)
        .then(result => {
          resolve(result.ScanFraud);
        })
        .catch(error => reject(error));
    });
  }

  // Обновить фрод настройку
  updateScanFraud(Fraud: Fraud): Promise<Fraud> {
    return new Promise<Fraud>((resolve, reject) => {
      this.ws.Command('ExternalServices.ScanFraud.Update', {ScanFraud: Fraud})
        .then(result => {
          resolve(result.ScanFraud);
        })
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Chargebacks

  // Проверить валидность чарджбэка
  validateChargeback(Chargeback: Chargeback): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ChargeBacksValidate, Chargeback)
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Получить список чарджебеков
  getChargebackAll(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ChargeBacksGetAll, {})
        .then(result => resolve(result.List))
        .catch(error => reject(error));
    });
  }

  // Добавить записи чарджбеков в систему
  addChargeback(ChargeBacks: Chargeback[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ChargeBacksAddList, {ChargeBacks})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Support

  // Получить все тикеты
  getAllTickets(): Promise<Ticket[]> {
    return new Promise<Ticket[]>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.Tickets.GetAll', {}).then(result => {
        result.Tickets.forEach(item => {
          item.Website = item.Website?.split(',').length > 1 ? item.Website?.split(',')[0] + ' ... & other site' : item.Website;
          item.Created = new Date(item.Created).toLocaleString('RU');
          item.Updated = item.Updated ? new Date(item.Updated).toLocaleString('RU') : null;
          item.AdditionalData = item.AdditionalData ? JSON.stringify(item.AdditionalData, null, 2) : null;
        });
        resolve(result.Tickets);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить связанные данные по тикету
  getTicketRelatedData(TicketId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.Tickets.Get.GetRelatedData', {Id: TicketId}).then(result => {
        resolve(result.Website);
      }).catch(error => {
        reject(error);
      });
    });
  }


  // Получить сообщения по тикету
  getTicketMessages(TicketId: number): Promise<TicketMessage[]> {
    return new Promise<TicketMessage[]>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.TicketMessages.GetAll', {TicketId}, true).then(result => {
        resolve(result.TicketMessages);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Отметить прочитанными все сообщения по тикету
  readAllTicketMessages(TicketId: number): Promise<TicketMessage[]> {
    return new Promise<TicketMessage[]>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.TicketMessages.ReadAll', {
        TicketId,
        From: 'Support'
      }, true).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Отметить прочитанными сообщение по тикету
  readTicketMessages(TicketMessageId: number): Promise<TicketMessage> {
    return new Promise<TicketMessage>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.TicketMessages.Read', {
        TicketMessageId,
        From: 'Support'
      }, true).then(result => {
        resolve(result.TicketMessage);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать новый текет
  createTicket(MercId: number, Website: string, Reason: string, Type ?: string, AdditionalData ?: object): Promise<Ticket> {
    return new Promise<Ticket>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.Tickets.New', {
        MercId,
        Website,
        Reason,
        Type,
        AdditionalData
      }).then(result => {
        resolve(result.Ticket);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Создать новое сообщение по тикету
  createTicketMessage(TicketId: number, AuthId: number, Text: string): Promise<TicketMessage> {
    return new Promise<TicketMessage>((resolve, reject) => {
      this.ws.Command('AdminArea.Supports.Tickets.Answer', {
        TicketId,
        Text
      }).then(result => {
        resolve(result.TicketMessage);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Удалить сообщение по тикету
  deleteTicketMessage(TicketMessageId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TicketMessagesDelete, {TicketMessageId})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Прикрепить файл к тикету
  ticketsAnswerAttachFiles(TicketId: number, Text: string, Files: File[]): Promise<TicketMessage> {
    return new Promise<TicketMessage>((resolve, reject) => {
      this.ws.Command(Command.TicketsAnswerAttachFiles, {
        TicketId,
        Text,
        Files
      })
        .then(result => resolve(result.TicketMessage))
        .catch(error => reject(error));
    });
  }

  // Создать новый тикет
  ticketNew(ticket): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TicketsNew, ticket)
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Взять тикет в работу
  ticketSetInProcess(TicketId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TicketsSetInProcess, {TicketId})
        .then(result => resolve(result.Ticket))
        .catch(error => reject(error));
    });
  }

  // Вернуть тикет в бэклог
  ticketSetWait(TicketId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TicketsSetWait, {TicketId})
        .then(result => resolve(result.Ticket))
        .catch(error => reject(error));
    });
  }

  // Завершить тикет
  ticketSetCompleted(TicketId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TicketsSetCompleted, {TicketId})
        .then(result => resolve(result.Ticket))
        .catch(error => reject(error));
    });
  }

  // Отменить тикет
  ticketSetCanceled(TicketId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TicketsSetCanceled, {TicketId})
        .then(result => resolve(result.Ticket))
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Delivery
  getSms(StartDate: string, EndDate: string, Phone ?: string): Promise<SMS[]> {
    return new Promise<SMS[]>((resolve, reject) => {
      this.ws.Command(Command.DeliverySmsGet, {StartDate, EndDate, Phone})
        .then(result => resolve(result.SmsMessages))
        .catch(error => reject(error));
    });

  }

  // endregion

  // region Matching

  // Загрузка файла квитовки
  addLoadersFilesRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdminAreaMatchingLoadFileAndMatchGetRelatedData, {})
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  // Загрузка файла квитовки
  addLoadersFiles(TemplateId: number, StoreId: string, RegistryDate: string, FileName: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdminAreaMatchingLoadFileAndMatch, {
        TemplateId,
        StoreId,
        RegistryDate,
        FileName
      })
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }


  //  принудительный запуск квитовки по шлюзу
  gateMatch(Gate: string, DeepDays: number, RegistryDate: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdminAreaMatchingGateMatch, {
        Gate,
        DeepDays,
        RegistryDate
      })
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Проверка файлов на ресурсах и квитовка по ним
  checkResourceLoaders(DeepDays: number, RegistryDate: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AdminAreaMatchingCheckResourcesAndMatch, {
        DeepDays,
        RegistryDate
      })
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Протоколы загрузки по дате реестра за период
  getLoadersProtocolByRegistryDate(Gate: string, RegistryDate: string): Promise<LoaderProtocol[]> {
    return new Promise<LoaderProtocol[]>((resolve, reject) => {
      this.ws.Command(Command.MatchingLoadersProtocolByRegistryDate, {Gate, RegistryDate})
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  // Протоколы загрузки по дате за период
  getLoadersProtocolByDate(Gate: string, DateTo: string, DateFrom: string): Promise<LoaderProtocol[]> {
    return new Promise<LoaderProtocol[]>((resolve, reject) => {
      this.ws.Command(Command.MatchingLoadersProtocolByDate, {Gate, DateTo, DateFrom})
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  // Протоколы формирования реестров за период
  registryMerchantsProtocol(MercId: number, DateTo: string, DateFrom: string): Promise<MerchantProtocol[]> {
    return new Promise<MerchantProtocol[]>((resolve, reject) => {
      this.ws.Command(Command.MatchingMerchantsRegistryProtocol, {MercId, DateTo, DateFrom})
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  // Выгрузка загруженных транзакций
  getLoadersAllData(Gate: string, DeepDays: number, RegistryDate: string): Promise<LoaderTransaction[]> {
    return new Promise<LoaderTransaction[]>((resolve, reject) => {
      this.ws.Command(Command.MatchingLoadersAllData, {Gate, DeepDays, RegistryDate})
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  // Выгрузка не сквитованных транзакций
  getLoadersUnmatched(Gate: string, DeepDays: number, RegistryDate: string): Promise<LoaderTransaction[]> {
    return new Promise<LoaderTransaction[]>((resolve, reject) => {
      this.ws.Command(Command.MatchingLoadersUnmatched, {Gate, DeepDays, RegistryDate})
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  // Выгрузка данных для квитовки
  getMerchantsAllData(MercId: number, DeepDays: number, RegistryDate: string): Promise<MerchantTransaction[]> {
    return new Promise<MerchantTransaction[]>((resolve, reject) => {
      this.ws.Command(Command.MatchingMerchantsAllData, {MercId, DeepDays, RegistryDate})
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  // Выгрузка данных для квитовки
  getSummaryTransactions(RegistryDate: string, Gate: string, Currency: string): Promise<SummaryTransaction[]> {
    return new Promise<SummaryTransaction[]>((resolve, reject) => {
      this.ws.Command(Command.AdminAreaMatchingSummaryTransactions, {RegistryDate, Gate, Currency})
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  // Выгрузка не сквитованных данных
  getMerchantsUnmatched(MercId: number, DeepDays: number, RegistryDate: string): Promise<MerchantTransaction[]> {
    return new Promise<MerchantTransaction[]>((resolve, reject) => {
      this.ws.Command(Command.MatchingMerchantsUnmatched, {MercId, DeepDays, RegistryDate})
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  // Установить признак сквитованноси
  setLoadersMatched(Gate: string, BprDataId: number, TransactionId: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.MatchingLoadersSetMatched, {Gate, BprDataId, TransactionId})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Убрать признак сквитованности у транзакции гейта
  clearLoadersMatched(Ids: number[], Gate: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.MatchingLoadersClearMatched, {Ids, Gate})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Убрать признак сквитованности у транзакции мерчанта
  clearMerchantMatched(Ids: number[], MercId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.MatchingMerchantsClearMatched, {Ids, MercId})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  // Получить все шаблоны реестров
  getAllBprTemplate(): Promise<BprTemplate[]> {
    return new Promise<BprTemplate[]>((resolve, reject) => {
      this.ws.Command(Command.GetAllBprTemplate, {})
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  // Создать новый шаблон реестра
  addBprTemplate(BprTemplate: BprTemplate): Promise<BprTemplate> {
    return new Promise<BprTemplate>((resolve, reject) => {
      this.ws.Command(Command.AddBprTemplate, BprTemplate)
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  //
  validateBprTemplate(Name: string): Promise<{
    Code: string,
    Description: string,
    Properties: any[]
  }[]> {
    return new Promise<{
      Code: string,
      Description: string,
      Properties: any[]
    }[]>((resolve, reject) => {
      this.ws.Command(Command.ValidateBprTemplate, {Name})
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  //
  changeActivityBprTemplate(Name: string): Promise<BprTemplate> {
    return new Promise<BprTemplate>((resolve, reject) => {
      this.ws.Command(Command.ChangeActivityBprTemplate, {Name})
        .then(result => resolve(result.Model))
        .catch(error => reject(error));
    });
  }

  // Обновить шаблон реестра
  updateBprTemplate(BprTemplate: BprTemplate): Promise<BprTemplate> {
    return new Promise<BprTemplate>((resolve, reject) => {
      this.ws.Command(Command.UpdateBprTemplate, BprTemplate, true)
        .then(result => resolve(result.Model))
        .catch(error => reject(error));
    });
  }

  // endregion

  // region Reports

  getRegistryList(Id: Number, Count: Number): Promise<{ Models: Report[], TotalCount: number }> {
    return new Promise<{ Models: Report[], TotalCount: number }>((resolve, reject) => {
      this.ws.Command(Command.RegistryGetList, {Id, Count}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  //
  generateRegistry(MercId: number, ReportType: string, TimeZoneId: string, FileName: string, PeriodStart: string, PeriodEnd: string): Promise<any[]> {
    return new Promise<any[]>((resolve, reject) => {
      this.ws.Command(Command.RegistryGenerate, {
        MercId,
        ReportType,
        TimeZoneId,
        FileName,
        PeriodEnd,
        PeriodStart
      })
        .then(result => resolve(result.Models))
        .catch(error => reject(error));
    });
  }

  //
  registryGetRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.RegistryGetRelatedData, {})
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  //
  getRegistryFiles(Id: number): Promise<File> {
    return new Promise<File>((resolve, reject) => {
      this.ws.Command(Command.RegistryGetFile, {Id}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region FileAccessServer

  registerUploadFile(FileName): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      this.ws.sessionProlongation();
      this.ws.Command(Command.FileAccessServerRegister, {FileName})
        .then(result => resolve(result.FileId))
        .catch(error => reject(error));
    });
  }

  // sendFile(FileId: string, AttachFiles: Array<any>): Promise<any> {
  //   return new Promise<any>((resolve, reject) => {
  //     const files = AttachFiles;
  //     const formData = new FormData();
  //     for (const file of files) {
  //       formData.append('file', file);
  //     }
  //     // console.log(AttachFiles);
  //     // console.log('/files/' + FileId, formData);
  //     const sub = this.http.post('/files/' + FileId, formData).subscribe({
  //       next: data => {
  //         resolve(data);
  //         sub.unsubscribe();
  //       },
  //       error: error => reject(error)
  //     });
  //   });
  // }
  sendFile(FileId, AttachFiles: FileList): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      const files: FileList = AttachFiles;
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('file', files[i]);
      }
      const sub = this.http.post('/files/' + FileId, formData).subscribe({
        next: data => {
          console.log(data);
          resolve(data);
          sub.unsubscribe();
        },
        error: error => {
          console.log(error);
          reject(error);
        }
      });
    });
  }

  getFile(GetUrl) {
    const link = document.createElement('a');
    link.href = GetUrl;
    link.target = '_blank';
    link.click();
  };

  // endregion

  // region Providers
  getMerchantProviders(MercId: number): Promise<Provider[]> {
    return new Promise<Provider[]>((resolve, reject) => {
      this.ws.Command(Command.ProvidersGetAll, {MercId}).then(result => {
        resolve(result.Views);
      }).catch(error => {
        reject(error);
      });
    });
  }

  providersChangeVisibility(MercId: number, ProviderId: number, Visibility: boolean): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ProvidersChangeVisibility, {MercId, ProviderId, Visibility}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  providersChangeConnectionStatus(MercId: number, ProviderId: number, ConnectionStatus: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ProvidersChangeConnectionStatus, {MercId, ProviderId, ConnectionStatus}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region AutoTester
  getTests(IncludeDisabled: boolean): Promise<Test[]> {
    return new Promise<Test[]>((resolve, reject) => {
      this.ws.Command(Command.GetTests, {IncludeDisabled}).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getTestCases(TestId: number, IncludeDisabled: boolean): Promise<Case[]> {
    return new Promise<Case[]>((resolve, reject) => {
      this.ws.Command(Command.GetTestCases, {TestId, IncludeDisabled}).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });
  }

  upsertTest(Test: Test): Promise<Test> {
    return new Promise<Test>((resolve, reject) => {
      this.ws.Command(Command.UpsertTest, Test).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });
  }

  upsertTestCase(Case: Case): Promise<Case> {
    return new Promise<Case>((resolve, reject) => {
      this.ws.Command(Command.UpsertTestCase, Case).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getTesterSettings(): Promise<AutoTesterSetting[]> {
    return new Promise<AutoTesterSetting[]>((resolve, reject) => {
      this.ws.Command(Command.GetAllAutoTesterSettings, {}).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });
  }

  upsertTestSetting(Setting: AutoTesterSetting): Promise<AutoTesterSetting> {
    return new Promise<AutoTesterSetting>((resolve, reject) => {
      this.ws.Command(Command.UpsertAutoTesterSettings, Setting).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });
  }

  prepareAutoTesterPayload(Payload: { SettingId: number, Payload: { TestId: number, CaseId?: number } }): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.PrepareAutoTesterPayload, Payload).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getAutoTesterResults(filter: {
    TestId?: number, CaseId?: number, DateFrom?: string, DateTo?: string, Count?: number, Id?: number
  }): Promise<AutoTesterResult[]> {
    return new Promise<AutoTesterResult[]>((resolve, reject) => {
      this.ws.Command(Command.GetAutoTesterResults, filter).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getAutoTesterGroupResults(filter: { DateFrom: string, DateTo: string, Count: number, Index: number }): Promise<AutoTesterGroupResult[]> {
    return new Promise<AutoTesterGroupResult[]>((resolve, reject) => {
      this.ws.Command(Command.GetAutoTesterGroupResults, filter).then(result => {
        resolve(result.Groups);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getDetailAutoTesterGroupResults(GroupId: string): Promise<AutoTesterGroupResult> {
    return new Promise<AutoTesterGroupResult>((resolve, reject) => {
      this.ws.Command(Command.GetDetailAutoTesterGroupResults, {GroupId}).then(result => {
        resolve(result.GroupResult);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region Payment Routes

  // Получить список роутов
  getAllPaymentRoutes(MercId: number, Filter?: {
    AuthId?: number;
    PaymentMethodId?: number;
    Currency?: string;
    TerminalAccessId?: string;
  }): Promise<PaymentRoute[]> {
    return new Promise<PaymentRoute[]>((resolve, reject) => {
      this.ws.Command(Command.GetAllPaymentRoutes, {MercId, Filter}).then(result => {
        resolve(result.PaymentRouteViews);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить данные для создания роута
  getPaymentRoutesRelatedData(MercId: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.GetRelatedDataPaymentRoutes, {MercId}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Получить детали роута
  getPaymentRouteRules(MercId: number, Route: PaymentRoute): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.GetPaymentRouteRules, {MercId, PaymentRouteId: Route.Id}).then(result => {
        resolve(result.RulesView);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // получить список терминалов по фильтру
  getPaymentRouteRuleRelatedData(MercId: number, Route: PaymentRoute, RuleId: number): Promise<{
    Providers: {
      Id: number;
      Name: string;
      Terminals: {
        Id: number;
        Name: string;
        Enabled: boolean;
      }[]
    }[];
    CardCategories: { Name: string }[];
    CardBrands: { Name: string }[];
    CardCountries: { Alpha3: string; Name: string }[];
    CardTypes: { Name: string }[];
    CardBanks: { Name: string }[];
    BinList: { Bin: number; BankName: string }[];
  }> {
    return new Promise<{
      Providers: {
        Id: number;
        Name: string;
        Terminals: {
          Id: number;
          Name: string;
          Enabled: boolean;
        }[]
      }[];
      CardCategories: { Name: string }[];
      CardBrands: { Name: string }[];
      CardCountries: { Alpha3: string; Name: string }[];
      CardTypes: { Name: string }[];
      CardBanks: { Name: string }[];
      BinList: { Bin: number; BankName: string }[];
    }>((resolve, reject) => {
      this.ws.Command(Command.GetPaymentRouteRuleRelatedData, {
        MercId,
        PaymentRouteId: Route.Id,
        PaymentRouteRuleId: RuleId
      }).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Обновить правило роута
  updatePaymentRouteRule(PaymentRouteRule: PaymentRouteRule): Promise<PaymentRouteRule> {
    return new Promise<PaymentRouteRule>((resolve, reject) => {
      this.ws.Command(Command.UpdatePaymentRouteRule, PaymentRouteRule).then(result => {
        resolve(result.PaymentRouteRule);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // Установить приоритет роута
  setPriorityPaymentRouteRule(MercId: number, PaymentRouteRule: PaymentRouteRule): Promise<{ Id: number, Priority: number }> {
    return new Promise<{ Id: number, Priority: number }>((resolve, reject) => {
      this.ws.Command(Command.SetPriorityPaymentRouteRule, {
        MercId,
        Priority: PaymentRouteRule.Priority,
        PaymentRouteId: PaymentRouteRule.PaymentRouteId,
        PaymentRouteRuleId: PaymentRouteRule.Id
      }).then(result => {
        resolve(result.PaymentRouteRule);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region Payment Links
  getPaymentLinks(MercId: number, AuthId: number, DateFrom: string, DateTo: string, Count: number, Id?: number): Promise<PaymentLink[]> {
    return new Promise<PaymentLink[]>((resolve, reject) => {
      this.ws.Command(Command.GetAllPaymentLink, {
        Id,
        MercId,
        AuthId,
        DateFrom,
        DateTo,
        Count
      }).then(result => {
        resolve(result.PaymentLinks);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getPaymentLinkTransactions(PaymentLinkId: number): Promise<Transaction[]> {
    return new Promise<Transaction[]>((resolve, reject) => {
      this.ws.Command(Command.GetTransactionsPaymentLink, {PaymentLinkId}).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });
  }

// AdminArea.PaymentLink.GetTransactions
//  {
//   "PaymentLinkId": 0
// }
  // endregion

  // region Checkout Page

  getAllCheckoutPage(MercId: number): Promise<CheckoutPage[]> {
    return new Promise<CheckoutPage[]>((resolve, reject) => {
      this.ws.Command(Command.CheckoutPageGetAll, {MercId}).then(result => {
        resolve(result.CheckoutPages);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getAllPermissionRoles(MercId: number): Promise<PermissionRole[]> {
    return new Promise<PermissionRole[]>((resolve, reject) => {
      this.ws.Command(Command.PermissionRolesGetAll, {MercId}).then(result => {
        resolve(result.PermissionRoles);
      }).catch(error => {
        reject(error);
      });
    });
  }

  updateCheckoutPage(MercId: number, Model: CheckoutPage): Promise<CheckoutPage> {
    return new Promise<CheckoutPage>((resolve, reject) => {
      this.ws.Command(Command.CheckoutPageUpdate, {MercId, Model}).then(result => {
        resolve(result.CheckoutPage);
      }).catch(error => {
        reject(error);
      });
    });
  }

  addCheckoutPage(MercId: number, Model: CheckoutPage): Promise<CheckoutPage> {
    return new Promise<CheckoutPage>((resolve, reject) => {
      this.ws.Command(Command.CheckoutPageAdd, Model).then(result => {
        resolve(result.CheckoutPage);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getRelatedDataCheckoutPage(MercId: number): Promise<{
    Languages: { Alpha2: string, Name: string }[];
    PaymentMethods: { Id: number, Name: string, Logo: string }[];
    Websites: { Id: number, Name: string; PaymentMethods: { Id: number }[] }[];
    CustomInputs: { Name: string; Pattern: string; Type: string; JPath: string, Required: boolean }[];
  }> {
    return new Promise<{
      Languages: { Alpha2: string, Name: string }[];
      PaymentMethods: { Id: number, Name: string, Logo: string }[];
      Websites: { Id: number, Name: string; PaymentMethods: { Id: number }[] }[];
      CustomInputs: { Name: string; Pattern: string; Type: string; JPath: string, Required: boolean }[];
    }>((resolve, reject) => {
      this.ws.Command(Command.CheckoutPageGetRelatedData, {MercId}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  setActiveCheckoutPage(MercId: number, CheckoutPage: CheckoutPage): Promise<{ Id: number, Active: boolean }[]> {
    return new Promise<{ Id: number, Active: boolean }[]>((resolve, reject) => {
      this.ws.Command(Command.CheckoutPageSetActive, {MercId, CheckoutPageId: CheckoutPage.Id}).then(result => {
        resolve(result.CheckoutPages);
      }).catch(error => {
        reject(error);
      });
    });
  }

  deleteCheckoutPage(MercId: number, CheckoutPage: CheckoutPage): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.CheckoutPageDelete, {MercId, CheckoutPageId: CheckoutPage.Id}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region Indicators

  getAllIndicatorsTypes(): Promise<IndicatorType[]> {
    return new Promise<IndicatorType[]>((resolve, reject) => {
      this.ws.Command(Command.IndicatorsTypesGetAll, {}).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getRelatedDataIndicatorsTypes(): Promise<{
    DatasetType: string[];
    SpanType: string[];
    IndicatorType: string[];
    FieldMethodType: string[];
    FieldType: string[];
  }> {
    return new Promise<{
      DatasetType: string[];
      SpanType: string[];
      IndicatorType: string[];
      FieldMethodType: string[];
      FieldType: string[];
    }>((resolve, reject) => {
      this.ws.Command(Command.IndicatorsTypesGetRelatedData, {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  validateIndicatorsTypes(CounterType: string): Promise<any[]> {
    return new Promise<any[]>((resolve, reject) => {
      this.ws.Command(Command.IndicatorsTypesValidate, {CounterType}).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });
  }

  changeActivityIndicatorsTypes(CounterType: string): Promise<IndicatorType> {
    return new Promise<IndicatorType>((resolve, reject) => {
      this.ws.Command(Command.IndicatorsTypesChangeActivity, {CounterType}).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });
  }

  upsertIndicatorsTypes(IndicatorType: IndicatorType): Promise<IndicatorType> {
    return new Promise<IndicatorType>((resolve, reject) => {
      this.ws.Command(Command.IndicatorsTypesUpsert, IndicatorType).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getAllIndicatorsCounters(IncludeDisabled): Promise<IndicatorCounter[]> {
    return new Promise<IndicatorCounter[]>((resolve, reject) => {
      this.ws.Command(Command.IndicatorsCountersGetAll, {IncludeDisabled}).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getRelatedDataIndicatorsCounters(): Promise<{
    CounterTypes: string[], SpanType: string[], TimeZoneIds: {
      DisplayName: string;
      Id: string;
      StandardName: string;
      UtcOffset: any
    }[]
  }> {
    return new Promise<{
      CounterTypes: string[], SpanType: string[], TimeZoneIds: {
        DisplayName: string;
        Id: string;
        StandardName: string;
        UtcOffset: string
      }[]
    }>((resolve, reject) => {
      this.ws.Command(Command.IndicatorsCountersGetRelatedData, {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  changeActivityIndicatorsCounters(Id: number): Promise<IndicatorCounter> {
    return new Promise<IndicatorCounter>((resolve, reject) => {
      this.ws.Command(Command.IndicatorsCountersChangeActivity, {Id}).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });
  }

  upsertIndicatorsCounters(IndicatorCounter: IndicatorCounter): Promise<IndicatorCounter> {
    return new Promise<IndicatorCounter>((resolve, reject) => {
      this.ws.Command(Command.IndicatorsCountersUpsert, IndicatorCounter).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region History

  getHistoryReferences(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.GetHistoryReferences, {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getHistoryData(DateFrom: string, DateTo: string, Filter: any, Count?: number, Id?: number): Promise<HistoryData[]> {
    return new Promise<HistoryData[]>((resolve, reject) => {
      this.ws.Command(Command.GetHistoryData, {
        DateFrom,
        DateTo,
        Filter,
        Count: Count ? Count : 10,
        Id
      }).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });

  }

  // endregion

  // region Billing

  getBillingInvoice(MercId: number, DateFrom: string, DateTo: string, Count?: number, Id?: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.GetBillingInvoices, {
        MercId,
        DateFrom,
        DateTo,
        Count: Count ? Count : 10,
        Id
      }).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });
  }

  addBillingInvoice(Invoice: BillingInvoice): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.CreateBillingInvoices, Invoice)
        .then(result => resolve(result))
        .catch(error => reject(error));
    });
  }

  updateBillingInvoice(Id: number, Status: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.UpdateBillingInvoices, {Id, Status}).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });

  }

  getBillingInvoiceFile(Id: number): Promise<{ FileLink: string }> {
    return new Promise<{ FileLink: string }>((resolve, reject) => {
      this.ws.Command(Command.GetFileBillingInvoices, {Id}).then(result => {
        resolve(result.Model);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region Releases

  getAdaptersVersions(): Promise<{ Adapters: AdapterInfo[], Application: AdapterInfo[] }> {
    return new Promise<{ Adapters: AdapterInfo[], Application: AdapterInfo[] }>((resolve, reject) => {
      this.ws.Command(Command.GetCurrentAdaptersVersion, {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getReleaseProcessesRelatedData(Version: string) {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReleasesProcessesGetRelatedData, {Version}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getReleaseConfigurationsRelatedData(Version: string) {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReleasesConfigurationsGetRelatedData, {Version}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getReleaseMetaDataRelatedData(Version: string) {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReleasesMetaDataGetRelatedData, {Version}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getReleasePatches(version: string): Promise<Release[]> {
    return new Promise<Release[]>((resolve, reject) => {
      this.ws.Command(Command.ReleasesPatchGetAll, {Version: version}).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getAllRelease(Count?: number, Version?: string): Promise<Release[]> {
    return new Promise<Release[]>((resolve, reject) => {
      this.ws.Command(Command.ReleasesGetAll, {
        Count: Count ? Count : 10,
        Version
      }).then(result => {
        resolve(result.Releases);
      }).catch(error => {
        reject(error);
      });
    });
  }

  makeReleaseFile(Version: string): Promise<Release> {
    return new Promise<Release>((resolve, reject) => {
      this.ws.Command(Command.ReleasesMakeFile, {Version}).then(result => {
        resolve(result.FileId);
      }).catch(error => {
        reject(error);
      });
    });
  }


  updateReleaseInstruction(Version: string, Instruction: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReleasesInstructionUpdate, {Version, Instruction}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  updateReleaseConfigurations(Version: string, Adapters: any, Applications): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReleasesConfigurationsUpdate, {Version, Adapters, Applications}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  updateReleaseProcesses(Version: string, ManualIncluded: any): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReleasesProcessesUpdate, {Version, ManualIncluded}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  changeOrderReleaseMetaData(Version: string, PreviousOrder: number, NextOrder: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReleasesMetaDataChangeOrder, {Version, PreviousOrder, NextOrder}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  addReleaseMetaDataScript(Version: string, TableName: string, ScriptName: string, Value: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReleasesMetaDataScriptAdd, {Version, TableName, ScriptName, Value}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  deleteReleaseMetaDataScript(Version: string, TableName: string, ScriptName: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReleasesMetaDataScriptDelete, {Version, TableName, ScriptName}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  updateReleaseMetaData(Version: string, Scripts: any): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReleasesMetaDataUpdate, {Version, Scripts}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  updateRelease(Version: string, ReleaseData: any): Promise<Release> {
    return new Promise<Release>((resolve, reject) => {
      this.ws.Command(Command.ReleasesUpdate, {Version, ReleaseData}).then(result => {
        resolve(result.Release);
      }).catch(error => {
        reject(error);
      });
    });
  }

  createRelease(): Promise<Release> {
    return new Promise<Release>((resolve, reject) => {
      this.ws.Command(Command.ReleasesCreate, {}).then(result => {
        resolve(result.Release);
      }).catch(error => {
        reject(error);
      });
    });
  }

  createReleasePatch(): Promise<Release> {
    return new Promise<Release>((resolve, reject) => {
      this.ws.Command(Command.ReleasesPatchCreate, {}).then(result => {
        resolve(result.Release);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // createRelease(Release: {
  //   IsPatch: boolean,
  //   WFMProcesses: { Enabled: boolean, Processes: [] },
  //   AdapterConfiguration: { Enabled: boolean },
  //   Scheduler: { Enabled: boolean },
  //   Permissions: { Enabled: boolean },
  //   References: { Enabled: boolean },
  //   Indicators: { Enabled: boolean }
  //   System: { Enabled: boolean }
  // }): Promise<Release> {
  //   return new Promise<Release>((resolve, reject) => {
  //     this.ws.Command(Command.ReleasesCreate, Release).then(result => {
  //       resolve(result.Release);
  //     }).catch(error => {
  //       reject(error);
  //     });
  //   });
  // }

  blockRelease(Version: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReleasesBlock, {
        Version
      }).then(result => {
        resolve(result.Release);
      }).catch(error => {
        reject(error);
      });
    });
  }

  deleteRelease(Version: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.ReleasesDelete, {
        Version
      }).then(result => {
        resolve(result.Releases);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion

  // region Translate

  getKeyFilterRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.KeyFilterRelatedData, {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getLocalizationKeys(Filter: { Key: string, DefaultValue: string, Applications: string[], Contexts: string[] }, Count?: number, StartIndex?: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.KeyGetListFiltered, {
        Key: Filter.Key ? Filter.Key : null,
        DefaultValue: Filter.DefaultValue ? Filter.DefaultValue : null,
        Applications: Filter.Applications ? Filter.Applications : null,
        Contexts: Filter.Contexts ? Filter.Contexts : null,
        Count: Count ? Count : 10,
        StartIndex
      }).then(result => {
        resolve(result.LocalizationKeys);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getKeyAddRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.KeyAddRelatedData, {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getKeyUpdateRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.KeyUpdateGetRelatedData, {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  addLocalizationKey(Application: string, Key: string, Context: string, DefaultValue: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.KeyAdd, {
        Key,
        DefaultValue,
        Application,
        Context
      }).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }


  updateLocalizationKey(Id: number, Application: string, Key: string, Context: string, DefaultValue: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.KeyUpdate, {
        Id,
        Key,
        DefaultValue,
        Application,
        Context
      }).then(result => {
        resolve(result.LocalizationKey);
      }).catch(error => {
        reject(error);
      });
    });
  }

  deleteLocalizationKey(Id: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.KeyDelete, {
        Id
      }).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getTranslateFilterRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TranslateFilterGetRelatedData, {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getLocalizationTranslate(Filter: { Key: string, Value: string, DefaultValue: string, Applications: string[], Contexts: string[], Languages: string[] }, Count?: number, StartIndex?: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TranslateGetListFiltered, {
        Key: Filter.Key ? Filter.Key : null,
        Value: Filter.Value ? Filter.Value : null,
        DefaultValue: Filter.DefaultValue ? Filter.DefaultValue : null,
        Applications: Filter.Applications ? Filter.Applications : null,
        Contexts: Filter.Contexts ? Filter.Contexts : null,
        Languages: Filter.Languages ? Filter.Languages : null,
        Count: Count ? Count : 10,
        StartIndex
      }).then(result => {
        resolve(result.LocalizationTranslates);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getTranslateAddRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TranslateAddRelatedData, {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getTranslateUpdateRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TranslateUpdateGetRelatedData, {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  addLocalizationTranslate(KeyId: number, Language: string, Value: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TranslateAdd, {
        KeyId,
        Language,
        Value
      }).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  updateLocalizationTranslate(Id: number, KeyId: number, Language: string, Value: string): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TranslateUpdate, {
        Id,
        KeyId,
        Language,
        Value
      }).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  deleteLocalizationTranslate(Id: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TranslateDelete, {
        Id
      }).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  exportLocalizationTranslates(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TranslateExport, {}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  importLocalizationTranslates(Localizations: any[]): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.TranslateImport, {Localizations}).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }


  // endregion

  // region FileBindings

  getBindingOwners(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.BindingFileGetOwners, {})
        .then(result => {
          resolve(result.Models);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  getFileBindings(Owner: string, Id?: number, Count?: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.BindingFileGetAll, {Owner, Id, Count: Count ? Count : 10})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  updateFileBinding(Id: number, File: { StoreId: string; FileName: string; }): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.BindingFileUpdate, {Id, File})
        .then(result => {
          resolve(result.Model);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  deleteFileBinding(Id: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.BindingFileDelete, {Id})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // endregion

  // region Email Templates

  getEmailTemplates(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.GetAllEmailTemplates, {})
        .then(result => {
          resolve(result.EmailTemplates);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  updateEmailTemplate(template): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.UpdateEmailTemplates, {...template})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  addEmailTemplate(template): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AddEmailTemplates, {...template})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  deleteEmailTemplate(Id: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.DeleteEmailTemplate, {Id})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // endregion

  // region Bin List

  getBinListRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.GetBinListRelatedData, {})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  getAddOrUpdateBinListRelatedData(): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.GetAddOrUpdateBinListRelatedData, {})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  getBinList(Filter: any, Count: number, AfterBin?: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.GetBinList, {Filter, AfterBin, Count})
        .then(result => {
          resolve(result.Bins);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  deleteBin(Bin: number): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.DeleteBin, {Bin})
        .then(result => {
          resolve(result);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  addBin(BinInfo: BinInfo): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.AddBin, BinInfo)
        .then(result => {
          resolve(result.Bin);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  updateBin(BinInfo: BinInfo): Promise<any> {
    return new Promise<any>((resolve, reject) => {
      this.ws.Command(Command.UpdateBin, BinInfo)
        .then(result => {
          resolve(result.Bin);
        })
        .catch(error => {
          reject(error);
        });
    });
  }

  // endregion

  // region Other
  // Получить справочники стран
  getCountries(quiet?: boolean): Promise<Country[]> {
    return new Promise<Country[]>((resolve, reject) =>
      this.ws.Command(Command.GetCountries, {}, quiet)
        .then(result => resolve(result.Countries))
        .catch(error => reject(error))
    );
  }

  getBinInfo(Bin: string): Promise<BinInfo[]> {
    return new Promise<BinInfo[]>((resolve, reject) => {
      this.ws.Command(Command.GetBinInfo, {Bin}, true).then(result => {
        resolve(result.BinsInfo);
      }).catch(error => {
        reject(error);
      });
    });
  }

  getBankInfo(Bank: string): Promise<{ Name: string }[]> {
    return new Promise<{ Name: string }[]>((resolve, reject) => {
      this.ws.Command(Command.GetBankInfo, {
        Filters: [{
          Name: 'name',
          ComparisonOperator: 'Regex',
          Value: Bank
        }]
      }).then(result => {
        resolve(result.Models);
      }).catch(error => {
        reject(error);
      });
    });
  }

  // endregion
}
