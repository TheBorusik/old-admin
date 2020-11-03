import {Injectable} from '@angular/core';
import {Request, WebSocketService} from '../web-socket/web-socket.service';
import {AppService} from '../app/app.service';

export interface AdapterHealth {
    Name: string;
    Type: string;
    State: string;
    Contour: string;
    StartTime?: string;
    LastStateUpdateTime: string;
    DownTime?: string
}

export interface ErrorOperation {
    CorrelationId: string;
    Contour: string;
    AdapterType: string;
    AdapterName: string;
    TimeStamp: string;

    RoutingKey: string;
    ExchangeType: string;

    Exception: string;
    Payload: string;
    Headers: string;

    ErrorType: string;
    WfmProcessId?: number;
    OrderId?: number;
}

@Injectable({
    providedIn: 'root'
})
export class ObserverService {
    public SYSTEM_SERVICES_DATA: AdapterHealth[] = [];

    public SYSTEM_ERRORS_COMMAND_DATA: ErrorOperation[] = [];
    public SYSTEM_ERRORS_EVENT_DATA: ErrorOperation[] = [];
    public SYSTEM_ERRORS_RESULT_DATA: ErrorOperation[] = [];
    public SYSTEM_ERRORS_WFM_DATA: ErrorOperation[] = [];
    public SYSTEM_ERRORS_OTHER_DATA: ErrorOperation[] = [];

    constructor(private ws: WebSocketService, public app: AppService) {
    }

    // region System
    // region Services
    // Получить список адаптеров
    getSystemServices(): Promise<AdapterHealth[]> {
        const GetAdaptersHealth = new Request();
        GetAdaptersHealth.CorrelationId = 'GetAdaptersHealth_' + ((Math.random() * (999)).toString());
        GetAdaptersHealth.Payload.Type = 'Observer.GetAdaptersHealth';
        GetAdaptersHealth.Payload.Payload = {};
        this.ws.sendMessage(GetAdaptersHealth, true);
        return new Promise<AdapterHealth[]>((resolve, reject) => {
            const sub = this.ws.message.subscribe(result => {
                if (result.CorrelationId === GetAdaptersHealth.CorrelationId) {
                    if (result.Type === 'Response') {
                        const {Payload: {Result, ResultCode}} = result;
                        if (ResultCode === 'Success') {
                            Result.AdaptersHealth.sort((a, b) => {
                                if (a.LastStateUpdateTime > b.LastStateUpdateTime) {
                                    return -1;
                                }
                                if (a.LastStateUpdateTime < b.LastStateUpdateTime) {
                                    return 1;
                                }
                            });
                            Result.AdaptersHealth.forEach((item: AdapterHealth) => {
                                if (item.StartTime) {
                                    item.StartTime = new Date(item.StartTime).toLocaleString();
                                }
                                if (item.DownTime) {
                                    item.DownTime = new Date(item.DownTime).toLocaleString();
                                }
                                if (item.LastStateUpdateTime) {
                                    item.LastStateUpdateTime = new Date(item.LastStateUpdateTime).toLocaleString();
                                }
                            });
                            resolve(Result.AdaptersHealth);
                        } else {
                            reject(JSON.stringify(result.Payload, null, 4));
                        }
                    } else {
                        reject(JSON.stringify(result.Payload, null, 4));
                    }
                    sub.unsubscribe();
                }
            });
        });
    }

    // Удалить запись о статусе адаптера
    deleteAdapterHealth(service: AdapterHealth): Promise<string> {
        const DeleteAdapterHealth = new Request();
        DeleteAdapterHealth.CorrelationId = 'DeleteAdapterHealth_' + ((Math.random() * (999)).toString());
        DeleteAdapterHealth.Payload.Type = 'Observer.DeleteAdapterHealth';
        DeleteAdapterHealth.Payload.Payload = {
            Type: service.Type,
            Name: service.Name,
            Contour: service.Contour
        };
        this.ws.sendMessage(DeleteAdapterHealth, true);
        return new Promise<string>((resolve, reject) => {
            const sub = this.ws.message.subscribe(result => {
                if (result.CorrelationId === DeleteAdapterHealth.CorrelationId) {
                    if (result.Type === 'Response') {
                        const {Payload: {ResultCode}} = result;
                        if (ResultCode === 'Success') {
                            resolve(ResultCode);
                        } else {
                            reject(JSON.stringify(result.Payload, null, 4));
                        }
                    } else {
                        reject(JSON.stringify(result.Payload, null, 4));
                    }
                    sub.unsubscribe();
                }
            });
        });
    }

