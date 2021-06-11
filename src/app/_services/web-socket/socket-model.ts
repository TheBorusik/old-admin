export interface SessionField {
    Name: string;
    Value: string;
}
export enum ResultCodes {
    Success = 'Success',
    Error = 'Error'
}

export enum MessageType {
    Request = 'Request',
    Response = 'Response',
    Event = 'Event',
    Error = 'Error',
    Auth = 'Auth',
}


export interface MessageError {
    Code: string;
    Message: string;
}

export interface PayloadBase {
}

export interface RequestPayload<T> extends PayloadBase {
    Type: string;
    Payload: T;
    Priority: string;
}

export interface ResponsePayload<T> extends PayloadBase {
    Error: MessageError;
    Result: T;
    ResultCode: string;
}

export interface Message<T extends PayloadBase> {
    Nonce?: any;
    Type: MessageType;
    CorrelationId: string;
    TimeStamp: string;
    TTL?: string;
    ExecutionDuration?: string;
    Payload: T;
}

export interface WsMessage {
    Payload: object;
    AdditionalData: string;
    Encrypted: boolean;
    Nonce: string;
    AuthenticationTag: string;
}

