import { Module } from "@nestjs/common";
import { GridController } from "./grid/grid.controller";
import { GridService } from "./grid/grid.service";

@Module({
  controllers: [GridController],
  providers: [GridService],
})
export class AppModule {}