    // endregion

    // region Errors
    // Получить список ошибок Command
    getErrors(Type: string, TimeStamp?: string, Count?: number): Promise<ErrorOperation[]> {
        const GetErrors = new Request();
        switch (Type) {
            case 'Command': {
                GetErrors.CorrelationId = 'GetCommandErrors_' + ((Math.random() * (999)).toString());
                GetErrors.Payload.Type = 'Observer.GetCommandErrors';
                GetErrors.Payload.Payload = {
                    TimeStamp, Count
                };
                break;
            }
            case 'Result': {
                GetErrors.CorrelationId = 'GetCommandResultErrors_' + ((Math.random() * (999)).toString());
                GetErrors.Payload.Type = 'Observer.GetCommandResultErrors';
                GetErrors.Payload.Payload = {
                    TimeStamp, Count
                };
                break;
            }
            case 'Event': {
                GetErrors.CorrelationId = 'GetEventErrors_' + ((Math.random() * (999)).toString());
                GetErrors.Payload.Type = 'Observer.GetEventErrors';
                GetErrors.Payload.Payload = {
                    TimeStamp, Count
                };
                break;
            }
            case 'WFM': {
                GetErrors.CorrelationId = 'GetWfmErrors_' + ((Math.random() * (999)).toString());
                GetErrors.Payload.Type = 'Observer.GetWfmErrors';
                GetErrors.Payload.Payload = {
                    TimeStamp, Count
                };
                break;
            }
            case 'Other': {
                GetErrors.CorrelationId = 'GetOtherErrors' + ((Math.random() * (999)).toString());
                GetErrors.Payload.Type = 'Observer.GetOtherErrors';
                GetErrors.Payload.Payload = {
                    TimeStamp, Count
                };
                break;
            }
        }
        this.ws.sendMessage(GetErrors, true);
        return new Promise<ErrorOperation[]>((resolve, reject) => {
            const sub = this.ws.message.subscribe(result => {
                if (result.CorrelationId === GetErrors.CorrelationId) {
                    if (result.Type === 'Response') {
                        const {Payload: {Result, ResultCode}} = result;
                        if (ResultCode === 'Success') {
                            Result.ErrorOperations.forEach((item: ErrorOperation) => {
                                item['LocaleTime'] = new Date(item.TimeStamp).toLocaleString() + '.' + new Date(item.TimeStamp).getMilliseconds();
                                item.Headers = JSON.stringify(item.Headers, null, 4);
                                item.Payload = JSON.stringify(item.Payload, null, 4);
                                item.Exception = JSON.stringify(item.Exception, null, 4);
                            });
                            resolve(Result.ErrorOperations);
                        } else {
                            reject(JSON.stringify(result.Payload, null, 4));
                        }
                    } else {
                        reject(JSON.stringify(result.Payload, null, 4));
                    }
                    sub.unsubscribe();
                }
            });
        });
    }

    // Повторить операцию
    resendOperation(CorrelationId: string): Promise<string> {
        const ResendOperation = new Request();
        ResendOperation.CorrelationId = 'ResendOperation_' + ((Math.random() * (999)).toString());
        ResendOperation.Payload.Type = 'Observer.Resend';
        ResendOperation.Payload.Payload = {
            CorrelationId
        };
        this.ws.sendMessage(ResendOperation, true);
        return new Promise<string>((resolve, reject) => {
            const sub = this.ws.message.subscribe(result => {
                if (result.CorrelationId === ResendOperation.CorrelationId) {
                    if (result.Type === 'Response') {
                        const {Payload: {ResultCode, Error}} = result;
                        if (ResultCode === 'Success') {
                            this.app.say('primary', ResultCode);
                            resolve(ResultCode);
                        } else {
                            reject(JSON.stringify(Error.Code, null, 4));
                        }
                    } else {
                        reject(JSON.stringify(result.Payload, null, 4));
                    }
                    sub.unsubscribe();
                }
            });
        });
    }

