import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserDocument } from '../users/user.schema';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  signJwt(user: UserDocument): string {
    return this.jwtService.sign({
      sub: user._id.toString(),
      name: user.name,
      email: user.email,
      picture: user.picture,
    });
  }
}
