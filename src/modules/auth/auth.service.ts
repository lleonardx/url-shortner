import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { UserDocument } from '../../database/schemas/user.schema';
import { CreateAdminDto } from './dto/create-admin.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      password: dto.password,
    });

    return this.buildAuthResponse(user);
  }

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const valid = await this.usersService.validatePassword(user, password);
    if (!valid) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    return user;
  }

  async login(user: UserDocument) {
    return this.buildAuthResponse(user);
  }

  async me(userId: string) {
    return this.usersService.findById(userId);
  }

  private buildAuthResponse(user: UserDocument | any) {
    const payload = {
      sub: String(user._id),
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        _id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async createAdmin(dto: CreateAdminDto) {
    const bootstrapKey = process.env.ADMIN_BOOTSTRAP_KEY;
  
    if (!bootstrapKey || dto.bootstrapKey !== bootstrapKey) {
      throw new UnauthorizedException('Bootstrap key inválida');
    }
  
    const adminExists = await this.usersService.existsAdmin();
  
    if (adminExists) {
      throw new UnauthorizedException('Já existe um administrador no sistema');
    }
  
    const admin = await this.usersService.createAdmin({
      name: dto.name,
      email: dto.email,
      password: dto.password,
    });
  
    return this.buildAuthResponse(admin);
  }
}