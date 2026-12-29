import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserRole } from '../users/user.entity';
import { Ticket, TicketStatus } from './ticket.entity';
import { TicketsService } from './tickets.service';

describe('TicketsService', () => {
  let service: TicketsService;

  const mockQueryBuilder = {
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    returning: jest.fn().mockReturnThis(),
    getRawOne: jest.fn(),
    getRawMany: jest.fn(),
    getMany: jest.fn(),
    execute: jest.fn(),
  };

  const mockRepo = {
    create: jest.fn((data) => ({ id: 1, ...data })),
    save: jest.fn(async (entity) => entity),
    find: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
  };

  const adminUser = {
    id: 1,
    email: 'admin@groundticketing.com',
    fullName: 'Stadium Admin',
    role: UserRole.ADMIN,
  };

  const regularUser = {
    id: 2,
    email: 'ali@groundticketing.com',
    fullName: 'Ali Khan',
    role: UserRole.USER,
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketsService,
        {
          provide: getRepositoryToken(Ticket),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<TicketsService>(TicketsService);
  });

  it('submits a booking request with auto-incremented ticketNumber >= 101', async () => {
    mockQueryBuilder.getRawOne.mockResolvedValue({ max: null });

    const created = await service.submitRequest(
      {
        spectatorName: 'Ali Khan',
        eventName: 'Lahore vs Karachi',
        matchDate: '2027-01-15',
        ticketPrice: 2500,
      },
      regularUser,
    );

    expect(created.ticketNumber).toBe(101);
    expect(created.status).toBe(TicketStatus.PENDING);
    expect(created.userId).toBe(regularUser.id);
  });

  it('retries ticketNumber allocation on concurrent unique constraint collision (23505)', async () => {
    mockQueryBuilder.getRawOne
      .mockResolvedValueOnce({ max: 100 })
      .mockResolvedValueOnce({ max: 101 });

    mockRepo.save
      .mockRejectedValueOnce({ code: '23505' })
      .mockImplementationOnce(async (entity) => entity);

    const created = await service.submitRequest(
      {
        spectatorName: 'Sara Ahmed',
        eventName: 'Pak vs Aus',
        matchDate: '2027-01-20',
        ticketPrice: 3000,
      },
      regularUser,
    );

    expect(created.ticketNumber).toBe(102);
    expect(mockRepo.save).toHaveBeenCalledTimes(2);
  });

  it('processes the oldest pending ticket atomically in FIFO order', async () => {
    const oldestPending = {
      id: 1,
      ticketNumber: 101,
      status: TicketStatus.PENDING,
    } as Ticket;

    mockRepo.findOne.mockResolvedValue(oldestPending);
    mockQueryBuilder.execute.mockResolvedValue({
      affected: 1,
      raw: [{ ...oldestPending, status: TicketStatus.CONFIRMED, processedAt: new Date() }],
    });

    const result = await service.processNextRequest('APPROVE');

    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { status: TicketStatus.PENDING },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
    expect(result.status).toBe(TicketStatus.CONFIRMED);
    expect(result.processedAt).toBeInstanceOf(Date);
  });

  it('throws NotFoundException when processing an empty pending queue', async () => {
    mockRepo.findOne.mockResolvedValue(null);
    await expect(service.processNextRequest('APPROVE')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('skips integer ticketNumber search when query exceeds 32-bit int bounds', async () => {
    mockQueryBuilder.getMany.mockResolvedValue([]);

    await service.getConfirmedTickets(adminUser, '99999999999999');

    expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
      '(ticket.spectatorName ILIKE :term OR ticket.eventName ILIKE :term)',
      { term: '%99999999999999%' },
    );
  });

  it('prevents a regular user from cancelling another user ticket', async () => {
    mockRepo.findOne.mockResolvedValue({
      id: 5,
      ticketNumber: 105,
      userId: 99,
      status: TicketStatus.CONFIRMED,
    });

    await expect(service.cancelTicket(5, regularUser)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('rejects cancelling a ticket that is not confirmed', async () => {
    mockRepo.findOne.mockResolvedValue({
      id: 5,
      ticketNumber: 105,
      userId: regularUser.id,
      status: TicketStatus.PENDING,
    });

    await expect(service.cancelTicket(5, regularUser)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('allows admin to cancel a confirmed ticket atomically and marks cancelledAt', async () => {
    const confirmedTicket = {
      id: 5,
      ticketNumber: 105,
      userId: regularUser.id,
      status: TicketStatus.CONFIRMED,
    };
    const cancelledAt = new Date();

    mockRepo.findOne.mockResolvedValue(confirmedTicket);
    mockQueryBuilder.execute.mockResolvedValue({
      affected: 1,
      raw: [{ ...confirmedTicket, status: TicketStatus.CANCELLED, cancelledAt }],
    });

    const cancelled = await service.cancelTicket(5, adminUser);
    expect(cancelled.status).toBe(TicketStatus.CANCELLED);
    expect(cancelled.cancelledAt).toBe(cancelledAt);
  });

  it('aggregates statistics using a single grouped query', async () => {
    mockQueryBuilder.getRawMany.mockResolvedValue([
      { status: TicketStatus.CONFIRMED, count: '3' },
      { status: TicketStatus.PENDING, count: '2' },
      { status: TicketStatus.CANCELLED, count: '1' },
    ]);

    const stats = await service.getStatistics(adminUser);

    expect(stats).toEqual({
      confirmedCount: 3,
      pendingCount: 2,
      cancelledCount: 1,
      rejectedCount: 0,
      totalStoredRecords: 6,
    });
    expect(mockQueryBuilder.groupBy).toHaveBeenCalledWith('ticket.status');
  });
});
