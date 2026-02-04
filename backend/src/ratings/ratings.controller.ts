import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto, UpdateRatingDto } from './dto';
import { JwtAuthGuard } from '../common/guards';
import { CurrentUser } from '../common/decorators';
import { User } from '../entities/user.entity';

@Controller('ratings')
@UseGuards(JwtAuthGuard)
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() createRatingDto: CreateRatingDto,
  ) {
    return this.ratingsService.create(user.id, createRatingDto);
  }

  @Put(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() updateRatingDto: UpdateRatingDto,
  ) {
    return this.ratingsService.update(user.id, id, updateRatingDto);
  }

  @Get('my-ratings')
  async findMyRatings(@CurrentUser() user: User) {
    return this.ratingsService.findByUser(user.id);
  }

  @Get('store/:storeId')
  async findByStore(@Param('storeId') storeId: string) {
    return this.ratingsService.findByStore(storeId);
  }
}
