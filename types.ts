
export enum QuestionType {
    TEXT,
    SINGLE_CHOICE,
    MULTIPLE_CHOICE,
    MATRIX_SINGLE_CHOICE,
}

export interface MatrixItem {
    id: string;
    text: string;
    options: string[];
}

export interface Question {
    id: string;
    type: QuestionType;
    text: string;
    subText?: string;
    options?: string[];
    matrixItems?: MatrixItem[];
    allowUnsure?: boolean;
}

export type Answer = Record<string, any>;

export interface Message {
    sender: 'ai' | 'user';
    text?: string;
    question?: Question;
}