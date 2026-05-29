const supabase = require("../config/supabase");

async function getDashboard(req, res) {
  const [{ data: orders }, { data: menu }, { data: pending }] = await Promise.all([
    supabase.from("orders").select("*").order("created_at", { ascending: false }),
    supabase.from("menu_items").select("*").order("created_at", { ascending: false }),
    supabase.from("orders").select("*").eq("status", "Pending"),
  ]);

  if (orders.error || menu.error || pending.error) {
    return res.status(500).json({ error: "Failed to load dashboard stats" });
  }

  const today = new Date().toISOString().split("T")[0];
  const { data: todayOrders, error: todayError } = await supabase
    .from("orders")
    .select("*")
    .gte("created_at", today);

  if (todayError) {
    return res.status(500).json({ error: todayError.message });
  }

  const totalSales = todayOrders.reduce((sum, item) => sum + Number(item.total || 0), 0);

  const recent = orders.slice(0, 5);

  res.json({
    totalOrders: orders.length,
    totalSales,
    menuCount: menu.length,
    pendingCount: pending.length,
    recentOrders: recent,
  });
}

module.exports = {
  getDashboard,
};
