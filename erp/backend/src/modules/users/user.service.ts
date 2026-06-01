import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserEntity, UserStatus } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserFilterDto } from './dto/user-filter.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserEntity> {
    const existingUser = await this.userRepository.findOne({
      where: {
        email: createUserDto.email,
        tenant_id: createUserDto.tenant_id,
      },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists in this tenant');
    }

    const passwordHash = await bcrypt.hash(createUserDto.password, 12);

    const user = this.userRepository.create({
      email: createUserDto.email,
      password_hash: passwordHash,
      first_name: createUserDto.first_name,
      last_name: createUserDto.last_name,
      phone: createUserDto.phone || null,
      tenant_id: createUserDto.tenant_id,
      status: UserStatus.ACTIVE,
    });

    return this.userRepository.save(user);
  }

  async findAll(
    tenantId: string,
    filterDto: UserFilterDto,
  ): Promise<{ data: UserEntity[]; total: number }> {
    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .where('user.tenant_id = :tenantId', { tenantId });

    if (filterDto.status) {
      queryBuilder.andWhere('user.status = :status', { status: filterDto.status });
    }

    if (filterDto.search) {
      queryBuilder.andWhere(
        '(user.first_name ILIKE :search OR user.last_name ILIKE :search OR user.email ILIKE :search)',
        { search: `%${filterDto.search}%` },
      );
    }

    if (filterDto.role_id) {
      queryBuilder.andWhere('user.role_id = :roleId', { roleId: filterDto.role_id });
    }

    queryBuilder
      .orderBy(`user.${filterDto.sortBy}`, filterDto.sortOrder)
      .skip(filterDto.skip)
      .take(filterDto.limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async findById(id: string, tenantId?: string): Promise<UserEntity> {
    const where: any = { id };
    if (tenantId) where.tenant_id = tenantId;
    const user = await this.userRepository.findOne({ where });
    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }
    return user;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async update(id: string, updateUserDto: UpdateUserDto, tenantId?: string): Promise<UserEntity> {
    const user = await this.findById(id, tenantId);
    Object.assign(user, updateUserDto);
    return this.userRepository.save(user);
  }

  async updateLastLogin(id: string, ip: string): Promise<void> {
    await this.userRepository.update(id, {
      last_login_at: new Date(),
      last_login_ip: ip,
      failed_login_attempts: 0,
      locked_until: null,
    });
  }

  async incrementFailedLogins(id: string): Promise<void> {
    const user = await this.findById(id);
    user.failed_login_attempts += 1;

    if (user.failed_login_attempts >= 5) {
      user.locked_until = new Date(Date.now() + 30 * 60 * 1000);
    }

    await this.userRepository.save(user);
  }

  async lockAccount(id: string): Promise<void> {
    await this.userRepository.update(id, {
      status: UserStatus.BLOCKED,
      locked_until: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
  }

  async changePassword(id: string, passwordHash: string): Promise<void> {
    await this.userRepository.update(id, {
      password_hash: passwordHash,
      failed_login_attempts: 0,
      locked_until: null,
    });
  }

  async delete(id: string, tenantId?: string): Promise<void> {
    const user = await this.findById(id, tenantId);
    await this.userRepository.softRemove(user);
  }
}
