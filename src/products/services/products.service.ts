import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConflictException } from 'src/exceptions/domain/conflict.exception';
import { NotFoundException } from 'src/exceptions/domain/not-found.exception';
import { Repository } from 'typeorm';
import { CreateProductDto } from '../dtos/create-product.dto';
import { PartialUpdateProductDto } from '../dtos/partial-update-product.dto';
import { ProductResponseDto } from '../dtos/product-response.dto';
import { UpdateProductDto } from '../dtos/update-product.dto';
import { ProductEntity } from '../entities/product.entity';
import { Product } from '../models/product.model';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepository: Repository<ProductEntity>,
  ) {}

  async findAll(): Promise<ProductResponseDto[]> {
    const entities = await this.productRepository.find();

    return entities
      .map(Product.fromEntity)
      .map(product => product.toResponseDto());
  }

  async findOne(id: number): Promise<ProductResponseDto> {
    const entity = await this.productRepository.findOne({ where: { id } });

    if (!entity) {
      throw new NotFoundException(`Producto no encontrado con ID: ${id}`);
    }

    return Product.fromEntity(entity).toResponseDto();
  }

  async create(dto: CreateProductDto): Promise<ProductResponseDto> {
    const existingProduct = await this.productRepository.findOne({
      where: { name: dto.name },
    });

    if (existingProduct) {
      throw new ConflictException(
        `Ya existe un producto con el nombre "${dto.name}"`,
      );
    }

    const product = Product.fromDto(dto);
    const entity = product.toEntity();
    const saved = await this.productRepository.save(entity);

    return Product.fromEntity(saved).toResponseDto();
  }

  async update(id: number, dto: UpdateProductDto): Promise<ProductResponseDto> {
    const entity = await this.productRepository.findOne({ where: { id } });

    if (!entity) {
      throw new NotFoundException(`Producto no encontrado con ID: ${id}`);
    }

    if (dto.name && dto.name !== entity.name) {
      const existingProduct = await this.productRepository.findOne({
        where: { name: dto.name },
      });

      if (existingProduct) {
        throw new ConflictException(
          `Ya existe un producto con el nombre "${dto.name}"`,
        );
      }
    }

    const updated = Product.fromEntity(entity)
      .update(dto)
      .toEntity();

    const saved = await this.productRepository.save(updated);

    return Product.fromEntity(saved).toResponseDto();
  }

  async partialUpdate(id: number, dto: PartialUpdateProductDto): Promise<ProductResponseDto> {
    const entity = await this.productRepository.findOne({ where: { id } });

    if (!entity) {
      throw new NotFoundException(`Producto no encontrado con ID: ${id}`);
    }

    if (dto.name && dto.name !== entity.name) {
      const existingProduct = await this.productRepository.findOne({
        where: { name: dto.name },
      });

      if (existingProduct) {
        throw new ConflictException(
          `Ya existe un producto con el nombre "${dto.name}"`,
        );
      }
    }

    const updated = Product.fromEntity(entity)
      .partialUpdate(dto)
      .toEntity();

    const saved = await this.productRepository.save(updated);

    return Product.fromEntity(saved).toResponseDto();
  }

  async delete(id: number): Promise<{ message: string }> {
    const entity = await this.productRepository.findOne({ where: { id } });

    if (!entity) {
      throw new NotFoundException(`Producto no encontrado con ID: ${id}`);
    }

    await this.productRepository.remove(entity);

    return { message: `Producto eliminado con ID: ${id}` };
  }
}