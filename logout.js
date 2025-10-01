import { supabase } from "../lib/supabaseClient";
import { useRouter } from "next/router";

export default function Logout() {
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login"); // back to login page
  };

  return (
    <div style={{ margin: "50px" }}>
      <h1>Logout</h1>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
