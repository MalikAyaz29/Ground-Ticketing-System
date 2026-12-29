import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UserRole } from '../users/user.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { ProcessTicketDto } from './dto/process-ticket.dto';
import { AuthUser, TicketsService } from './tickets.service';

@Controller('tickets')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  submitRequest(
    @Body() dto: CreateTicketDto,
    @Request() req: { user: AuthUser },
  ) {
    return this.ticketsService.submitRequest(dto, req.user);
  }

  @Get('pending')
  getPendingRequests(@Request() req: { user: AuthUser }) {
    return this.ticketsService.getPendingRequests(req.user);
  }

  @Post('process-next')
  @Roles(UserRole.ADMIN)
  processNextRequest(@Body() dto: ProcessTicketDto) {
    return this.ticketsService.processNextRequest(dto.decision);
  }

  @Patch(':id/process')
  @Roles(UserRole.ADMIN)
  processById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ProcessTicketDto,
  ) {
    return this.ticketsService.processById(id, dto.decision);
  }

  @Get('confirmed')
  getConfirmedTickets(
    @Request() req: { user: AuthUser },
    @Query('search') search?: string,
  ) {
    return this.ticketsService.getConfirmedTickets(req.user, search);
  }

  @Get('cancelled')
  getCancelledTickets(@Request() req: { user: AuthUser }) {
    return this.ticketsService.getCancelledTickets(req.user);
  }

  @Get('stats')
  getStatistics(@Request() req: { user: AuthUser }) {
    return this.ticketsService.getStatistics(req.user);
  }

  @Get('search/:ticketNumber')
  searchByTicketNumber(
    @Param('ticketNumber', ParseIntPipe) ticketNumber: number,
    @Request() req: { user: AuthUser },
  ) {
    return this.ticketsService.searchByTicketNumber(ticketNumber, req.user);
  }

  @Patch(':id/cancel')
  cancelTicket(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: AuthUser },
  ) {
    return this.ticketsService.cancelTicket(id, req.user);
  }
}
