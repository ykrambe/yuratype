import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';

interface GoogleProfile {
  googleId: string;
  name: string;
  email: string;
  picture: string;
}

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findOrCreate(profile: GoogleProfile): Promise<UserDocument> {
    const existing = await this.userModel.findOne({ googleId: profile.googleId });
    if (existing) return existing;
    return this.userModel.create(profile);
  }
}
