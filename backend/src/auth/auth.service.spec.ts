import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  const mockJwtService = { sign: jest.fn().mockReturnValue('signed-token') };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  it('signs a JWT with the correct payload', () => {
    const user: any = {
      _id: 'user-id-123',
      name: 'Alice',
      email: 'alice@example.com',
      picture: 'https://pic.url/alice.jpg',
    };
    const token = service.signJwt(user);
    expect(mockJwtService.sign).toHaveBeenCalledWith({
      sub: 'user-id-123',
      name: 'Alice',
      email: 'alice@example.com',
      picture: 'https://pic.url/alice.jpg',
    });
    expect(token).toBe('signed-token');
  });
});
