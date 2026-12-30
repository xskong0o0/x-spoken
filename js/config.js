/*
 * Public Firebase WEB config only (never a service account/private key).
 * Set enabled=true after creating the Firebase project and deploying rules.
 * The standalone preview remains local.
 */
window.X_SPOKEN_CONFIG = {
  enabled: false,
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    appId: ""
  }
};
