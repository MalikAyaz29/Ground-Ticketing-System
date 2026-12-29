import { ConflictException, Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { User, UserRole } from './user.entity';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedDefaultUsers();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email: email.trim().toLowerCase() },
    });
  }

  async findById(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async createUser(params: {
    fullName: string;
    email: string;
    password: string;
    role?: UserRole;
  }): Promise<User> {
    const passwordHash = await bcrypt.hash(params.password, 10);
    const user = this.usersRepository.create({
      fullName: params.fullName.trim(),
      email: params.email.trim().toLowerCase(),
      passwordHash,
      role: params.role ?? UserRole.USER,
    });

    try {
      return await this.usersRepository.save(user);
    } catch (error: any) {
      if (error?.code === '23505') {
        throw new ConflictException('An account with this email already exists.');
      }
      throw error;
    }
  }

  private async seedDefaultUsers(): Promise<void> {
    const adminEmail = 'admin@groundticketing.com';
    const userEmail = 'ali@groundticketing.com';

    const [existingAdmin, existingUser] = await Promise.all([
      this.findByEmail(adminEmail),
      this.findByEmail(userEmail),
    ]);

    const tasks: Promise<User>[] = [];
    if (!existingAdmin) {
      tasks.push(
        this.createUser({
          fullName: 'Stadium Admin',
          email: adminEmail,
          password: 'Admin@123',
          role: UserRole.ADMIN,
        }),
      );
    }
    if (!existingUser) {
      tasks.push(
        this.createUser({
          fullName: 'Ali Khan',
          email: userEmail,
          password: 'User@123',
          role: UserRole.USER,
        }),
      );
    }

    if (tasks.length > 0) {
      await Promise.all(tasks);
    }
  }
}
