const jwt = require("jsonwebtoken");
const supabase = require("../config/supabase");

async function login(req, res) {
  const { email, password } = req.body;

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  console.log("EMAIL:", email);
console.log("ERROR:", error);
console.log("DATA:", data);
console.log("SESSION:", data?.session);
console.log("USER:", data?.user);

  if (error || !data?.session) {
    return res.status(401).json({ error: error?.message || "Invalid login credentials" });
  }




  const user = data.session.user;

  const { data: existingUser } = await supabase
    .from("users")
    .select("*")
    .eq("auth_user_id", user.id)
    .single();

  let profile = existingUser;

  if (!profile) {
    const { data: usersCount } = await supabase.from("users").select("id", { count: "exact" }).limit(1);
    const role = usersCount?.length ? "Staff" : "Admin";
    const { data: createdUser, error: createError } = await supabase
      .from("users")
      .insert({ auth_user_id: user.id, email: user.email, role })
      .select()
      .single();

    if (createError) {
      return res.status(500).json({ error: createError.message });
    }
    profile = createdUser;
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: profile.role || "Staff",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "8h",
    },
  );

  res.json({
    token,
    user: {
      email: user.email,
      role: profile.role,
    },
  });
}

function me(req, res) {
  return res.json({
    user: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role,
    },
  });
}

module.exports = {
  login,
  me,
};
