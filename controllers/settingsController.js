const supabase = require("../config/supabase");

async function getSettings(req, res) {
  const { data, error } = await supabase.from("settings").select("*").limit(1).single();
  if (error && error.code !== "PGRST116") {
    return res.status(500).json({ error: error.message });
  }
  res.json(data || {
    gst_percentage: 5,
    canteen_name: "My Canteen",
    address: "",
    phone: "",
    upi_id: "",
  });
}

async function updateSettings(req, res) {
  const { gst_percentage, canteen_name, address, phone, upi_id } = req.body;
  const { data: current } = await supabase.from("settings").select("*").limit(1).single();

  const values = { gst_percentage, canteen_name, address, phone, upi_id };
  let query = supabase.from("settings");

  if (current) {
    query = query.update(values).eq("id", current.id).select().single();
  } else {
    query = query.insert(values).select().single();
  }

  const { data, error } = await query;
  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.json(data);
}

module.exports = {
  getSettings,
  updateSettings,
};
