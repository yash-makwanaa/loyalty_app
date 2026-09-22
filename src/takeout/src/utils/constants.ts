export enum CONSTANTS {
  ACTION_JS = `(function () {
  // Helper function to sleep for a given amount of time
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const checkBoxSelectors = [
    ".VfPpkd-muHVFf-bMcfAe[aria-label^='Select Google Account']",
    ".VfPpkd-muHVFf-bMcfAe[aria-label^='Select My Activity']",
  ];

  const selectors = [
    ".mUIrbf-LgbsSe.mUIrbf-LgbsSe-OWXEXe-dgl2Hf.wMI9H[aria-label^='Deselect all']",
    ...checkBoxSelectors,
    ".UywwFc-LgbsSe.UywwFc-LgbsSe-OWXEXe-dgl2Hf.wMI9H.iK4Buc",
    ".UywwFc-LgbsSe.UywwFc-LgbsSe-OWXEXe-dgl2Hf.wMI9H.iK4Buc",
  ];

  // Check if "Export in progress" exists
  const checkExportProgress = () => {
    const exportText = document.querySelector(
      ".VfPpkd-WsjYwc.VfPpkd-WsjYwc-OWXEXe-INsAgc.KC1dQ.Usd1Ac.AaN0Dd"
    )?.innerHTML;
    return (
      exportText?.includes("Export in progress") ||
      exportText?.includes("Exports in progress")
    );
  };

  // Check if today's export is available for download
  const checkForDownload = () => {
    const downloadLink = document.querySelector("a.WpHeLc.VfPpkd-mRLv6");
    if (downloadLink && downloadLink.getAttribute("aria-label")?.toLowerCase().includes("download") && window.location.pathname === "/") {
      downloadLink.click();
      notifyStartScraping();
      return true;
    }
  // When manage page is visited after a sign-in prompt
  // notify native for scraping
    else if(downloadLink){
      notifyStartScraping();
    }
    return false;
  };

  // Click all elements for a given selector with a delay to account for UI changes
  const clickAllMatchingElements = (selector, delay) => {
    const elements = document.querySelectorAll(selector);
    if (elements.length === 0) {
      return Promise.resolve(false); // No elements clicked
    }
    let promise = Promise.resolve(false); // Start with no elements clicked
    elements.forEach((element) => {
      promise = promise.then(() => {
        element.click();
        return sleep(delay).then(() => true); // Return true for a successful click
      });
    });
    return promise;
  };

  const clickSelectorsSequentially = (delay) => {
    let promise = Promise.resolve(true); // Start with true, assuming successful clicks
    selectors.forEach((selector) => {
      promise = promise.then((allClicked) => {
        return clickAllMatchingElements(selector, delay).then((clicked) => {
          return allClicked && clicked; // Update allClicked status
        });
      });
    });
    return promise;
  };

  const notifyExportInProgress = () => {
    if (typeof bridge !== \"undefined\") {
      bridge.onEventInProgress();
    } else if (window.webkit) {
      window.webkit.messageHandlers.onEventInProgress.postMessage(\"\");
    }
  };
  
  const notifyStartScraping = () => {
    if (typeof bridge !== \"undefined\") {
      bridge.onStartScraping();
    } else if (window.webkit) {
      window.webkit.messageHandlers.onStartScraping.postMessage(\"\");
    }
  };
  
  const handleExportProcess = () => {
    if (checkExportProgress()) {
      // Notify native the process is still in progress
      notifyExportInProgress();
      return "await";
    }

    if (
      !localStorage.getItem("isDownloadLimitExceeded") &&
      checkForDownload()
    ) {
      return "await";
    }
    // Check if browser is on the export page.
    if (
      document.querySelector(
        ".mUIrbf-LgbsSe.mUIrbf-LgbsSe-OWXEXe-dgl2Hf.wMI9H[aria-label^='Deselect all']"
      )
    ) {
      clickSelectorsSequentially(2000).then((allClicked) => {
        if (allClicked) {
          localStorage.removeItem("isDownloadLimitExceeded");
          // Notify native the process is still in progress
          notifyExportInProgress();
        }
      });
    }
    return "await";
  };

  const downloadLimitInterval = setInterval(() => {
    if (
      document.body.innerHTML.includes("Sorry, you have already downloaded these files the maximum number of times.")
    ) {
      localStorage.setItem("isDownloadLimitExceeded", true);
      clearInterval(downloadLimitInterval);
      window.location = "https://takeout.google.com";
    }
  }, 500);
  handleExportProcess();
  return "await";
})();`,
  MAX_ACTION_COUNT = 15,
  MAX_ACTION_COUNT_IDENTITY = 1,
  CONNECT_URL = 'https://takeout.google.com',
  INTERCEPT_API = 'https://takeout-download.usercontent.google.com',
  COOKIE_FOR = 'takeout.google.com,.google.com,https://takeout.google.com',
  INTERCEPT_HTTP_METHOD = 'GET',
  RES_ENDPOINT_FILE = 'takeout/document/file/',
  RES_ENDPOINT_REPORT_CLICK = 'takeout/report-click/',
  PLATFORM_NAME = 'takeout',
  INTERCEPT_RES_TYPE = 'blob',
  IDENTITY_URL = 'https://myaccount.google.com/email',
  USER_AGENT = 'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 Edg/126.0.0.0',
  IDENTITY_RES_END_POINT = 'takeout/document/identity/',
  SCRAPE_JS_FOR_IDENTITY = `(function() {
    var interval = setInterval((_) => {
      if (document.querySelector(".VfPpkd-WsjYwc.VfPpkd-WsjYwc-OWXEXe-INsAgc.KC1dQ.Usd1Ac.AaN0Dd.F2KCCe.NkyfNe.hG48Q.th4kpc.bs2km")) {
          clearInterval(interval);
          if(typeof bridge !== 'undefined'){
              bridge.onStartScraping();
              bridge.onElementFound(document.querySelector(".VfPpkd-WsjYwc.VfPpkd-WsjYwc-OWXEXe-INsAgc.KC1dQ.Usd1Ac.AaN0Dd.F2KCCe.NkyfNe.hG48Q.th4kpc.bs2km").innerHTML)
          }else if(window.webkit){
              window.webkit.messageHandlers.onStartScraping.postMessage("")
              window.webkit.messageHandlers.onElementFound.postMessage(document.querySelector(".VfPpkd-WsjYwc.VfPpkd-WsjYwc-OWXEXe-INsAgc.KC1dQ.Usd1Ac.AaN0Dd.F2KCCe.NkyfNe.hG48Q.th4kpc.bs2km").innerHTML)
          }
      }
    }, 1000);
    return "await";
  })()`,
  NEXT_SYNC_IN_MINUTES = 15,
}
