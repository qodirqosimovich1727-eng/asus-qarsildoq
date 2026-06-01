import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  Res,
  StreamableFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { Response } from 'express';
import { FileService } from './file.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';
import { UserPayload } from '../../common/interfaces/request-with-user.interface';

@ApiTags('Files')
@ApiBearerAuth()
@Controller('files')
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiOperation({ summary: 'Upload a file' })
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: UserPayload,
    @CurrentTenant() tenantId: string,
  ) {
    return this.fileService.upload(file, tenantId, user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Download a file' })
  async download(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<StreamableFile> {
    const { stream, file } = await this.fileService.download(id, tenantId);

    response.set({
      'Content-Type': file.mime_type,
      'Content-Disposition': `attachment; filename="${file.original_name}"`,
    });

    return new StreamableFile(stream);
  }

  @Get(':id/presigned-url')
  @ApiOperation({ summary: 'Get presigned URL for a file' })
  async getPresignedUrl(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    const url = await this.fileService.generatePresignedUrl(id, tenantId);
    return { url };
  }

  @Get(':id/metadata')
  @ApiOperation({ summary: 'Get file metadata' })
  async getMetadata(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.fileService.findById(id, tenantId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a file' })
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    await this.fileService.delete(id, tenantId);
  }
}
