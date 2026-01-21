import { mockOrders, userId } from './mock/orders'

export function getUserInfo() {
  return {
    id: userId,
    name: 'Walter Bishop',
    isPrime: true,
  }
}

async function queryUserOrdersFromDatabase({ userId }: { userId: string }) {
  await new Promise((resolve) => setTimeout(resolve, 100))
  return mockOrders.filter((order) => order.userId === userId)
}

export async function getUserOrders(userId: string) {
  return await queryUserOrdersFromDatabase({ userId })
}
