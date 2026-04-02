import { forwardRef, Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
// import { OrdersModule } from '../orders/orders.module';
import { CoreModule } from 'src/core/core.module';

@Module({
  imports: [
    // forwardRef(() => OrdersModule)
    CoreModule
  ],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
