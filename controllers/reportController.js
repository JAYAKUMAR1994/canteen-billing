const supabase = require("../config/supabase");

async function getReports(req, res) {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
  const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay())).toISOString();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();

  const [
    { data: todayOrders, error: todayError },
    { data: weekOrders, error: weekError },
    { data: monthOrders, error: monthError },
    { data: items, error: itemsError },
  ] = await Promise.all([
    supabase.from("orders").select("*").gte("created_at", startOfDay),
    supabase.from("orders").select("*").gte("created_at", startOfWeek),
    supabase.from("orders").select("*").gte("created_at", startOfMonth),
    supabase.from("order_items").select("quantity, menu_items(item_name)"),
  ]);

  if (todayError || weekError || monthError || itemsError) {
    return res.status(500).json({ error: "Unable to load reports" });
  }

  const totalSales = todayOrders.reduce((sum, item) => sum + Number(item.total || 0), 0);
  const orders = todayOrders.length;
  const paymentSummary = {
    cash: todayOrders.filter((item) => item.payment_mode === "Cash").length,
    upi: todayOrders.filter((item) => item.payment_mode === "UPI").length,
    card: todayOrders.filter((item) => item.payment_mode === "Card").length,
  };

  const topMap = {};
  items.forEach((item) => {
    const name = item.menu_items?.item_name;
    if (!name) return;
    topMap[name] = (topMap[name] || 0) + item.quantity;
  });

  const topItems = Object.entries(topMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, qty]) => ({ name, qty }));

  res.json({
    today: {
      totalSales,
      orders,
      paymentSummary,
    },
    weekly: {
      totalSales: weekOrders.reduce((sum, item) => sum + Number(item.total || 0), 0),
      orders: weekOrders.length,
    },
    monthly: {
      totalSales: monthOrders.reduce((sum, item) => sum + Number(item.total || 0), 0),
      orders: monthOrders.length,
    },
    topItems,
    recentOrders: todayOrders.slice(0, 5),
  });
}

module.exports = {
  getReports,
};
