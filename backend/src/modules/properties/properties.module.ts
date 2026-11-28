import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PropertiesService } from './properties.service.js';
import { PropertiesController } from './properties.controller.js';
import { Property, PropertySchema } from './schemas/property.schema.js';
import { Building, BuildingSchema } from './schemas/building.schema.js';
import { Unit, UnitSchema } from './schemas/unit.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Property.name, schema: PropertySchema },
      { name: Building.name, schema: BuildingSchema },
      { name: Unit.name, schema: UnitSchema },
    ]),
  ],
  controllers: [PropertiesController],
  providers: [PropertiesService],
  exports: [PropertiesService],
})
export class PropertiesModule {}
