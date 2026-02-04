import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../entities/user.entity';
import { CreateUserDto, UpdatePasswordDto } from './dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findAll(filters?: {
    name?: string;
    email?: string;
    address?: string;
    role?: UserRole;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
  }) {
    const queryBuilder = this.userRepository.createQueryBuilder('user');

    if (filters?.name) {
      queryBuilder.andWhere('user.name ILIKE :name', {
        name: `%${filters.name}%`,
      });
    }
    if (filters?.email) {
      queryBuilder.andWhere('user.email ILIKE :email', {
        email: `%${filters.email}%`,
      });
    }
    if (filters?.address) {
      queryBuilder.andWhere('user.address ILIKE :address', {
        address: `%${filters.address}%`,
      });
    }
    if (filters?.role) {
      queryBuilder.andWhere('user.role = :role', { role: filters.role });
    }

    if (filters?.sortBy) {
      const order = filters.sortOrder || 'ASC';
      queryBuilder.orderBy(`user.${filters.sortBy}`, order);
    } else {
      queryBuilder.orderBy('user.createdAt', 'DESC');
    }

    const users = await queryBuilder.getMany();
    return users.map(({ password, ...user }) => user);
  }

  async findOne(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['stores', 'stores.ratings'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, ...result } = user;

    if (user.role === UserRole.STORE_OWNER && user.stores?.length > 0) {
      const allRatings = user.stores.flatMap((store) => store.ratings || []);
      const averageRating =
        allRatings.length > 0
          ? allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length
          : 0;
      return { ...result, averageRating: Math.round(averageRating * 10) / 10 };
    }

    return result;
  }

  async create(createUserDto: CreateUserDto) {
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
      role: createUserDto.role || UserRole.USER,
    });

    await this.userRepository.save(user);

    const { password, ...result } = user;
    return result;
  }

  async updatePassword(userId: string, updatePasswordDto: UpdatePasswordDto) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(
      updatePasswordDto.currentPassword,
      user.password,
    );

    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(updatePasswordDto.newPassword, 10);
    user.password = hashedPassword;

    await this.userRepository.save(user);

    return { message: 'Password updated successfully' };
  }

  async getDashboardStats() {
    const totalUsers = await this.userRepository.count();
    return { totalUsers };
  }
}
