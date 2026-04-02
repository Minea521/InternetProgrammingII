import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Receipt } from './receipt.entity';
import { CreateReceiptDto } from './dto/create-receipt.dto';
import { UpdateReceiptDto } from './dto/update-receipt.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ReceiptService {
  constructor(
    @InjectRepository(Receipt)
    private readonly receiptRepository: Repository<Receipt>,
    private readonly notificationsService: NotificationsService,
  ) {}

  async findAll(): Promise<Receipt[]> {
    return this.receiptRepository.find({ order: { issuedAt: 'DESC' } });
  }

  async findOne(receiptId: string): Promise<Receipt> {
    const receipt = await this.receiptRepository.findOne({
      where: { receiptId },
    });
    if (!receipt) {
      throw new NotFoundException(`Receipt with id ${receiptId} not found`);
    }
    return receipt;
  }

  async create(createReceiptDto: CreateReceiptDto): Promise<Receipt> {
    const receipt = this.receiptRepository.create({
      name: createReceiptDto.name,
      price: createReceiptDto.price,
      issuedAt: new Date(createReceiptDto.issuedAt),
    });

    const savedReceipt = await this.receiptRepository.save(receipt);
    this.notificationsService.notify('receipt.created', {
      receiptId: savedReceipt.receiptId,
      name: savedReceipt.name,
      price: savedReceipt.price,
      issuedAt: savedReceipt.issuedAt,
    });

    return savedReceipt;
  }

  async createMany(dtos: CreateReceiptDto[]): Promise<Receipt[]> {
    const receipts = dtos.map((dto) =>
      this.receiptRepository.create({
        name: dto.name,
        price: dto.price,
        issuedAt: new Date(dto.issuedAt),
      }),
    );

    return this.receiptRepository.save(receipts);
  }

  async update(
    receiptId: string,
    updateReceiptDto: UpdateReceiptDto,
  ): Promise<Receipt> {
    const receipt = await this.findOne(receiptId);

    if (updateReceiptDto.issuedAt !== undefined) {
      receipt.issuedAt = new Date(updateReceiptDto.issuedAt);
    }
    if (updateReceiptDto.name !== undefined) {
      receipt.name = updateReceiptDto.name;
    }
    if (updateReceiptDto.price !== undefined) {
      receipt.price = updateReceiptDto.price;
    }
    return this.receiptRepository.save(receipt);
  }

  async remove(
    receiptId: string,
  ): Promise<{ deleted: boolean; receiptId: string }> {
    const receipt = await this.findOne(receiptId);
    await this.receiptRepository.remove(receipt);
    return { deleted: true, receiptId };
  }
}
