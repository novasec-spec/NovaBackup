const NOVA_KEY = "nv_ljSFmuKDye7eIIj98jZo4G7N"; // paste your real key

async function getSecrets() {
  try {
    const res = await fetch("http://localhost:7700/secrets", {
      headers: { "X-API-Key": NOVA_KEY }
    });

    if (!res.ok) {
      console.error("Server error:", res.status);
      return;
    }

    const secrets = await res.json();

    console.log("✅ Secrets loaded:");
    console.log(secrets);

    // Access individually
    console.log("DB_PASSWORD:", secrets.DB_PASSWORD);
    console.log("JWT_SECRET:", secrets.JWT_SECRET);

  } catch (err) {
    console.error("❌ Could not connect to NovaVault:", err.message);
    console.error("Make sure NovaVault is running on port 7700");
  }
}

// Top level await requires this wrapper in older Node versions
getSecrets();
