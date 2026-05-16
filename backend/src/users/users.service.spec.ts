import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { UsersService } from './users.service';
import { User } from './user.schema';

describe('UsersService', () => {
  let service: UsersService;

  const mockProfile = {
    googleId: 'g123',
    name: 'Alice',
    email: 'alice@example.com',
    picture: 'https://pic.url/alice.jpg',
  };

  const mockModel = {
    findOne: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: mockModel },
      ],
    }).compile();
    service = module.get(UsersService);
  });

  it('returns existing user when found by googleId', async () => {
    mockModel.findOne.mockResolvedValue(mockProfile);
    const result = await service.findOrCreate(mockProfile);
    expect(result).toEqual(mockProfile);
    expect(mockModel.create).not.toHaveBeenCalled();
  });

  it('creates and returns new user when not found', async () => {
    mockModel.findOne.mockResolvedValue(null);
    mockModel.create.mockResolvedValue(mockProfile);
    const result = await service.findOrCreate(mockProfile);
    expect(mockModel.create).toHaveBeenCalledWith(mockProfile);
    expect(result).toEqual(mockProfile);
  });
});
