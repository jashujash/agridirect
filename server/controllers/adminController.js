import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

export function sumSales(orders) {
  return orders.reduce((acc, o) => acc + (o.total || 0), 0);
}

export function countByStatus(docs, statuses) {
  const counts = Object.fromEntries(statuses.map((s) => [s, 0]));
  for (const d of docs) {
    if (Object.prototype.hasOwnProperty.call(counts, d.status)) counts[d.status] += 1;
  }
  return counts;
}

export async function getStats(req, res) {
  try {
    const [
      users,
      farmers,
      consumers,
      products,
      orders,
      agg,
      placed,
      fulfilled,
      cancelled,
      pending,
      approved,
      rejected,
      recent,
      low,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'farmer' }),
      User.countDocuments({ role: 'consumer' }),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([{ $group: { _id: null, sales: { $sum: '$total' } } }]),
      Order.countDocuments({ status: 'placed' }),
      Order.countDocuments({ status: 'fulfilled' }),
      Order.countDocuments({ status: 'cancelled' }),
      Product.countDocuments({ status: 'pending' }),
      Product.countDocuments({ status: 'approved' }),
      Product.countDocuments({ status: 'rejected' }),
      Order.find().populate('consumer', 'name').sort({ createdAt: -1 }).limit(5),
      Product.find({ stock: { $lt: 10 } }).sort({ stock: 1 }).limit(5),
    ]);

    const sales = agg.length ? agg[0].sales : 0;
    const ordersByStatus = { placed, fulfilled, cancelled };
    const productsByStatus = { pending, approved, rejected };
    const recentOrders = recent.map((o) => ({
      _id: o._id,
      total: o.total,
      status: o.status,
      createdAt: o.createdAt,
      consumer: o.consumer,
    }));
    const lowStock = low.map((p) => ({ _id: p._id, title: p.title, stock: p.stock }));

    res.json({
      users,
      farmers,
      consumers,
      products,
      orders,
      sales,
      ordersByStatus,
      productsByStatus,
      recentOrders,
      lowStock,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function listUsers(req, res) {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function blockUser(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot block an admin' });

    user.blocked = Boolean(req.body.blocked);
    await user.save();

    const result = user.toObject();
    delete result.passwordHash;
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function deleteUser(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot delete an admin' });

    await user.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function listProducts(req, res) {
  try {
    const products = await Product.find()
      .populate('farmer', 'name email')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function updateProductStatus(req, res) {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.status = status;
    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function updateUserRole(req, res) {
  try {
    const { role } = req.body;
    if (!['farmer', 'consumer'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot change an admin' });

    user.role = role;
    await user.save();

    const result = user.toObject();
    delete result.passwordHash;
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function deleteProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    await product.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function listOrders(req, res) {
  try {
    const orders = await Order.find()
      .populate('consumer', 'name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}
