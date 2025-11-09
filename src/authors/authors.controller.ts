import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from "@nestjs/common";
import { AuthorsService } from "./authors.service";
import { CreateAuthorDto } from "./dto/create-author.dto";
import { UpdateAuthorDto } from "./dto/update-author.dto";
import { ApiTags, ApiOperation } from "@nestjs/swagger";

@ApiTags("Authors")
@Controller("authors")
export class AuthorsController {
  constructor(private readonly service: AuthorsService) {}

  @Post()
  @ApiOperation({ summary: "Create author" })
  create(@Body() dto: CreateAuthorDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: number) {
    return this.service.findOne(id);
  }

  @Patch(":id")
  update(@Param("id") id: number, @Body() dto: UpdateAuthorDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  remove(@Param("id") id: number) {
    return this.service.remove(id);
  }
}
