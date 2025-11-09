import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
} from "@nestjs/common";
import { ApiTags, ApiOperation } from "@nestjs/swagger";
import { PublishersService } from "./publishers.service";
import { CreatePublisherDto } from "./dto/create-publisher.dto";
import { UpdatePublisherDto } from "./dto/update-publisher.dto";

@ApiTags("Publishers")
@Controller("publishers")
export class PublishersController {
  constructor(private readonly service: PublishersService) {}

  @Post()
  @ApiOperation({ summary: "Create publisher" })
  create(@Body() dto: CreatePublisherDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: "Get all publishers" })
  findAll() {
    return this.service.findAll();
  }

  @Get(":id")
  @ApiOperation({ summary: "Get publisher by ID" })
  findOne(@Param("id") id: number) {
    return this.service.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update publisher by ID" })
  update(@Param("id") id: number, @Body() dto: UpdatePublisherDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete publisher by ID" })
  remove(@Param("id") id: number) {
    return this.service.remove(id);
  }
}