    // Повторить операцию с новыми параметрами
    resendOperationWithNewData(CorrelationId: string, Payload): Promise<string> {
        const ResendOperationWithNewData = new Request();
        ResendOperationWithNewData.CorrelationId = 'ResendOperationWithNewData_' + ((Math.random() * (999)).toString());
        ResendOperationWithNewData.Payload.Type = 'Observer.ResendWithNewData';
        ResendOperationWithNewData.Payload.Payload = {
            CorrelationId, Payload
        };
        this.ws.sendMessage(ResendOperationWithNewData, true);
        return new Promise<string>((resolve, reject) => {
            const sub = this.ws.message.subscribe(result => {
                if (result.CorrelationId === ResendOperationWithNewData.CorrelationId) {
                    if (result.Type === 'Response') {
                        const {Payload: {ResultCode, Error}} = result;
                        if (ResultCode === 'Success') {
                            this.app.say('primary', ResultCode);
                            resolve(ResultCode);
                        } else {
                            reject(JSON.stringify(Error.Code, null, 4));
                        }
                    } else {
                        reject(JSON.stringify(result.Payload, null, 4));
                    }
                    sub.unsubscribe();
                }
            });
        });
    }

    // Сформировать ответ команды
    sendCommandResult(CorrelationId: string, CommandResult: { Result: object, Error: object, ResultCode: string }): Promise<string> {
        const SendCommandResult = new Request();
        SendCommandResult.CorrelationId = 'SendCommandResult_' + ((Math.random() * (999)).toString());
        SendCommandResult.Payload.Type = 'Observer.SendCommandResult';
        SendCommandResult.Payload.Payload = {
            CorrelationId, CommandResult: {
                Result: CommandResult.Result,
                Error: CommandResult.Error,
                ResultCode: CommandResult.ResultCode,
            }
        };
        this.ws.sendMessage(SendCommandResult, true);
        return new Promise<string>((resolve, reject) => {
            const sub = this.ws.message.subscribe(result => {
                if (result.CorrelationId === SendCommandResult.CorrelationId) {
                    if (result.Type === 'Response') {
                        const {Payload: {ResultCode, Error}} = result;
                        if (ResultCode === 'Success') {
                            this.app.say('primary', ResultCode);
                            resolve(ResultCode);
                        } else {
                            reject(JSON.stringify(Error.Code, null, 4));
                        }
                    } else {
                        reject(JSON.stringify(result.Payload, null, 4));
                    }
                    sub.unsubscribe();
                }
            });
        });
    }

    // Удалить события из списка
    deleteNotHandled(CorrelationIds: string[]): Promise<string> {
        const DeleteNotHandled = new Request();
        DeleteNotHandled.CorrelationId = 'DeleteNotHandled_' + ((Math.random() * (999)).toString());
        DeleteNotHandled.Payload.Type = 'Observer.DeleteNotHandled';
        DeleteNotHandled.Payload.Payload = {
            CorrelationIds
        };
        this.ws.sendMessage(DeleteNotHandled, true);
        return new Promise<string>((resolve, reject) => {
            const sub = this.ws.message.subscribe(result => {
                if (result.CorrelationId === DeleteNotHandled.CorrelationId) {
                    if (result.Type === 'Response') {
                        const {Payload: {Result, ResultCode}} = result;
                        if (ResultCode === 'Success') {
                            this.app.say('primary', 'Removed ' + Result.Count + ' error records');
                            resolve(ResultCode);
                        } else {
                            reject(JSON.stringify(result.Payload, null, 4));
                        }
                    } else {
                        reject(JSON.stringify(result.Payload, null, 4));
                    }
                    sub.unsubscribe();
                }
            });
        });
    }

    // endregion
    // endregion
}
