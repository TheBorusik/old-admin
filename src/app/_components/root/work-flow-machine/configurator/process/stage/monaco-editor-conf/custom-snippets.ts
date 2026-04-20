import {csharp} from './custom-lang';

export const getKeyword = (name, range) => ({
  label: name,
  kind: monaco.languages.CompletionItemKind.Keyword,
  insertText: name,
  range: range,
}) as monaco.languages.CompletionItem;
export const getSnippet = (name, text, doc, range): monaco.languages.CompletionItem => ({
  label: name,
  kind: monaco.languages.CompletionItemKind.Snippet,
  insertText: text,
  documentation: doc,
  insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  range: range
});
export const getKeyWords = (range) => keyWords.map(x => getKeyword(x, range));
export const getSnippets = (range) => snippets.map(x => getSnippet(x.name, x.text, x.doc, range));
export const ReplaceProcess = (name: string, completions: monaco.languages.CompletionItem[]) => completions.map(x => {
  x.insertText = x.insertText.replace('{ProcessResultName}', name);
  return x;
})

const snippets = [
  {
    name: 'join',
    text: 'Join(${1:arr}, x => x.${2:leftId}, y => y.${3:rightId}, (x, y) => ((JObject)x).AddOrUpdate("${4:prop}", (${5:type})${6:value}));',
    doc: 'Join'
  },
  {
    name: 'where',
    text: 'Where(x => x.${1:left} == ${2:right});',
    doc: 'Where'
  },
  {
    name: 'select',
    text: 'Select(x => ${1:value});',
    doc: 'Select'
  },
  {
    name: 'jo',
    text: 'JObject.FromObject(new {\n\t$0\n});\n',
    doc: 'JObject.FromObject'
  },
  {
    name: 'ja',
    text: 'JArray.FromObject(new []{\n\t$0\n});\n',
    doc: 'JArray.FromObject'
  },
  {
    name: 'remove',
    text: 'Remove("${1:name}");',
    doc: 'JObject.Remove'
  },
  {
    name: 'addOrUpdate',
    text: 'AddOrUpdate("${1:name}" , ${2:value});',
    doc: 'JObject.AddOrUpdate'
  },
  {
    name: 'asd',
    text: '(JArray)Context.${1:condition};',
    doc: 'AsDynamic'
  },
  {
    name: 'asja',
    text: 'AsJArray();',
    doc: 'AsJArray'
  },
  {
    name: 'cast',
    text: '((${1:type})${2:value});',
    doc: 'Cast JObject'
  },
  {
    name: 'castjo',
    text: '((JObject)${1:value});',
    doc: 'Cast JObject'
  },
  {
    name: 'castja',
    text: '((JArray)${1:value});',
    doc: 'Cast JObject'
  },
  {
    name: 'string.IsNullOrWhiteSpace',
    text: 'string.IsNullOrWhiteSpace(${1:subject}) ? ${2:true} : ${3:false};',
    doc: 'string.IsNullOrWhiteSpace'
  },
  {
    name: '$',
    text: '$"{${1:value}}"',
    doc: 'string interpolation'
  },
  {
    name: '$$',
    text: '$"x => {${1:value}}"',
    doc: 'string interpolation query'
  },
  {
    name: 'salError',
    text: 'Error = SalError.CreateDto("${1:value}","${2:value}");',
    doc: 'salError'
  },
  {
    name: 'sw',
    text: 'switch ((string)ResultCode) {\n' +
      '\tcase ResultCodes.Success : \n' +
      '\t\treturn;\n' +
      '\tdefault : \n' +
      '\t\treturn;\n' +
      '};\n',
    doc: 'switch'
  },
  {
    name: 'successTry',
    text: `
try
{
    $\{1:value\}
}
catch (Exception e)
{
    return Failed;
}
    `
    ,
    doc: 'successTry'
  },
  {
    name: 're',
    text: 'ReturnProperties = new [] {\n' +
      '\t"${1:value}"\n' +
      '});\n',
    doc: 'return properties'
  },
  {
    name: 'qbc',
    text: 'QB.Condition("${1:type}" , "${2:name}" ,"${3:compare}",${4:value}),',
    doc: 'QB.Condition'
  },
  {
    name: 'qbg',
    text: 'QB.Group("${1:compare}" , new [] {\n' +
      '\t${2:value}\n' +
      '}),\n',
    doc: 'QB.Group'
  },
  {
    name: 'qbf',
    text: 'QB.Filter("${1:compare}" , new [] {\n' +
      '\t${2:value}\n' +
      '});\n',
    doc: 'QB.Filter'
  },
  {
    name: 'qbo',
    text: 'QB.OrderBy("${1:name}" , ${2:desc});',
    doc: 'QB.OrderBy'
  },
  {
    name: 'dqbc',
    text: 'DQB.Condition("${1:name}" ,"${2:compare}",${3:value}),',
    doc: 'DQB.Condition'
  },
  {
    name: 'dqbcl',
    text: 'DQB.Condition("${1:logical}" , "${2:name}" ,"${3:compare}",${4:value}),',
    doc: 'DQB.ConditionLogical'
  },
  {
    name: 'dqbg',
    text: 'DQB.Group(new [] {\n' +
      '\t${1:value}\n' +
      '}),\n',
    doc: 'DQB.Group'
  },
  {
    name: 'dqbgl',
    text: 'DQB.Group("${1:logical}" , new [] {\n' +
      '\t${2:value}\n' +
      '}),\n',
    doc: 'DQB.GroupLogical'
  },
  {
    name: 'dqbf',
    text: 'DQB.Filters( new [] {\n' +
      '\t${1:value}\n' +
      '});\n',
    doc: 'DQB.Filters'
  },
  {
    name: 'dqbo',
    text: 'DQB.OrderData("${1:name}" , ${2:desc});',
    doc: 'DQB.OrderData'
  },
  {
    name: 'crudData',
    text: 'var body = new {\n' +
      '\t${1:value}\n' +
      '};\n' +
      '\n' +
      'return new CRUDData(body);\n'
    ,
    doc: 'crudData'
  },
  {
    name: 'commandData',
    text: 'var body = new {\n' +
      '\t${1:value}\n' +
      '};\n' +
      '\n' +
      'return new CommandData(body);\n'
    ,
    doc: 'commandData'
  },
  {
    name: 'subData',
    text: 'var body = new {\n' +
      '\t${1:value}\n' +
      '};\n' +
      '\n' +
      'return new SubData(body);\n'
    ,
    doc: 'subData'
  },
  {
    name: 'eventData',
    text: 'var body = new {\n' +
      '\t${1:value}\n' +
      '};\n' +
      '\n' +
      'return new EventData(body);\n'
    ,
    doc: 'eventData'
  },
  {
    name: 'successResult',
    text: 'return new SuccessResult(new {ProcessResultName} {\n' +
      '\t${1:value}\n' +
      '};\n'
    ,
    doc: 'eventData'
  },
  {
    name: 'failedResult',
    text: 'return Failed((JOject)Error);',
    doc: 'eventData'
  },
  {
    name: 'prop',
    text: 'public ${2:object} ${1:name} { get; set; }\n',
    doc: 'prop'
  },
];
const keyWords = [
  'ReturnProperties',
  'Operator',
  'Context',
  'Command',
  'CommandResult',
  'InitCommand',
  'InitObject',
  'Sub',
  'JObject',
  'JArray',
  'Session',
  'Result',
  'ResultCode',
  'ResultCodes',
  'Success',
  'Error',
  'Descriptor',
  'Event',
  'Order',
  'Orders',
  'OrderUnique',
  'TransactionId',
  'OrderId',
  'Amount',
  'Description',
  'Auth',
  'Auths',
  'AuthId',
  'MercId',
  'Terminal',
  'Terminals',
  'TerminalId',
  'TerminalAccess',
  'TerminalAccesses',
  'TerminalAccessId',
  'Setting',
  'Settings',
  'SettingId',
  'Channel',
  'Gate',
  'Brand',
  'Mps',
  'CardCountry',
  'CardIssuingBank',
  'IssuingBank',
  'Bin',
  'CountryName',
  'MaskNumber()',
  'SHA256()',
  'CardNumberHash',
  'CardHolderEmail',
  'CardHolderPhone',
  'UpdateDateTime',
  'Currency',
  'CardInfo',
  'BinInfo',
  'ClientInfo',
  'AdditionalInfo',
  'PaymentOrder',
  'Rrn',
  'GateTransactionId',
  'ExecDateTime',
  'AccpInfo',
  'OperType',
  'Code',
  'Message',
  'FeeName',
  'FeeAmount',
  'Commision',
  'Account',
  'AccountNumber',
  'State',
  'StateDescription',
  'Completed',
  'New',
  'InProcess',
  'Canceled',
  'Method',
  'Refund',
  'Reversal',
  'Credit',
  'Debit',
  'Direct',
  'P2P',
  'ECOM',
  'VISA',
  'MASTER',
  'MIR',
  'PaymentSystem',
  'PaymentMethod',
  'TransactionId',
  'Transaction',
  'Website',
  'IpAddress',
  'Name',
  'Enabled',
  'BindingId',
  'Card',
  'Equal',
  'NotEqual',
  'LessThan',
  'LessThanOrEqual',
  'GreaterThan',
  'GreaterThanOrEqual',
  'StartsWith',
  'Contains',
  'EndsWith',
  'Regex',
  'RegexCase',
  'NotStartsWith',
  'NotContains',
  'NotEndsWith',
  'NotRegex',
  'NotRegexCase',
  'In',
  'NotIn',
  'Between',
  'NotBetween',
  'IsNull',
  'IsNotNull',
  'JsonIn',
  'JsonNotIn',
  'And',
  'Or',
  'FeeGroup',
  'FeeRate',
  'Fee',
  'PaymentLink',
  'PaymentLinks',
  'Manager',
  'Managers',
  'ManagersMerchantsRelation',
  'ManagersMerchantsRelations',
  'Agent',
  'Agents',
  'Director',
  'Directors',
  'Supervisor',
  'Supervisors',
  'ProductManager',
  'ProductManagers',
  'Manager',
  'Managers',
  'Provider',
  'Providers',
  'Merchant',
  'Merchants',
  'AgentManagers',
  'ManagerSupervisors',
  ...csharp.keywords,
  // ...csharp.parenFollows, // вызывает дубли в посказках.
  // ...csharp.operators // не дает подсказок при начальном значении ввода, возможно излишни.
];
