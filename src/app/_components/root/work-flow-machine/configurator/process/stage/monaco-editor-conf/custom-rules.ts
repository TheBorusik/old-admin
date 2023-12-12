export const foregroundColors = {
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
  {token: 'Context', foreground: foregroundColors.Context},
  {token: 'Command', foreground: foregroundColors.Command},
  {token: 'InitCommand', foreground: foregroundColors.Command},
  {token: 'ErrorResult', foreground: foregroundColors.Error},
  {token: 'Error', foreground: foregroundColors.Error},
  {token: 'Success', foreground: foregroundColors.Result},
  {token: 'InitObject', foreground: foregroundColors.Command},
  {token: 'Sub', foreground: foregroundColors.Init},
  {token: 'JToken', foreground: foregroundColors.Type},
  {token: 'JObject', foreground: foregroundColors.Type},
  {token: 'JArray', foreground: foregroundColors.Type},
  {token: 'QB', foreground: foregroundColors.Type},
  {token: 'DQB', foreground: foregroundColors.Type},
  {token: 'DateTime', foreground: foregroundColors.Type},
  {token: 'TimeSpan', foreground: foregroundColors.Type},
  {token: 'Session', foreground: foregroundColors.Type},
  {token: 'Event', foreground: foregroundColors.Result},
  {token: 'Result', foreground: foregroundColors.Result},
  {token: 'ResultCode', foreground: foregroundColors.Enum},
  {token: 'ResultCodes', foreground: foregroundColors.Enum},
  {token: 'CommandResult', foreground: foregroundColors.Result},
];




