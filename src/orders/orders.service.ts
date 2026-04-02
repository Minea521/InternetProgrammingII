import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    const order = this.orderRepository.create(createOrderDto);

    const savedOrder = await this.orderRepository.save(order);
    this.notificationsService.notify('order.created', {
      orderId: savedOrder.orderId,
      customerName: savedOrder.customerName,
      totalAmount: savedOrder.totalAmount,
      status: savedOrder.status,
      createdAt: savedOrder.createdAt,
    });

    return savedOrder;
  }

  async findAll() {
    return this.orderRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string) {
    return this.orderRepository.findOne({ where: { orderId: id } });
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    await this.orderRepository.update(id, updateOrderDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.orderRepository.delete(id);
    return { deleted: true, orderId: id };
  }
}