import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import * as bcrypt from "bcrypt";
import { User } from "./entities/user.entity";
import { CreateUserDto, UpdateUserDto } from "./dto/create-user.dto";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>
  ) {}

  async create(createDto: CreateUserDto): Promise<User> {
    // Check if email already exists
    const existingEmail = await this.userRepository.findOne({
      where: { email: createDto.email },
    });
    if (existingEmail) {
      throw new ConflictException("User with this email already exists");
    }

    // Check if phone already exists
    const existingPhone = await this.userRepository.findOne({
      where: { phone: createDto.phone },
    });
    if (existingPhone) {
      throw new ConflictException("User with this phone number already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createDto.password, 12);

    // Create user
    const user = this.userRepository.create({
      ...createDto,
      password_hash: hashedPassword,
      is_verified: createDto.is_verified || false,
    });

    return this.userRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find({
      relations: ["customer_orders", "processed_orders"],
      order: { created_at: "DESC" },
    });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ["customer_orders", "processed_orders"],
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async findByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }

    return user;
  }

  async update(id: number, updateDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    // Check email uniqueness if updating email
    if (updateDto.email && updateDto.email !== user.email) {
      const existingEmail = await this.userRepository.findOne({
        where: { email: updateDto.email },
      });
      if (existingEmail) {
        throw new ConflictException("User with this email already exists");
      }
    }

    // Check phone uniqueness if updating phone
    if (updateDto.phone && updateDto.phone !== user.phone) {
      const existingPhone = await this.userRepository.findOne({
        where: { phone: updateDto.phone },
      });
      if (existingPhone) {
        throw new ConflictException(
          "User with this phone number already exists"
        );
      }
    }

    // Hash password if updating password
    if (updateDto.password) {
      updateDto.password = await bcrypt.hash(updateDto.password, 12);
    }

    // Update user
    const updatedUser = await this.userRepository.save({
      ...user,
      ...updateDto,
      updated_at: new Date(),
    });

    return updatedUser;
  }

  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
  }

  async verifyUser(id: number): Promise<User> {
    const user = await this.findOne(id);
    user.is_verified = true;
    user.updated_at = new Date();

    return this.userRepository.save(user);
  }
}
