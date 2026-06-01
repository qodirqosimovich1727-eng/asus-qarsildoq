import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PosSessionEntity, SessionStatus } from './entities/pos-session.entity';
import { PosTerminalEntity } from './entities/pos-terminal.entity';
import { OpenSessionDto } from './dto/open-session.dto';
import { CloseSessionDto } from './dto/close-session.dto';

@Injectable()
export class PosService {
  constructor(
    @InjectRepository(PosSessionEntity)
    private readonly sessionRepository: Repository<PosSessionEntity>,
    @InjectRepository(PosTerminalEntity)
    private readonly terminalRepository: Repository<PosTerminalEntity>,
  ) {}

  async openSession(dto: OpenSessionDto): Promise<PosSessionEntity> {
    const terminal = await this.terminalRepository.findOne({
      where: { id: dto.terminal_id, tenant_id: dto.tenant_id },
    });

    if (!terminal) {
      throw new NotFoundException('Terminal not found');
    }

    if (!terminal.is_active) {
      throw new BadRequestException('Terminal is not active');
    }

    const existingOpen = await this.sessionRepository.findOne({
      where: {
        terminal_id: dto.terminal_id,
        tenant_id: dto.tenant_id,
        status: SessionStatus.OPEN,
      },
    });

    if (existingOpen) {
      throw new BadRequestException('Terminal already has an open session');
    }

    const session = this.sessionRepository.create({
      tenant_id: dto.tenant_id,
      terminal_id: dto.terminal_id,
      cashier_id: dto.cashier_id,
      opening_cash: dto.opening_cash,
      opened_at: new Date(),
      status: SessionStatus.OPEN,
    });

    return this.sessionRepository.save(session);
  }

  async closeSession(dto: CloseSessionDto): Promise<PosSessionEntity> {
    const session = await this.sessionRepository.findOne({
      where: { id: dto.session_id, status: SessionStatus.OPEN },
    });

    if (!session) {
      throw new NotFoundException('Open session not found');
    }

    const expectedCash = Number(session.opening_cash) + Number(session.total_sales) - Number(session.total_returns);

    session.closing_cash = dto.closing_cash;
    session.expected_cash = expectedCash;
    session.cash_difference = dto.closing_cash - expectedCash;
    session.closed_at = new Date();
    session.notes = dto.notes || null;
    session.status = SessionStatus.CLOSED;

    return this.sessionRepository.save(session);
  }

  async getActiveSession(tenantId: string, terminalId?: string): Promise<PosSessionEntity | null> {
    const where: any = { tenant_id: tenantId, status: SessionStatus.OPEN };
    if (terminalId) {
      where.terminal_id = terminalId;
    }
    return this.sessionRepository.findOne({ where, relations: ['terminal'] });
  }

  async getSessionById(id: string): Promise<PosSessionEntity> {
    const session = await this.sessionRepository.findOne({
      where: { id },
      relations: ['terminal'],
    });
    if (!session) {
      throw new NotFoundException('Session not found');
    }
    return session;
  }
}
