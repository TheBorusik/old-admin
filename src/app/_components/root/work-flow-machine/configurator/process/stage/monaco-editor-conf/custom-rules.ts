const colors = {
  Context: '#e4bb2d',
  Init: '#c165f3',
  Type: '#3dc990',
  Command: '#019aee',
  Result: '#59c132',
  Error: '#ea4d4d',
  Enum: '#ff8400',
};

export const customTokens = [
  'InitObject',
  'Sub',
  'InitCommand',
  'CommandResult',
  'ResultCodes',
  'ResultCode',
  'Context',
  'Command',
  'JToken',
  'JObject',
  'JArray',
  'Result',
  'Event',
  'Success',
  'ErrorResult',
  'Error',
  'QB',
  'DQB',
  'Session',
  'DateTime',
  'TimeSpan'
].map(x => ([x, x]));

export const rules = [
  {token: 'Context', foreground: colors.Context},
  {token: 'Command', foreground: colors.Command},
  {token: 'InitCommand', foreground: colors.Command},
  {token: 'ErrorResult', foreground: colors.Error},
  {token: 'Error', foreground: colors.Error},
  {token: 'Success', foreground: colors.Result},
  {token: 'InitObject', foreground: colors.Command},
  {token: 'Sub', foreground: colors.Init},
  {token: 'JToken', foreground: colors.Type},
  {token: 'JObject', foreground: colors.Type},
  {token: 'JArray', foreground: colors.Type},
  {token: 'QB', foreground: colors.Type},
  {token: 'DQB', foreground: colors.Type},
  {token: 'DateTime', foreground: colors.Type},
  {token: 'TimeSpan', foreground: colors.Type},
  {token: 'Session', foreground: colors.Type},
  {token: 'Event', foreground: colors.Result},
  {token: 'Result', foreground: colors.Result},
  {token: 'ResultCode', foreground: colors.Enum},
  {token: 'ResultCodes', foreground: colors.Enum},
  {token: 'CommandResult', foreground: colors.Result},
];




