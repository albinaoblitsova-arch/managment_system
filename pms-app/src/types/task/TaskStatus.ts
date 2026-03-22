export enum TaskStatus {
    OPEN = 'Open',
    PAUSE = 'Pause',
    TODO = 'Todo',
    IN_PROGRESS = 'InProgress',
    MERGE_REQUEST = 'MergeRequest',
    QUALITY_CONTROL = 'QualityControl',
    DONE = 'Done',
    REVIEW = 'Review',
    CLOSED = 'Closed',
}

export type TaskStatusNew = {
    name: string;
    color: string;
    textColor: string;
};

export const BackendStatusClosed = 'CLOSED';

export const TaskStatusView = {
    [TaskStatus.OPEN]: 'Open',
    [TaskStatus.PAUSE]: 'Pause',
    [TaskStatus.TODO]: 'To Do',
    [TaskStatus.IN_PROGRESS]: 'In Progress',
    [TaskStatus.MERGE_REQUEST]: 'Merge Request',
    [TaskStatus.QUALITY_CONTROL]: 'Quality Control',
    [TaskStatus.DONE]: 'Done',
    [TaskStatus.REVIEW]: 'Review',
    [TaskStatus.CLOSED]: 'Closed',
};

export const TaskStatusOrder = [
    TaskStatus.OPEN,
    TaskStatus.PAUSE,
    TaskStatus.TODO,
    TaskStatus.IN_PROGRESS,
    TaskStatus.MERGE_REQUEST,
    TaskStatus.QUALITY_CONTROL,
    TaskStatus.DONE,
    TaskStatus.REVIEW,
    TaskStatus.CLOSED,
];
