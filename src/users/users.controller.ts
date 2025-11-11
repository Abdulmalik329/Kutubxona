import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
} from "@nestjs/common";
import { UsersService } from "./users.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { User } from "./entities/user.entity";
import { SelfGuard } from "../common/guards/self.guard";
import { CreatorGuard } from "../common/guards/creator.guard";

@ApiTags("Users")
@Controller("users")
@ApiBearerAuth("JWT-Auth")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @UseGuards(CreatorGuard)
  @ApiOperation({ summary: "Create new user" })
  @ApiResponse({
    status: 201,
    description: "User created successfully",
    type: User,
  })
  @ApiResponse({ status: 409, description: "Email or phone already exists" })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @Roles("admin")
  @ApiOperation({ summary: "Get all users" })
  @ApiResponse({ status: 200, type: [User] })
  findAll() {
    return this.usersService.findAll();
  }

  @Get(":id")
  @UseGuards(SelfGuard)
  @ApiOperation({ summary: "Get user by ID" })
  @ApiResponse({ status: 200, type: User })
  @ApiResponse({ status: 404, description: "User not found" })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @Put(":id")
  @UseGuards(CreatorGuard)
  @ApiOperation({ summary: "Update user" })
  @ApiResponse({ status: 200, type: User })
  @ApiResponse({ status: 404, description: "User not found" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(":id")
  @UseGuards(CreatorGuard)
  @ApiOperation({ summary: "Delete user by ID" })
  @ApiResponse({ status: 200, description: "User deleted successfully" })
  @ApiResponse({ status: 404, description: "User not found" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.usersService.remove(id);
    return { message: `User with ID ${id} deleted successfully.` };
  }

  @Put(":id/verify")
  @UseGuards(CreatorGuard)
  @ApiOperation({ summary: "Verify user account" })
  @ApiResponse({ status: 200, type: User })
  verifyUser(@Param("id", ParseIntPipe) id: number) {
    return this.usersService.verifyUser(id);
  }
}
