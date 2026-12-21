// One shared loader, so the entry gate and the booking page can't load api.js in conflicting ways.
let loading: Promise<any> | null = null;

export function loadRecaptcha(): Promise<any> {
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const w = window as any;
    w.__recaptchaReady = () => resolve(w.grecaptcha);
    const s = document.createElement("script");
    s.id = "recaptcha-script";
    s.src = "https://www.google.com/recaptcha/api.js?onload=__recaptchaReady&render=explicit";
    s.async = true;
    s.onerror = () => {
      s.remove();
      loading = null;
      reject(new Error("reCAPTCHA failed to load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}
