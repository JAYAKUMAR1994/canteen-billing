const supabase = require("../config/supabase");

async function listMenu(req, res) {
  const { search, category, available } = req.query;
  let query = supabase.from("menu_items").select("*").order("created_at", { ascending: false });

  if (search) {
    query = query.ilike("item_name", `%${search}%`);
  }

  if (category) {
    query = query.eq("category", category);
  }

  if (available !== undefined) {
    query = query.eq("available", available === "true");
  }

  const { data, error } = await query;
  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json(data || []);
}

async function getMenuItem(req, res) {
  const { id } = req.params;
  const { data, error } = await supabase.from("menu_items").select("*").eq("id", id).single();
  if (error) {
    return res.status(404).json({ error: "Item not found" });
  }
  res.json(data);
}

async function createMenuItem(req, res) {
  const { item_name, category, price, available = true } = req.body;
  const { data, error } = await supabase
    .from("menu_items")
    .insert({ item_name, category, price, available })
    .select()
    .single();
  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.status(201).json(data);
}

async function updateMenuItem(req, res) {
  const { id } = req.params;
  const { item_name, category, price, available } = req.body;
  const { data, error } = await supabase
    .from("menu_items")
    .update({ item_name, category, price, available })
    .eq("id", id)
    .select()
    .single();
  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.json(data);
}

async function deleteMenuItem(req, res) {
  const { id } = req.params;
  const { error } = await supabase.from("menu_items").delete().eq("id", id);
  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.json({ message: "Menu item deleted" });
}

module.exports = {
  listMenu,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
