import { CustomError, IErrorStruct } from './custom-error';

export class DuplicateError extends CustomError {
  statusCode = 409;

  constructor(public message: string = 'Duplicate already exists', public field: string = 'None') {
    super(message);
    Object.setPrototypeOf(this, DuplicateError.prototype);
  }

  serializeErrors(): IErrorStruct[] {
    return [{ message: this.message, field: this.field }];
  }
}