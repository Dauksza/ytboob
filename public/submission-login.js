(() => {
  const mount = document.getElementById("submit-login");
  const status = document.getElementById("submit-status");
  if (!mount || !status) return;
  if (!window.google?.accounts?.id) {
    status.textContent = "Google sign-in could not load. Reload and try again.";
    return;
  }
  let busy = false;
  google.accounts.id.initialize({
    client_id: mount.dataset.client,
    nonce: mount.dataset.nonce,
    ux_mode: "popup",
    callback: async ({credential}) => {
      if (busy || !credential) return;
      busy = true;
      status.textContent = "Signing in…";
      try {
        const response = await fetch("/auth/google", {
          method: "POST",
          credentials: "same-origin",
          headers: {"Content-Type":"application/json"},
          body: JSON.stringify({credential})
        });
        if (!response.ok) throw new Error("Sign-in rejected");
        location.replace("/submit");
      } catch {
        status.textContent = "Sign-in could not be completed. Reload and try again.";
        busy = false;
      }
    }
  });
  google.accounts.id.renderButton(mount,{type:"standard",theme:"outline",size:"large",text:"signin_with"});
})();
