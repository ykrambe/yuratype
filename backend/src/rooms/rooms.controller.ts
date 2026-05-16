import { Controller, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';
import { RoomsService } from './rooms.service';

@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(@Req() req: Request) {
    const user = req.user as { id: string };
    const room = this.roomsService.createRoom(user.id);
    return { code: room.code };
  }
}
