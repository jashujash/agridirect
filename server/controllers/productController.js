import Product from '../models/Product.js';

export async function listProducts(req, res) {
  try {
    const filter = { status: 'approved' };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.q) filter.title = { $regex: req.query.q, $options: 'i' };

    const products = await Product.find(filter)
      .populate('farmer', 'name location')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function listMyProducts(req, res) {
  try {
    const products = await Product.find({ farmer: req.user._id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id).populate('farmer', 'name location');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function createProduct(req, res) {
  try {
    const { title, category, price, unit, stock, description } = req.body;
    if (!title || !category || price === undefined || stock === undefined) {
      return res.status(400).json({ message: 'title, category, price and stock are required' });
    }

    const data = {
      title,
      category,
      price: Number(price),
      stock: Number(stock),
      description: description || '',
      farmer: req.user._id,
    };
    if (unit) data.unit = unit;
    if (req.file) data.image = `/uploads/${req.file.filename}`;

    const product = await Product.create(data);
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function updateProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (String(product.farmer) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { title, category, price, unit, stock, description } = req.body;
    if (title !== undefined) product.title = title;
    if (category !== undefined) product.category = category;
    if (price !== undefined) product.price = Number(price);
    if (unit !== undefined) product.unit = unit;
    if (stock !== undefined) product.stock = Number(stock);
    if (description !== undefined) product.description = description;
    if (req.file) product.image = `/uploads/${req.file.filename}`;

    product.status = 'pending';
    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function deleteProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (String(product.farmer) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await product.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}
