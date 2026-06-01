import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleEntity } from './entities/role.entity';
import { Permission, ActionType } from './entities/permission.enum';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
  ) {}

  async create(tenantId: string, createRoleDto: CreateRoleDto): Promise<RoleEntity> {
    const existingRole = await this.roleRepository.findOne({
      where: { name: createRoleDto.name, tenant_id: tenantId },
    });

    if (existingRole) {
      throw new ConflictException('Role with this name already exists in this tenant');
    }

    const role = this.roleRepository.create({
      ...createRoleDto,
      tenant_id: tenantId,
    });

    return this.roleRepository.save(role);
  }

  async findAll(
    tenantId: string,
    paginationDto: PaginationDto,
  ): Promise<{ data: RoleEntity[]; total: number }> {
    const [data, total] = await this.roleRepository.findAndCount({
      where: { tenant_id: tenantId },
      skip: paginationDto.skip,
      take: paginationDto.limit,
      order: { [paginationDto.sortBy]: paginationDto.sortOrder },
    });

    return { data, total };
  }

  async findById(id: string, tenantId?: string): Promise<RoleEntity> {
    const where: any = { id };
    if (tenantId) where.tenant_id = tenantId;
    const role = await this.roleRepository.findOne({ where });
    if (!role) {
      throw new NotFoundException(`Role with ID "${id}" not found`);
    }
    return role;
  }

  async findDefault(tenantId: string): Promise<RoleEntity | null> {
    return this.roleRepository.findOne({
      where: { tenant_id: tenantId, is_default: true },
    });
  }

  async update(id: string, updateRoleDto: UpdateRoleDto, tenantId?: string): Promise<RoleEntity> {
    const role = await this.findById(id, tenantId);

    if (role.is_system) {
      throw new BadRequestException('System roles cannot be modified');
    }

    Object.assign(role, updateRoleDto);
    return this.roleRepository.save(role);
  }

  async delete(id: string, tenantId?: string): Promise<void> {
    const role = await this.findById(id, tenantId);

    if (role.is_system) {
      throw new BadRequestException('System roles cannot be deleted');
    }

    await this.roleRepository.softRemove(role);
  }

  async assignRole(userId: string, roleId: string): Promise<RoleEntity> {
    const role = await this.findById(roleId);
    return role;
  }

  checkPermission(
    permissions: Permission[],
    resource: string,
    action: ActionType,
  ): boolean {
    if (!permissions || permissions.length === 0) {
      return false;
    }

    return permissions.some(
      (perm) =>
        perm.resource === resource && perm.actions.includes(action),
    );
  }
}
