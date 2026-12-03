(function configureApiUrl() {
  const isLocalHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  const isSeparateLocalFrontend = window.location.protocol === "file:"
    || (isLocalHost && window.location.port !== "5000");

  window.API_BASE_URL = isSeparateLocalFrontend ? "http://localhost:5000" : "";
  window.apiUrl = path => `${window.API_BASE_URL}${path}`;
})();
