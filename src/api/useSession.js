import { useEffect, useState } from "react";
import { getSupabase, isSupabaseConfigured } from "./supabase";

// One place that knows who is signed in. It follows sign-in and sign-out in
// other tabs through onAuthStateChange.
export function useSession() {
  const configured = isSupabaseConfigured();
  const [state, setState] = useState({ loading: configured, user: null });

  useEffect(() => {
    if (!configured) {
      setState({ loading: false, user: null });
      return undefined;
    }
    let active = true;
    const supabase = getSupabase();

    function apply(user) {
      if (!active) return;
      setState((current) => (
        !current.loading && current.user?.id === user?.id ? current : { loading: false, user: user || null }
      ));
    }

    supabase.auth.getSession()
      .then(({ data }) => apply(data?.session?.user))
      .catch(() => apply(null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => apply(session?.user));

    return () => {
      active = false;
      data?.subscription?.unsubscribe();
    };
  }, [configured]);

  return { configured, loading: state.loading, user: state.user };
}
