import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsString, MaxLength, Min } from 'class-validator';

export class CreateTicketDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Spectator name is required.' })
  @MaxLength(120)
  spectatorName: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Match / event name is required.' })
  @MaxLength(160)
  eventName: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Match date is required.' })
  @MaxLength(40)
  matchDate: string;

  @IsNumber(
    { allowNaN: false, allowInfinity: false, maxDecimalPlaces: 2 },
    { message: 'Ticket price must be a valid number.' },
  )
  @Min(0, { message: 'Ticket price cannot be negative.' })
  ticketPrice: number;
}
