import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from './entities/user.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const userRepository = app.get<Repository<User>>(getRepositoryToken(User));

  const existingAdmin = await userRepository.findOne({
    where: { email: 'admin@storerating.com' },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('Admin123!', 10);

    const admin = userRepository.create({
      name: 'System Administrator User',
      email: 'admin@storerating.com',
      password: hashedPassword,
      address: '123 Admin Street, System City, SC 12345',
      role: UserRole.ADMIN,
    });

    await userRepository.save(admin);
    console.log('✅ Admin user created successfully!');
    console.log('   Email: admin@storerating.com');
    console.log('   Password: Admin123!');
  } else {
    console.log('ℹ️  Admin user already exists');
  }

  await app.close();
}

bootstrap().catch((error) => {
  console.error('❌ Seed failed:', error);
  process.exit(1);
});
