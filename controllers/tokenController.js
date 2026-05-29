const supabase = require("../config/supabase");

async function listTokens(req, res) {
  const { search, status } = req.query;
  let query = supabase.from("orders").select("*").order("created_at", { ascending: false });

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

async function updateTokenStatus(req, res) {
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
  listTokens,
  updateTokenStatus,
};
