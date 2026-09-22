enum CONSTANTS {
  ACTION_JS = `(function() {
    if(document.querySelector(".viewing-activity-footer-download")) {
      document.querySelector(".viewing-activity-footer-download").click()
      return "await"
    }
  return "true"
  })();`,
  SCRAPE_JS_FOR_PROFILE = `(function () {
  var interval = setInterval((_) => {
    if (document.querySelector(".list-profiles")) {
      clearInterval(interval);
      if (typeof bridge !== "undefined") {
        bridge.onStartScraping();
        bridge.onElementFound(
          document.querySelector(".list-profiles").innerHTML
        );
      } else if (window.webkit) {
        window.webkit.messageHandlers.onStartScraping.postMessage("");
        window.webkit.messageHandlers.onElementFound.postMessage(
          document.querySelector(".list-profiles").innerHTML
        );
      }
    }
  }, 1000);
  return "await";
})();`,

  SCRAPE_JS_FOR_IDENTITY = `(function () {
    var interval = setInterval((_) => {
      if (
        document.querySelector(
          'ul[data-uia="account-security-page+account-details-card+list"]'
        )
      ) {
        clearInterval(interval);
        if (typeof bridge !== "undefined") {
          bridge.onStartScraping();
          bridge.onElementFound(
            document.querySelector(
              'ul[data-uia="account-security-page+account-details-card+list"]'
            ).innerHTML
          );
        } else if (window.webkit) {
          window.webkit.messageHandlers.onStartScraping.postMessage("");
          window.webkit.messageHandlers.onElementFound.postMessage(
            document.querySelector(
              'ul[data-uia="account-security-page+account-details-card+list"]'
            ).innerHTML
          );
        }
      }
    }, 1000);
    return "await";
  })();`,
  COOKIE_FOR = 'https://www.netflix.com',
  INTERCEPT_API = '/viewingactivitycsv',
  MAX_ACTION_COUNT = 10,
  USER_AGENT = `Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36`,
  NEXT_SYNC_IN_DAYS = 30,
  IDENTITY_PAGE_PATH = 'https://www.netflix.com/account/security',
  PROFILES_PAGE_PATH = 'https://www.netflix.com/ProfilesGate',
  VIEWED_PAGE_PATH = 'https://www.netflix.com/settings/viewed',
  PROFILE_RES_END_POINT = 'netflix/document/profile/',
  VIEWED_RES_END_POINT = 'netflix/document/viewing-history/',
  IDENTITY_RES_END_POINT = 'netflix/document/identity/',
  PLATFORM_NAME = 'netflix',
}

export default CONSTANTS;
