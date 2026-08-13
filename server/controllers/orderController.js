import Order from '../models/Order.js';
import Product from '../models/Product.js';

export function computeTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export async function createOrder(req, res) {
  try {
    const { items, address } = req.body;

    if (!address || typeof address !== 'string' || !address.trim()) {
      return res.status(400).json({ message: 'Address is required' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Items are required' });
    }

    const orderItems = [];
    for (const item of items) {
      const qty = Number(item.qty);
      if (!item.product || !Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ message: 'Invalid item' });
      }

      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(400).json({ message: 'Product not found' });
      }
      if (product.status !== 'approved') {
        return res.status(400).json({ message: 'Product not available' });
      }
      if (product.stock < qty) {
        return res.status(400).json({ message: 'Insufficient stock' });
      }

      orderItems.push({
        product: product._id,
        farmer: product.farmer,
        title: product.title,
        price: product.price,
        qty,
      });
    }

    for (let i = 0; i < orderItems.length; i++) {
      const product = await Product.findById(orderItems[i].product);
      if (!product || product.status !== 'approved' || product.stock < orderItems[i].qty) {
        return res.status(400).json({ message: 'Insufficient stock' });
      }
      product.stock -= orderItems[i].qty;
      await product.save();
    }

    const order = await Order.create({
      consumer: req.user._id,
      items: orderItems,
      total: computeTotal(orderItems),
      address: address.trim(),
      status: 'placed',
    });

    res.status(201).json(order);
  } catch {
    res.status(500).json({ message: 'Failed to create order' });
  }
}

export async function getMyOrders(req, res) {
  try {
    const orders = await Order.find({ consumer: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch {
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
}

export async function getFarmerOrders(req, res) {
  try {
    const orders = await Order.find({ 'items.farmer': req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch {
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
}

export async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;
    const allowed = ['placed', 'fulfilled', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isAdmin = req.user.role === 'admin';
    const isFarmer =
      req.user.role === 'farmer' &&
      order.items.some((item) => String(item.farmer) === String(req.user._id));

    if (!isAdmin && !isFarmer) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    order.status = status;
    await order.save();

    res.json(order);
  } catch {
    res.status(500).json({ message: 'Failed to update order' });
  }
}
