import {
  Injectable,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { JwtService } from '@nestjs/jwt';

import * as bcrypt from 'bcrypt';

import { User } from '../customer/entity/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,

    private jwtService: JwtService,
  ) {}

  // REGISTER
  async register(data: any) {
    const existingUser = await this.userRepo.findOne({
      where: {
        email: data.email,
      },
    });

    if (existingUser) {
      throw new HttpException(
        'Email already exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    const hashedPassword = await bcrypt.hash(
      data.password,
      10,
    );

    const user = this.userRepo.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      phone: data.phone,
      address: data.address,
      role: 'customer',
    });

    await this.userRepo.save(user);

    return {
      message: 'Registration successful',
      user,
    };
  }

  // LOGIN
  async login(data: any) {
    const user = await this.userRepo.findOne({
      where: {
        email: data.email,
      },
    });

    if (!user) {
      throw new HttpException(
        'Invalid email',
        HttpStatus.NOT_FOUND,
      );
    }

    const isMatch = await bcrypt.compare(
      data.password,
      user.password,
    );

    if (!isMatch) {
      throw new HttpException(
        'Invalid password',
        HttpStatus.BAD_REQUEST,
      );
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return {

   access_token:
    this.jwtService.sign(payload),

   user: {
    id: user.id,
    email: user.email,
    name: user.name,
    },
   };
  }
}