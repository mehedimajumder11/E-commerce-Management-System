import {
  Body,
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Put,
  Req,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import type { FileCallback, FileFilterCallback } from 'multer';
import { extname, join } from 'path';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt_auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UpdateProfileDto } from '../customer/dto/update_profile.dto';
import { UpdateDeliveryStatusDto } from './dto/update_delivery_status.dto';
import { RiderService } from './rider.service';

interface RiderRequest extends Request {
  user: { userId: number };
}

const riderUploadDir = join(process.cwd(), 'uploads', 'riders');

if (!existsSync(riderUploadDir)) {
  mkdirSync(riderUploadDir, { recursive: true });
}

@Controller('rider')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('rider')
export class RiderController {
  constructor(private riderService: RiderService) {}

  @Get('orders')
  getOrders(@Req() req: RiderRequest) {
    return this.riderService.getOrders(req.user.userId);
  }

  @Get('rating')
  getRating(@Req() req: RiderRequest) {
    return this.riderService.getRating(req.user.userId);
  }

  @Get('order/:id')
  getOrder(@Req() req: RiderRequest, @Param('id', ParseIntPipe) id: number) {
    return this.riderService.getOrder(id, req.user.userId);
  }

  @Patch('order/:id/status')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  updateStatus(
    @Req() req: RiderRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateDeliveryStatusDto,
  ) {
    return this.riderService.updateStatus(id, req.user.userId, data.status);
  }

  @Get('profile')
  getProfile(@Req() req: RiderRequest) {
    return this.riderService.getProfile(req.user.userId);
  }

  @Put('profile')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  updateProfile(@Req() req: RiderRequest, @Body() data: UpdateProfileDto) {
    return this.riderService.updateProfile(req.user.userId, data);
  }

  @Post('profile/photo')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: riderUploadDir,
        filename: (_req, file: Express.Multer.File, cb: FileCallback) => {
          const safeName = file.originalname
            .replace(extname(file.originalname), '')
            .replace(/[^a-zA-Z0-9]/g, '-')
            .toLowerCase();
          const fileName = `${Date.now()}-${safeName}${extname(file.originalname)}`;

          cb(null, fileName);
        },
      }),
      fileFilter: (_req, file: Express.Multer.File, cb: FileFilterCallback) => {
        if (!file.mimetype.startsWith('image/')) {
          cb(new BadRequestException('Only image files are allowed'), false);
          return;
        }

        cb(null, true);
      },
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
    }),
  )
  uploadProfilePhoto(
    @Req() req: RiderRequest,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    return this.riderService.updateProfilePhoto(
      req.user.userId,
      `riders/${file.filename}`,
    );
  }
}
