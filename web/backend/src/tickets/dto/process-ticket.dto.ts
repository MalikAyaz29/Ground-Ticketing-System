import { IsIn } from 'class-validator';

export class ProcessTicketDto {
  @IsIn(['APPROVE', 'REJECT'], {
    message: 'Decision must be either APPROVE or REJECT.',
  })
  decision: 'APPROVE' | 'REJECT';
}
