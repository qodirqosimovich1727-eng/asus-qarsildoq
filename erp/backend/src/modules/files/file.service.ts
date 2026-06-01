import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { Readable } from 'stream';
import { v4 as uuidv4 } from 'uuid';
import { FileEntity } from './entities/file.entity';

@Injectable()
export class FileService {
  private readonly logger = new Logger(FileService.name);
  private readonly minioClient: Minio.Client;
  private readonly bucket: string;

  constructor(
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
    private readonly configService: ConfigService,
  ) {
    this.minioClient = new Minio.Client({
      endPoint: this.configService.get<string>('MINIO_ENDPOINT', 'localhost'),
      port: this.configService.get<number>('MINIO_PORT', 9000),
      useSSL: this.configService.get<boolean>('MINIO_USE_SSL', false),
      accessKey: this.configService.get<string>('MINIO_ACCESS_KEY', 'minioadmin'),
      secretKey: this.configService.get<string>('MINIO_SECRET_KEY', 'minioadmin'),
    });

    this.bucket = this.configService.get<string>('MINIO_BUCKET', 'erp-files');
    this.ensureBucket();
  }

  async upload(
    file: Express.Multer.File,
    tenantId: string,
    userId: string,
  ): Promise<FileEntity> {
    const storedName = `${uuidv4()}-${file.originalname}`;
    const path = `${tenantId}/${storedName}`;

    await this.minioClient.putObject(
      this.bucket,
      path,
      file.buffer,
      file.size,
      { 'Content-Type': file.mimetype },
    );

    const fileEntity = this.fileRepository.create({
      tenant_id: tenantId,
      original_name: file.originalname,
      stored_name: storedName,
      mime_type: file.mimetype,
      size: file.size,
      bucket: this.bucket,
      path,
      uploaded_by: userId,
      metadata: {},
    });

    this.logger.log(
      `File uploaded: ${file.originalname} (${file.size} bytes) by user ${userId} in tenant ${tenantId}`,
    );

    return this.fileRepository.save(fileEntity);
  }

  async download(id: string, tenantId: string): Promise<{ stream: Readable; file: FileEntity }> {
    const file = await this.findById(id, tenantId);

    const stream = await this.minioClient.getObject(file.bucket, file.path);

    return { stream: stream as Readable, file };
  }

  async generatePresignedUrl(id: string, tenantId: string, expirySeconds = 3600): Promise<string> {
    const file = await this.findById(id, tenantId);

    return this.minioClient.presignedGetObject(
      file.bucket,
      file.path,
      expirySeconds,
    );
  }

  async findById(id: string, tenantId: string): Promise<FileEntity> {
    const file = await this.fileRepository.findOne({
      where: { id, tenant_id: tenantId },
    });
    if (!file) {
      throw new NotFoundException(`File with ID "${id}" not found`);
    }
    return file;
  }

  async findByTenant(tenantId: string): Promise<FileEntity[]> {
    return this.fileRepository.find({
      where: { tenant_id: tenantId },
      order: { created_at: 'DESC' },
    });
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const file = await this.findById(id, tenantId);

    await this.minioClient.removeObject(file.bucket, file.path);
    await this.fileRepository.remove(file);

    this.logger.log(`File deleted: ${file.original_name} (${file.path})`);
  }

  private async ensureBucket(): Promise<void> {
    try {
      const exists = await this.minioClient.bucketExists(this.bucket);
      if (!exists) {
        await this.minioClient.makeBucket(this.bucket);
        this.logger.log(`Created bucket: ${this.bucket}`);
      }
    } catch (error) {
      this.logger.warn(`Failed to ensure bucket exists: ${error.message}`);
    }
  }
}
