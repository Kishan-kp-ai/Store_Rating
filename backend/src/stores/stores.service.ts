import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from '../entities/store.entity';
import { User, UserRole } from '../entities/user.entity';
import { Rating } from '../entities/rating.entity';
import { CreateStoreDto } from './dto';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private storeRepository: Repository<Store>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Rating)
    private ratingRepository: Repository<Rating>,
  ) {}

  async findAll(
    filters?: {
      name?: string;
      address?: string;
      sortBy?: string;
      sortOrder?: 'ASC' | 'DESC';
    },
    userId?: string,
  ) {
    const queryBuilder = this.storeRepository
      .createQueryBuilder('store')
      .leftJoinAndSelect('store.ratings', 'rating')
      .leftJoinAndSelect('store.owner', 'owner');

    if (filters?.name) {
      queryBuilder.andWhere('store.name ILIKE :name', {
        name: `%${filters.name}%`,
      });
    }
    if (filters?.address) {
      queryBuilder.andWhere('store.address ILIKE :address', {
        address: `%${filters.address}%`,
      });
    }

    if (filters?.sortBy) {
      const order = filters.sortOrder || 'ASC';
      if (filters.sortBy === 'rating') {
        queryBuilder.orderBy('store.createdAt', order);
      } else {
        queryBuilder.orderBy(`store.${filters.sortBy}`, order);
      }
    } else {
      queryBuilder.orderBy('store.createdAt', 'DESC');
    }

    const stores = await queryBuilder.getMany();

    return stores.map((store) => {
      const ratings = store.ratings || [];
      const averageRating =
        ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
          : 0;

      const userRating = userId
        ? ratings.find((r) => r.userId === userId)?.rating || null
        : null;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        ownerId: store.ownerId,
        ownerName: store.owner?.name,
        averageRating: Math.round(averageRating * 10) / 10,
        totalRatings: ratings.length,
        userRating,
        createdAt: store.createdAt,
      };
    });
  }

  async findByOwner(ownerId: string) {
    const stores = await this.storeRepository.find({
      where: { ownerId },
      relations: ['ratings', 'ratings.user'],
    });

    return stores.map((store) => {
      const ratings = store.ratings || [];
      const averageRating =
        ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
          : 0;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating: Math.round(averageRating * 10) / 10,
        totalRatings: ratings.length,
        ratings: ratings.map((r) => ({
          id: r.id,
          rating: r.rating,
          userName: r.user?.name,
          userEmail: r.user?.email,
          createdAt: r.createdAt,
        })),
        createdAt: store.createdAt,
      };
    });
  }

  async findOne(id: string, userId?: string) {
    const store = await this.storeRepository.findOne({
      where: { id },
      relations: ['ratings', 'owner'],
    });

    if (!store) {
      throw new NotFoundException('Store not found');
    }

    const ratings = store.ratings || [];
    const averageRating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
        : 0;

    const userRating = userId
      ? ratings.find((r) => r.userId === userId)?.rating || null
      : null;

    return {
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      ownerId: store.ownerId,
      ownerName: store.owner?.name,
      averageRating: Math.round(averageRating * 10) / 10,
      totalRatings: ratings.length,
      userRating,
      createdAt: store.createdAt,
    };
  }

  async create(createStoreDto: CreateStoreDto) {
    const existingStore = await this.storeRepository.findOne({
      where: { email: createStoreDto.email },
    });

    if (existingStore) {
      throw new ConflictException('Store email already registered');
    }

    const owner = await this.userRepository.findOne({
      where: { id: createStoreDto.ownerId },
    });

    if (!owner) {
      throw new BadRequestException('Owner not found');
    }

    if (owner.role !== UserRole.STORE_OWNER) {
      owner.role = UserRole.STORE_OWNER;
      await this.userRepository.save(owner);
    }

    const store = this.storeRepository.create(createStoreDto);
    await this.storeRepository.save(store);

    return store;
  }

  async getDashboardStats() {
    const totalStores = await this.storeRepository.count();
    return { totalStores };
  }
}
