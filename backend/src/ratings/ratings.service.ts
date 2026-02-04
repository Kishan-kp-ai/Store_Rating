import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from '../entities/rating.entity';
import { Store } from '../entities/store.entity';
import { CreateRatingDto, UpdateRatingDto } from './dto';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private ratingRepository: Repository<Rating>,
    @InjectRepository(Store)
    private storeRepository: Repository<Store>,
  ) {}

  async create(userId: string, createRatingDto: CreateRatingDto) {
    const store = await this.storeRepository.findOne({
      where: { id: createRatingDto.storeId },
    });

    if (!store) {
      throw new NotFoundException('Store not found');
    }

    const existingRating = await this.ratingRepository.findOne({
      where: { userId, storeId: createRatingDto.storeId },
    });

    if (existingRating) {
      existingRating.rating = createRatingDto.rating;
      return this.ratingRepository.save(existingRating);
    }

    const rating = this.ratingRepository.create({
      ...createRatingDto,
      userId,
    });

    return this.ratingRepository.save(rating);
  }

  async update(userId: string, ratingId: string, updateRatingDto: UpdateRatingDto) {
    const rating = await this.ratingRepository.findOne({
      where: { id: ratingId },
    });

    if (!rating) {
      throw new NotFoundException('Rating not found');
    }

    if (rating.userId !== userId) {
      throw new ForbiddenException('You can only update your own ratings');
    }

    rating.rating = updateRatingDto.rating;
    return this.ratingRepository.save(rating);
  }

  async findByStore(storeId: string) {
    return this.ratingRepository.find({
      where: { storeId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByUser(userId: string) {
    return this.ratingRepository.find({
      where: { userId },
      relations: ['store'],
      order: { createdAt: 'DESC' },
    });
  }

  async getDashboardStats() {
    const totalRatings = await this.ratingRepository.count();
    return { totalRatings };
  }
}
