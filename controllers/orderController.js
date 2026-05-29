const supabase = require("../config/supabase");

function generateToken() {
  return `TK${Math.floor(1000 + Math.random() * 9000)}-${Date.now()}`;
}

async function createOrder(req, res) {
  const { items, payment_mode, customer_id, note } = req.body;

  if (!items || !items.length) {
    return res.status(400).json({ error: "Cart must contain at least one item" });
  }

  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
  const gstPercent = Number(req.body.gstPercent ?? 5);
  const gst = Number(((subtotal * gstPercent) / 100).toFixed(2));
  const total = Number((subtotal + gst).toFixed(2));
  const token_no = generateToken();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      token_no,
      customer_id: customer_id || null,
      subtotal,
      gst,
      total,
      payment_mode,
      status: "Pending",
      note: note || null,
    })
    .select()
    .single();

  if (orderError) {
    return res.status(500).json({ error: orderError.message });
  }

  const orderItems = items.map((item) => ({
    order_id: order.id,
    menu_item_id: item.id,
    quantity: item.quantity,
    price: item.price,
    total: Number((item.price * item.quantity).toFixed(2)),
  }));

  const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
  if (itemsError) {
    return res.status(500).json({ error: itemsError.message });
  }

  await supabase.from("payments").insert({ order_id: order.id, payment_mode, amount: total });

  res.status(201).json({ order, token_no });
}

async function fetchOrders(req, res) {
  const { status, search } = req.query;
  let query = supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  if (search) {
    query = query.ilike("token_no", `%${search}%`);
  }

  const { data, error } = await query;
  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.json(data || []);
}

async function updateOrderStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.json(data);
}

module.exports = {
  createOrder,
  fetchOrders,
  updateOrderStatus,
};
