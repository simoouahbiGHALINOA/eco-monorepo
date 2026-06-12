export type ApiRequest = {
    id: string;
    payload: any;
};
export type ApiResponse<T = any> = {
    success: boolean;
    data?: T;
    error?: string;
};
export interface RequestContext {
    path: string;
    method: string;
    headers: Record<string, string>;
    body: any;
    user?: any;
    deviceHealth?: any;
    context?: any;
    requiredPermission?: string;
    traceId: string;
    spanId: string;
}
