import * as grpc from '@grpc/grpc-js';
import { polymarket } from '../build';
import {
  cancelOrderAction,
  getOpenOrdersAction,
  getOrderBookAction,
  getOrderStatusAction,
  placeLimitOrderAction,
  placeMarketOrderAction,
} from '../../actions';

export class PolymarketExecutor extends polymarket.polymarket.UnimplementedPolymarketService {
  async getOpenOrders(
    call: grpc.ServerUnaryCall<
      polymarket.polymarket.GetOpenOrdersRequest,
      polymarket.polymarket.GetOpenOrdersResponse
    >,
    callback: grpc.sendUnaryData<polymarket.polymarket.GetOpenOrdersResponse>,
  ): Promise<void> {
    const { userId } = call.request.toObject();
    const result = await getOpenOrdersAction({ userId: userId! });
    const response = polymarket.polymarket.GetOpenOrdersResponse.fromObject({ ...result });
    callback(null, response);
  }
  async getOrderBook(
    call: grpc.ServerUnaryCall<
      polymarket.polymarket.GetOrderBookRequest,
      polymarket.polymarket.GetOrderBookResponse
    >,
    callback: grpc.sendUnaryData<polymarket.polymarket.GetOrderBookResponse>,
  ): Promise<void> {
    const { userId, tokenId } = call.request.toObject();
    const result = await getOrderBookAction({ userId: userId!, tokenId: tokenId! });
    const response = polymarket.polymarket.GetOrderBookResponse.fromObject({ ...result });
    callback(null, response);
  }
  async placeMarketOrder(
    call: grpc.ServerUnaryCall<
      polymarket.polymarket.PlaceMarketOrderRequest,
      polymarket.polymarket.PlaceMarketOrderResponse
    >,
    callback: grpc.sendUnaryData<polymarket.polymarket.PlaceMarketOrderResponse>,
  ): Promise<void> {
    const { userId, isBuy, tokenId, amount } = call.request.toObject();
    const result = await placeMarketOrderAction({
      userId: userId!,
      tokenId: tokenId!,
      isBuy: isBuy!,
      amount: amount!,
    });
    const response = polymarket.polymarket.PlaceMarketOrderResponse.fromObject({ ...result });
    callback(null, response);
  }
  async placeLimitOrder(
    call: grpc.ServerUnaryCall<
      polymarket.polymarket.PlaceLimitOrderRequest,
      polymarket.polymarket.PlaceLimitOrderResponse
    >,
    callback: grpc.sendUnaryData<polymarket.polymarket.PlaceLimitOrderResponse>,
  ): Promise<void> {
    const { userId, isBuy, tokenId, size, price } = call.request.toObject();
    const result = await placeLimitOrderAction({
      userId: userId!,
      tokenId: tokenId!,
      isBuy: isBuy!,
      size: size!,
      price: price!,
    });
    const response = polymarket.polymarket.PlaceLimitOrderResponse.fromObject({ ...result });
    callback(null, response);
  }
  async cancelOrder(
    call: grpc.ServerUnaryCall<
      polymarket.polymarket.CancelOrderRequest,
      polymarket.polymarket.CancelOrderResponse
    >,
    callback: grpc.sendUnaryData<polymarket.polymarket.CancelOrderResponse>,
  ): Promise<void> {
    const { userId, orderId } = call.request.toObject();
    const result = await cancelOrderAction({
      userId: userId!,
      orderId: orderId!,
    });
    const response = polymarket.polymarket.CancelOrderResponse.fromObject({ ...result });
    callback(null, response);
  }
  async getOrderStatus(
    call: grpc.ServerUnaryCall<
      polymarket.polymarket.GetOrderStatusRequest,
      polymarket.polymarket.GetOrderStatusResponse
    >,
    callback: grpc.sendUnaryData<polymarket.polymarket.GetOrderStatusResponse>,
  ): Promise<void> {
    const { userId, orderId } = call.request.toObject();
    const result = await getOrderStatusAction({
      userId: userId!,
      orderId: orderId!,
    });
    const response = polymarket.polymarket.GetOrderStatusResponse.fromObject({ ...result });
    callback(null, response);
  }
}
