import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { JwtService } from '@nestjs/jwt';

import * as bcrypt from 'bcrypt';

import { User } from '../customer/entity/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UserRole } from './user-role';

export interface SafeUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  profileImage: string | null;
  role: UserRole;
  isActive: boolean;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,

    private jwtService: JwtService,
  ) {}

  private toSafeUser(user: User): SafeUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      profileImage: user.profileImage,
      role: user.role,
      isActive: user.isActive,
    };
  }

  // REGISTER
  async register(data: RegisterDto, role: UserRole = 'customer') {
    const existingUser = await this.userRepo.findOne({
      where: {
        email: data.email,
        role,
      },
    });

    if (existingUser) {
      throw new HttpException(
        `Email already exists for ${role}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = this.userRepo.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      phone: data.phone,
      address: data.address,
      role,
    });

    await this.userRepo.save(user);

    return {
      message: `${role} registration successful`,
      user: this.toSafeUser(user),
    };
  }

  // LOGIN
  async login(data: LoginDto) {
    const user = await this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email: data.email })
      .andWhere('user.role = :role', { role: data.role })
      .getOne();

    if (!user) {
      throw new HttpException(
        'Invalid email or account type',
        HttpStatus.NOT_FOUND,
      );
    }

    if (!user.isActive) {
      throw new HttpException('Account is disabled', HttpStatus.FORBIDDEN);
    }

    const isMatch = await bcrypt.compare(data.password, user.password);

    if (!isMatch) {
      throw new HttpException('Invalid password', HttpStatus.BAD_REQUEST);
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return {
      access_token: this.jwtService.sign(payload),

      user: {
        ...this.toSafeUser(user),
      },
    };
  }

  async getCurrentUser(id: number) {
    const user = await this.userRepo.findOne({ where: { id } });

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return this.toSafeUser(user);
  }
}
