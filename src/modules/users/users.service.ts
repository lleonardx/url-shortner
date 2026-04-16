import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { User, UserDocument } from '../../database/schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async create(data: { name: string; email: string; password: string }) {
    const email = data.email.trim().toLowerCase();

    const exists = await this.userModel.findOne({ email }).lean();
    if (exists) {
      throw new BadRequestException('E-mail já cadastrado');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await this.userModel.create({
      name: data.name.trim(),
      email,
      passwordHash,
      role: 'user',
    });

    return user;
  }

  async findByEmail(email: string) {
    return this.userModel.findOne({ email: email.trim().toLowerCase() });
  }

  async findById(id: string | Types.ObjectId) {
    const user = await this.userModel.findById(id).lean();
    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }
    return user;
  }

  async validatePassword(user: UserDocument, password: string) {
    return bcrypt.compare(password, user.passwordHash);
  }

  async createAdmin(data: { name: string; email: string; password: string }) {
    const email = data.email.trim().toLowerCase();
  
    const exists = await this.userModel.findOne({ email }).lean();
    if (exists) {
      throw new BadRequestException('E-mail já cadastrado');
    }
  
    const passwordHash = await bcrypt.hash(data.password, 10);
  
    const admin = await this.userModel.create({
      name: data.name.trim(),
      email,
      passwordHash,
      role: 'admin',
    });
  
    return admin;
  }

  async existsAdmin() {
    const admin = await this.userModel.findOne({ role: 'admin' }).lean();
    return !!admin;
  }
}