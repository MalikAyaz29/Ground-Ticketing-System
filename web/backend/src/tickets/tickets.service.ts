import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../users/user.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { Ticket, TicketStatus } from './ticket.entity';

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  role: UserRole | string;
}

const MAX_PG_INT32 = 2147483647;
const MAX_TICKET_NUMBER_RETRIES = 5;

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketsRepository: Repository<Ticket>,
  ) {}

  async submitRequest(dto: CreateTicketDto, user: AuthUser): Promise<Ticket> {
    for (let attempt = 0; attempt < MAX_TICKET_NUMBER_RETRIES; attempt++) {
      const nextTicketNumber = await this.generateNextTicketNumber();

      const ticket = this.ticketsRepository.create({
        ticketNumber: nextTicketNumber,
        spectatorName: dto.spectatorName.trim(),
        eventName: dto.eventName.trim(),
        matchDate: dto.matchDate.trim(),
        ticketPrice: Number(dto.ticketPrice),
        status: TicketStatus.PENDING,
        userId: user.id,
        processedAt: null,
        cancelledAt: null,
      });

      try {
        return await this.ticketsRepository.save(ticket);
      } catch (error: any) {
        if (error?.code === '23505' && attempt < MAX_TICKET_NUMBER_RETRIES - 1) {
          continue;
        }
        throw error;
      }
    }

    throw new ConflictException(
      'Unable to allocate a unique ticket number. Please try again.',
    );
  }

  // FIFO Queue: oldest pending requests appear first.
  async getPendingRequests(user: AuthUser): Promise<Ticket[]> {
    const where =
      user.role === UserRole.ADMIN
        ? { status: TicketStatus.PENDING }
        : { status: TicketStatus.PENDING, userId: user.id };

    return this.ticketsRepository.find({
      where,
      order: { createdAt: 'ASC', id: 'ASC' },
    });
  }

  // Admin processes the front request of the FIFO queue atomically.
  async processNextRequest(decision: 'APPROVE' | 'REJECT'): Promise<Ticket> {
    const targetStatus =
      decision === 'APPROVE' ? TicketStatus.CONFIRMED : TicketStatus.REJECTED;

    for (let attempt = 0; attempt < 3; attempt++) {
      const nextPending = await this.ticketsRepository.findOne({
        where: { status: TicketStatus.PENDING },
        order: { createdAt: 'ASC', id: 'ASC' },
      });

      if (!nextPending) {
        throw new NotFoundException('No pending booking requests in the queue.');
      }

      const processedAt = new Date();
      const result = await this.ticketsRepository
        .createQueryBuilder()
        .update(Ticket)
        .set({ status: targetStatus, processedAt })
        .where('id = :id AND status = :pendingStatus', {
          id: nextPending.id,
          pendingStatus: TicketStatus.PENDING,
        })
        .returning('*')
        .execute();

      if ((result.affected ?? 0) > 0) {
        return (
          (result.raw?.[0] as Ticket) ?? {
            ...nextPending,
            status: targetStatus,
            processedAt,
          }
        );
      }
    }

    throw new ConflictException(
      'The next pending request was processed concurrently. Please retry.',
    );
  }

  async processById(
    id: number,
    decision: 'APPROVE' | 'REJECT',
  ): Promise<Ticket> {
    const targetStatus =
      decision === 'APPROVE' ? TicketStatus.CONFIRMED : TicketStatus.REJECTED;
    const processedAt = new Date();

    const result = await this.ticketsRepository
      .createQueryBuilder()
      .update(Ticket)
      .set({ status: targetStatus, processedAt })
      .where('id = :id AND status = :pendingStatus', {
        id,
        pendingStatus: TicketStatus.PENDING,
      })
      .returning('*')
      .execute();

    if ((result.affected ?? 0) > 0 && result.raw?.[0]) {
      return result.raw[0] as Ticket;
    }

    const existing = await this.ticketsRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Ticket with ID ${id} was not found.`);
    }

    throw new BadRequestException(
      `Ticket #${existing.ticketNumber} is already ${existing.status.toLowerCase()}.`,
    );
  }

  async getConfirmedTickets(user: AuthUser, search?: string): Promise<Ticket[]> {
    const qb = this.ticketsRepository
      .createQueryBuilder('ticket')
      .where('ticket.status = :status', { status: TicketStatus.CONFIRMED });

    if (user.role !== UserRole.ADMIN) {
      qb.andWhere('ticket.userId = :userId', { userId: user.id });
    }

    const trimmed = search?.trim() ?? '';
    if (trimmed.length > 0) {
      const term = `%${trimmed}%`;
      const isPureDigits = /^\d+$/.test(trimmed);
      const numericSearch = isPureDigits ? Number(trimmed) : NaN;

      if (
        isPureDigits &&
        Number.isSafeInteger(numericSearch) &&
        numericSearch >= 1 &&
        numericSearch <= MAX_PG_INT32
      ) {
        qb.andWhere(
          '(ticket.ticketNumber = :ticketNumber OR ticket.spectatorName ILIKE :term OR ticket.eventName ILIKE :term)',
          { ticketNumber: numericSearch, term },
        );
      } else {
        qb.andWhere(
          '(ticket.spectatorName ILIKE :term OR ticket.eventName ILIKE :term)',
          { term },
        );
      }
    }

    return qb.orderBy('ticket.ticketNumber', 'ASC').getMany();
  }

  async searchByTicketNumber(
    ticketNumber: number,
    user: AuthUser,
  ): Promise<Ticket> {
    if (ticketNumber < 1 || ticketNumber > MAX_PG_INT32) {
      throw new NotFoundException(`Ticket #${ticketNumber} was not found.`);
    }

    const ticket = await this.ticketsRepository.findOne({
      where: { ticketNumber },
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket #${ticketNumber} was not found.`);
    }

    if (user.role !== UserRole.ADMIN && ticket.userId !== user.id) {
      throw new ForbiddenException(
        'You do not have permission to view this ticket.',
      );
    }

    return ticket;
  }

  async cancelTicket(id: number, user: AuthUser): Promise<Ticket> {
    const ticket = await this.ticketsRepository.findOne({ where: { id } });
    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${id} was not found.`);
    }

    if (user.role !== UserRole.ADMIN && ticket.userId !== user.id) {
      throw new ForbiddenException(
        'You can only cancel your own confirmed tickets.',
      );
    }

    if (ticket.status !== TicketStatus.CONFIRMED) {
      throw new BadRequestException(
        `Only confirmed tickets can be cancelled (current status: ${ticket.status}).`,
      );
    }

    const cancelledAt = new Date();
    const result = await this.ticketsRepository
      .createQueryBuilder()
      .update(Ticket)
      .set({ status: TicketStatus.CANCELLED, cancelledAt })
      .where('id = :id AND status = :confirmedStatus', {
        id,
        confirmedStatus: TicketStatus.CONFIRMED,
      })
      .returning('*')
      .execute();

    if ((result.affected ?? 0) > 0) {
      return (
        (result.raw?.[0] as Ticket) ?? {
          ...ticket,
          status: TicketStatus.CANCELLED,
          cancelledAt,
        }
      );
    }

    throw new BadRequestException(
      `Ticket #${ticket.ticketNumber} is no longer in confirmed state.`,
    );
  }

  // LIFO Stack history: most recently cancelled tickets appear first.
  async getCancelledTickets(user: AuthUser): Promise<Ticket[]> {
    const where =
      user.role === UserRole.ADMIN
        ? { status: TicketStatus.CANCELLED }
        : { status: TicketStatus.CANCELLED, userId: user.id };

    return this.ticketsRepository.find({
      where,
      order: { cancelledAt: 'DESC', id: 'DESC' },
    });
  }

  // Single grouped query replaces four separate COUNT round-trips.
  async getStatistics(user: AuthUser) {
    const qb = this.ticketsRepository
      .createQueryBuilder('ticket')
      .select('ticket.status', 'status')
      .addSelect('COUNT(ticket.id)', 'count');

    if (user.role !== UserRole.ADMIN) {
      qb.where('ticket.userId = :userId', { userId: user.id });
    }

    const rows = await qb
      .groupBy('ticket.status')
      .getRawMany<{ status: TicketStatus; count: string | number }>();

    const counts: Record<TicketStatus, number> = {
      [TicketStatus.CONFIRMED]: 0,
      [TicketStatus.PENDING]: 0,
      [TicketStatus.CANCELLED]: 0,
      [TicketStatus.REJECTED]: 0,
    };

    for (const row of rows) {
      if (row.status in counts) {
        counts[row.status] = Number(row.count) || 0;
      }
    }

    return {
      confirmedCount: counts[TicketStatus.CONFIRMED],
      pendingCount: counts[TicketStatus.PENDING],
      cancelledCount: counts[TicketStatus.CANCELLED],
      rejectedCount: counts[TicketStatus.REJECTED],
      totalStoredRecords:
        counts[TicketStatus.CONFIRMED] +
        counts[TicketStatus.PENDING] +
        counts[TicketStatus.CANCELLED] +
        counts[TicketStatus.REJECTED],
    };
  }

  private async generateNextTicketNumber(): Promise<number> {
    const raw = await this.ticketsRepository
      .createQueryBuilder('ticket')
      .select('MAX(ticket.ticketNumber)', 'max')
      .getRawOne<{ max: string | number | null }>();

    const currentMax = raw?.max ? Number(raw.max) : 100;
    return Math.max(currentMax, 100) + 1;
  }
}
