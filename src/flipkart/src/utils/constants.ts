enum CONSTANTS {
  ACTION_JS = `(function() {
      window.scrollTo(0, document.body.scrollHeight);
      if (
        document.querySelector(".ilbpZh ._1kkpE-") ||
        document.querySelector(".dvwZSn")
      ) {
        clearInterval(interval);
        if (typeof bridge !== "undefined") {
          bridge.onElementFoundWithPreviousData(null);
        } else if (window.webkit) {
          window.webkit.messageHandlers.onElementFoundWithPreviousData.postMessage(
            null
          );
        }
      }
    return "await"
  })();`,
  MAX_ACTION_COUNT = 10,
  NEXT_SYNC_IN_DAYS = 30,
  IDENTITY_URL = 'https://www.flipkart.com/rv/accounts/editprofile',
  ORDER_RES_END_POINT = 'flipkart/document/order/',
  IDENTITY_RES_END_POINT = 'flipkart/document/identity/',
  ORDERS_PAGE_URL = 'https://www.flipkart.com/rv/orders/search?orderUnit_state=Delivered',
  USER_AGENT = 'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 Edg/126.0.0.0',
  SCRAPE_JS_FOR_IDENTITY = `(function() {
    var interval = setInterval((_) => {
      if (document.querySelector('._2mxaNH._3sxDed input').value) {
          clearInterval(interval);
          if(typeof bridge !== 'undefined'){
              bridge.onStartScraping();
              bridge.onElementFound(document.querySelector("._361yTB").innerHTML)
          }else if(window.webkit){
              window.webkit.messageHandlers.onStartScraping.postMessage("")
              window.webkit.messageHandlers.onElementFound.postMessage(document.querySelector("._361yTB").innerHTML)
          }
      }
    }, 1000);
    return "await";
  })()`,
  INTERCEPT_HTTP_METHOD = 'GET',
  COOKIE_FOR = 'https://www.flipkart.com',
  INTERCEPT_API = 'api.flipkart.com/api/5/self-serve/orders',
  PLATFORM_NAME = 'flipkart',
}

export default CONSTANTS;
