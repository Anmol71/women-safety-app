import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { User } from '@/decorators/user.decorator';
import { JwtAuthGuard } from '@/services/authorization/guards/jwt-auth.guard';
import { CreateTrustedContactRequestDto } from './dto/create-trusted-contact-request.dto';
import { TrustedContactResponseDto } from './dto/trusted-contact-response.dto';
import { UpdateTrustedContactRequestDto } from './dto/update-trusted-contact-request.dto';
import { TrustedContactsService } from './trusted-contacts.service';

@ApiTags('Trusted Contacts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'trusted-contacts', version: '1' })
export class TrustedContactsController {
  constructor(
    private readonly trustedContactsService: TrustedContactsService,
  ) {}

  @ApiOperation({ summary: 'List trusted contacts' })
  @ApiOkResponse({ type: [TrustedContactResponseDto] })
  @Get()
  findAll(@User('id') userId: string): Promise<TrustedContactResponseDto[]> {
    return this.trustedContactsService.findAll(userId) as Promise<
      TrustedContactResponseDto[]
    >;
  }

  @ApiOperation({ summary: 'Add a trusted contact (max 5)' })
  @ApiCreatedResponse({ type: TrustedContactResponseDto })
  @Post()
  create(
    @User('id') userId: string,
    @Body() body: CreateTrustedContactRequestDto,
  ): Promise<TrustedContactResponseDto> {
    return this.trustedContactsService.create(
      userId,
      body,
    ) as Promise<TrustedContactResponseDto>;
  }

  @ApiOperation({ summary: 'Update a trusted contact' })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @User('id') userId: string,
    @Body() body: UpdateTrustedContactRequestDto,
  ): Promise<void> {
    return this.trustedContactsService.update(id, userId, body);
  }

  @ApiOperation({ summary: 'Delete a trusted contact' })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @User('id') userId: string,
  ): Promise<void> {
    return this.trustedContactsService.remove(id, userId);
  }
}
