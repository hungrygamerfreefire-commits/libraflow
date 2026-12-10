import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [library, setLibrary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchLibrary = async (userId) => {
    if (!userId) {
      setLibrary(null);
      return;
    }
    const { data } = await supabase
      .from("libraries")
      .select("*")
      .eq("owner_id", userId)
      .limit(1)
      .maybeSingle();

    setLibrary(data || null);
  };

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      await fetchLibrary(currentUser?.id);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        await fetchLibrary(currentUser?.id);
        setLoading(false);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const signIn = (email, password) =>
    supabase.auth.signInWithPassword({ email, password });

  const signUp = (email, password) =>
    supabase.auth.signUp({ email, password });

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setLibrary(null);
  };

  const setupLibrary = async ({ ownerName, phone, libraryName, address, seatCount }) => {
    if (!user) throw new Error("Not authenticated");

    const { error: profileErr } = await supabase
      .from("profiles")
      .upsert({ id: user.id, full_name: ownerName, phone });
    if (profileErr) throw profileErr;

    const { data: lib, error: libErr } = await supabase
      .from("libraries")
      .insert({
        owner_id: user.id,
        name: libraryName,
        address,
        contact_phone: phone,
      })
      .select()
      .single();
    if (libErr) throw libErr;

    // Default Ground Floor + Initial Seats create karein
    const { data: floor, error: floorErr } = await supabase
      .from("floors")
      .insert({ library_id: lib.id, name: "Ground Floor", sort_order: 1 })
      .select()
      .single();
    if (floorErr) throw floorErr;

    const total = Math.max(1, Math.min(200, Number(seatCount) || 20));
    const seatsToInsert = Array.from({ length: total }, (_, i) => ({
      library_id: lib.id,
      floor_id: floor.id,
      seat_number: `Seat ${String(i + 1).padStart(2, "0")}`,
      is_active: true,
    }));

    const { error: seatsErr } = await supabase.from("seats").insert(seatsToInsert);
    if (seatsErr) throw seatsErr;

    setLibrary(lib);
    return lib;
  };

  return (
    <AuthContext.Provider
      value={{ user, library, loading, signIn, signUp, signOut, setupLibrary }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}