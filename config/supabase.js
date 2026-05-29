const { createClient } = require("@supabase/supabase-js");

console.log("Connecting Supabase...");

const supabase = createClient(
  process.env.SUPABASE_URL,

  process.env.SUPABASE_KEY,
);

async function checkConnection() {
  try {
    const { data, error } = await supabase

      .from("menu_items")

      .select("*")

      .limit(1);

    if (error) {
      console.log("DB Connection Failed");

      console.log(error);
    } else {
      console.log("Supabase DB Connected Successfully");
    }
  } catch (err) {
    console.log("DB Error");

    console.log(err);
  }
}

checkConnection();

module.exports = supabase;
